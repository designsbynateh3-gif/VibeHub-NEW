/**
 * VIBEHUB RESILIENCE LAYER
 *
 * Keeps VibeHub usable when Supabase is paused, unreachable, or returning
 * server errors (including the Free Plan inactivity pause).
 *
 * Design notes:
 *  - No continuous polling. Probes only run after a real request fails, and
 *    they follow a capped backoff schedule.
 *  - Only non-sensitive public content is cached (feed posts, apps listing).
 *    Auth tokens, messages and private data are never written to the cache.
 *  - Write operations are NEVER reported as successful unless Supabase
 *    confirmed them. See DataService.addPost / services.js.
 */

// --- CONFIG -----------------------------------------------------------------
const PROBE_TIMEOUT_MS = 8000;

// Backoff for automatic reconnect attempts (ms). Capped, not a polling loop.
const BACKOFF_SCHEDULE = [5000, 15000, 45000, 120000, 300000, 600000];

// localStorage namespace for the public content cache.
const CACHE_PREFIX = 'vibehub:cache:v1:';
// Public cache entries older than this are treated as stale (still usable).
const CACHE_STALE_MS = 1000 * 60 * 60 * 6; // 6 hours
// Hard cap so we never blow past the localStorage quota.
const CACHE_MAX_BYTES = 400 * 1024;

// --- SMALL UTILITIES --------------------------------------------------------

function safeNow() {
    return Date.now();
}

