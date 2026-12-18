/**
 * VibeHub — Supabase keep-alive Worker
 *
 * Supabase pauses Free Plan projects after ~7 days of inactivity. This Worker
 * runs on a Cron Trigger and performs a single lightweight, read-only request so
 * the project counts as active. It also exposes an unauthenticated health
 * endpoint that reports availability without leaking any credentials.
 *
 * Secrets (set with `wrangler secret put`, never committed):
 *   SUPABASE_URL       e.g. https://<project-ref>.supabase.co
 *   SUPABASE_ANON_KEY  the project's public anon/publishable key
 *
 * NOTE: a keep-alive reduces the chance of a pause. It cannot guarantee
 * uninterrupted availability and does not bypass Supabase's billing, inactivity
 * policy, project limits, or suspension rules. If a project is paused anyway,
 * it must be restored from the Supabase dashboard (paused Free projects remain
 * restorable for ~90 days).
 */

const PROBE_TABLE = 'posts';
const PROBE_TIMEOUT_MS = 10000;

async function pingSupabase(env) {
    const url = env.SUPABASE_URL;
    const key = env.SUPABASE_ANON_KEY;

    if (!url || !key) {
        return { ok: false, error: 'missing_configuration' };
    }

    const started = Date.now();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);

    try {
        const res = await fetch(
            `${url.replace(/\/$/, '')}/rest/v1/${PROBE_TABLE}?select=id&limit=1`,
            {
                method: 'GET',
                headers: {
                    apikey: key,
                    Authorization: `Bearer ${key}`,
                    Accept: 'application/json'
                },
                signal: controller.signal
            }
        );

        clearTimeout(timer);

        // Any response below 500 means the project is awake and serving. A 401
        // still means "not paused".
        const ok = res.status < 500;
        return {
            ok,
            status: res.status,
            latencyMs: Date.now() - started,
            checkedAt: new Date().toISOString()
        };
    } catch (err) {
        clearTimeout(timer);
        return {
            ok: false,
            error: String(err && err.message ? err.message : err),
            latencyMs: Date.now() - started,
            checkedAt: new Date().toISOString()
        };
    }
}

export default {
    async scheduled(event, env, ctx) {
        ctx.waitUntil((async () => {
            const result = await pingSupabase(env);
            // Structured log so the Cloudflare dashboard / `wrangler tail` shows
            // whether the project stayed awake.
            console.log(JSON.stringify({
                event: 'supabase_keepalive',
                cron: event && event.cron,
                ...result
            }));
        })());
    },

    async fetch(request, env) {
        const url = new URL(request.url);

        if (url.pathname !== '/' && url.pathname !== '/health') {
            return new Response('Not found', { status: 404 });
        }

        if (request.method !== 'GET') {
            return new Response('Method not allowed', { status: 405 });
        }

        const result = await pingSupabase(env);

        return new Response(
            JSON.stringify({
                service: 'vibehub-supabase-keepalive',
                supabaseReachable: result.ok,
                status: result.status ?? null,
                latencyMs: result.latencyMs ?? null,
                checkedAt: result.checkedAt,
                // Deliberately no URLs, keys, or project identifiers.
                note: result.ok
                    ? 'Supabase responded. Project is active.'
                    : 'Supabase did not respond successfully. It may be paused or unreachable — check the Supabase dashboard.'
            }, null, 2),
            {
                status: result.ok ? 200 : 503,
                headers: {
                    'Content-Type': 'application/json; charset=utf-8',
                    'Cache-Control': 'no-store'
                }
            }
        );
    }
};