function isBrowser() {
    return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

/**
 * True when an error looks like a transport/availability problem rather than a
 * validation, permission, or application error.
 */
export function isNetworkError(error) {
    if (!error) return false;
    const msg = String(error.message || error || '').toLowerCase();
    const name = String(error.name || '').toLowerCase();

    if (name === 'aborterror') return true;

    return (
        msg.includes('failed to fetch') ||
        msg.includes('networkerror') ||
        msg.includes('network error') ||
        msg.includes('load failed') ||
        msg.includes('fetch failed') ||
        msg.includes('err_connection') ||
        msg.includes('err_name_not_resolved') ||
        msg.includes('timeout') ||
        msg.includes('timed out') ||
        msg.includes('connection') ||
        msg.includes('service unavailable') ||
        msg.includes('service is temporarily unavailable') ||
        msg.includes('bad gateway') ||
        msg.includes('gateway timeout') ||
        error.status === 502 ||
        error.status === 503 ||
        error.status === 504 ||
        error.code === 'PGRST002' // Supabase: schema cache unavailable / project down
    );
}

/** True when a raw fetch Response indicates the backend is unhealthy. */
function isUnhealthyResponse(res) {
    if (!res || typeof res.status !== 'number') return true;
    // 5xx = backend problem. 503 is what paused/frozen Supabase projects return.
    return res.status >= 500;
}

// --- STATUS MANAGER ---------------------------------------------------------

/**
 * Single source of truth for Supabase availability.
 * state: 'unknown' | 'online' | 'reconnecting' | 'unavailable'
 */
class SupabaseStatusManager {
    constructor() {
        this.state = 'unknown';
        this.consecutiveFailures = 0;
        this.lastError = null;
        this.lastOkAt = null;
        this.lastFailureAt = null;
        this.listeners = new Set();
        this.probeAttempt = 0;
        this._probeTimer = null;
        this._probing = false;
        this._probeFn = null;
    }

    subscribe(listener) {
        if (typeof listener !== 'function') return () => {};
        this.listeners.add(listener);
        // Deliver the current state immediately so late subscribers stay in sync.
        try {
            listener(this.state, this.snapshot());
        } catch (err) {
            console.warn('[resilience] status listener failed:', err);
        }
        return () => this.listeners.delete(listener);
    }

    snapshot() {
        return {
            state: this.state,
            consecutiveFailures: this.consecutiveFailures,
            lastError: this.lastError ? String(this.lastError.message || this.lastError) : null,
            lastOkAt: this.lastOkAt,
            lastFailureAt: this.lastFailureAt,
            retryInMs: this._nextDelay()
        };
    }

    _emit() {
        const snap = this.snapshot();
        this.listeners.forEach((fn) => {
            try {
                fn(this.state, snap);
            } catch (err) {
                console.warn('[resilience] status listener failed:', err);
            }
        });
    }

    _setState(next) {
        if (this.state === next) return;
        this.state = next;
        this._emit();
    }

    /** Register the function used to probe Supabase health (set by services.js). */
    registerProbe(probeFn) {
        this._probeFn = probeFn;
    }

    reportSuccess() {
        this.consecutiveFailures = 0;
        this.lastError = null;
        this.lastOkAt = safeNow();
        this.probeAttempt = 0;
        this._clearProbe();
        this._setState('online');
    }

    reportFailure(error) {
        this.consecutiveFailures += 1;
        this.lastError = error || new Error('Supabase request failed');
        this.lastFailureAt = safeNow();

        if (!navigatorOnline()) {
            this._setState('reconnecting');
            return;
        }

        // First failure: we are reconnecting, not offline. Give it a moment
        // before declaring the backend unavailable.
        this._setState(this.consecutiveFailures >= 2 ? 'unavailable' : 'reconnecting');
        this._scheduleProbe();
    }

    _nextDelay() {
        const idx = Math.min(this.probeAttempt, BACKOFF_SCHEDULE.length - 1);
        return BACKOFF_SCHEDULE[idx];
    }

    _clearProbe() {
        if (this._probeTimer) {
            clearTimeout(this._probeTimer);
            this._probeTimer = null;
        }
    }

    _scheduleProbe() {
        if (!this._probeFn) return;
        if (this._probeTimer) return; // already scheduled
        const delay = this._nextDelay();
        this._probeTimer = setTimeout(() => {
            this._probeTimer = null;
            this.probeNow({ automatic: true });
        }, delay);
    }

    /**
     * Run a single health probe. Safe to call from anywhere (idempotent while
     * a probe is in flight).
     */
    async probeNow({ automatic = false } = {}) {
        if (!this._probeFn || this._probing) return null;
        if (automatic && !navigatorOnline()) {
            // Browser is offline; wait for the 'online' event instead of probing.
            this._setState('reconnecting');
            return null;
        }

        this._probing = true;
        try {
            const ok = await this._probeFn();
            if (ok) {
                this.probeAttempt = 0;
                this.reportSuccess();
                return true;
            }
            this.probeAttempt += 1;
            this.consecutiveFailures = Math.max(this.consecutiveFailures, 1);
            this._setState('unavailable');
            this._scheduleProbe();
            return false;
        } catch (err) {
            this.probeAttempt += 1;
            this.lastError = err;
            this._setState('unavailable');
            this._scheduleProbe();
            return false;
        } finally {
            this._probing = false;
        }
    }

    /** Reset the backoff so the next probe happens immediately. */
    probeSoon(delayMs = 1500) {
        this._clearProbe();
        this.probeAttempt = 0;
        if (!this._probeFn) return;
        this._probeTimer = setTimeout(() => {
            this._probeTimer = null;
            this.probeNow({ automatic: true });
        }, delayMs);
    }

    get isOnline() {
        return this.state === 'online' || this.state === 'unknown';
    }
}

function navigatorOnline() {
    if (typeof navigator === 'undefined' || typeof navigator.onLine !== 'boolean') return true;
    return navigator.onLine;
}

export const supabaseStatus = new SupabaseStatusManager();

// --- RESILIENT FETCH --------------------------------------------------------

/**
 * Wrap the global fetch so every Supabase request feeds the status manager.
 * Supabase JS accepts a custom fetch through `createClient(..., { global: { fetch } })`.
 */
export function createResilientFetch(underlying) {
    const baseFetch = underlying || (typeof fetch !== 'undefined' ? fetch.bind(window) : null);

    return async function resilientFetch(input, init = {}) {
        if (!baseFetch) {
            const err = new Error('fetch is not available in this environment');
            supabaseStatus.reportFailure(err);
            throw err;
        }

        const url = typeof input === 'string' ? input : (input && input.url) || '';
        const method = String(init.method || (input && input.method) || 'GET').toUpperCase();
        const isRead = method === 'GET' || method === 'HEAD';

        try {
            const res = await baseFetch(input, init);

            if (isUnhealthyResponse(res)) {
                supabaseStatus.reportFailure(
                    new Error(`Supabase responded ${res.status} (service unavailable)`)
                );
            } else {
                supabaseStatus.reportSuccess();
            }
            return res;
        } catch (err) {
            supabaseStatus.reportFailure(err);

            // One quick retry helps with transient mobile network blips.
            // Never retry writes: we must not risk duplicate posts.
            if (isRead && navigatorOnline()) {
                try {
                    await delay(700);
                    const retryRes = await baseFetch(input, init);
                    if (!isUnhealthyResponse(retryRes)) {
                        supabaseStatus.reportSuccess();
                    } else {
                        supabaseStatus.reportFailure(
                            new Error(`Supabase responded ${retryRes.status} (service unavailable)`)
                        );
                    }
                    return retryRes;
                } catch (retryErr) {
                    supabaseStatus.reportFailure(retryErr);
                    throw retryErr;
                }
            }
            throw err;
        }
    };
}

function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

// --- PUBLIC CONTENT CACHE ---------------------------------------------------

/**
 * Cache for NON-SENSITIVE public content only.
 *
 * Allowed keys: anything in PUBLIC_CACHE_KEYS. Everything else is refused so
 * private data (messages, tokens, client data) can never be persisted here.
 */
const PUBLIC_CACHE_KEYS = new Set(['feed', 'trending', 'apps']);

export const publicCache = {
    isAllowed(key) {
        return PUBLIC_CACHE_KEYS.has(String(key));
    },

    get(key) {
        if (!this.isAllowed(key) || !isBrowser()) return null;
        try {
            const raw = window.localStorage.getItem(CACHE_PREFIX + key);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!parsed || typeof parsed !== 'object' || !('data' in parsed)) return null;

            const age = safeNow() - (parsed.ts || 0);
            return {
                data: parsed.data,
                ts: parsed.ts || 0,
                ageMs: age,
                stale: age > CACHE_STALE_MS
            };
        } catch (err) {
            console.warn('[resilience] cache read failed:', err);
            return null;
        }
    },

    set(key, data) {
        if (!this.isAllowed(key) || !isBrowser()) return false;
        try {
            const payload = JSON.stringify({ ts: safeNow(), data });
            if (payload.length > CACHE_MAX_BYTES) return false;
            window.localStorage.setItem(CACHE_PREFIX + key, payload);
            return true;
        } catch (err) {
            // Quota exceeded or storage blocked (private mode): non-fatal.
            console.warn('[resilience] cache write skipped:', err);
            return false;
        }
    },

    clear(key) {
        if (!isBrowser()) return;
        try {
            if (key) {
                window.localStorage.removeItem(CACHE_PREFIX + key);
            } else {
                Object.keys(window.localStorage)
                    .filter((k) => k.startsWith(CACHE_PREFIX))
                    .forEach((k) => window.localStorage.removeItem(k));
            }
        } catch (err) {
            console.warn('[resilience] cache clear failed:', err);
        }
    }
};

// --- OUTBOX (unsent writes) -------------------------------------------------

const DRAFT_KEY = 'vibehub:post-draft:v1';

/**
 * Draft storage so an unsent post is never silently discarded while the
 * backend is unreachable.
 */
export const postDraft = {
    save(draft) {
        if (!isBrowser()) return;
        try {
            window.localStorage.setItem(DRAFT_KEY, JSON.stringify({ ts: safeNow(), draft }));
        } catch (err) {
            console.warn('[resilience] draft save failed:', err);
        }
    },
    load() {
        if (!isBrowser()) return null;
        try {
            const raw = window.localStorage.getItem(DRAFT_KEY);
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            return parsed && parsed.draft ? parsed : null;
        } catch {
            return null;
        }
    },
    clear() {
        if (!isBrowser()) return;
        try {
            window.localStorage.removeItem(DRAFT_KEY);
        } catch {
            /* ignore */
        }
    }
};

// --- HEALTH PROBE -----------------------------------------------------------

/**
 * Lightweight, low-cost availability probe.
 *
 * Reads a single row id from a public table. Any HTTP response below 500 means
 * the project is reachable (the platform is up even if RLS denies the row).
 * A 5xx / network failure means the project is paused, frozen, or down.
 *
 * @param {{ url: string, anonKey: string }} config Supabase project config.
 */
export function createHealthProbe({ url, anonKey }) {
    return async function probe() {
        if (!url || !anonKey) return false;

        const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
        const timer = controller ? setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS) : null;

        try {
            const res = await fetch(`${url.replace(/\/$/, '')}/rest/v1/posts?select=id&limit=1`, {
                method: 'GET',
                headers: {
                    apikey: anonKey,
                    Authorization: `Bearer ${anonKey}`,
                    Accept: 'application/json'
                },
                cache: 'no-store',
                signal: controller ? controller.signal : undefined
            });
            if (timer) clearTimeout(timer);
            return !isUnhealthyResponse(res);
        } catch (err) {
            if (timer) clearTimeout(timer);
            return false;
        }
    };
}

// --- SIDE EFFECTS -----------------------------------------------------------

// Re-check as soon as the browser regains connectivity.
if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
        if (!supabaseStatus.isOnline) supabaseStatus.probeSoon(500);
    });
}
