/**
 * VibeHub service worker.
 *
 * Goals:
 *  - Never turn a failed request into a raw browser error page.
 *  - Network-first for app assets, with a cached shell as the offline fallback.
 *  - Never cache Supabase/API traffic, and never cache non-GET requests.
 */

const CACHE_NAME = 'vibehub-v3';
const SHELL = ['/', '/index.html', '/manifest.json'];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => cache.addAll(SHELL).catch((err) => {
                console.warn('[SW] Shell precache partially failed:', err);
            }))
            .catch((err) => console.warn('[SW] Cache open failed:', err))
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
            .then(() => self.clients.claim())
            .catch((err) => console.warn('[SW] Activate cleanup failed:', err))
    );
});

/** Requests we must never intercept or cache. */
function isBypassed(url, request) {
    if (request.method !== 'GET') return true;
    // Supabase (auth, REST, storage, realtime) and any other API origin.
    if (/supabase\.(co|in)$/.test(url.hostname)) return true;
    if (url.pathname.startsWith('/rest/') || url.pathname.startsWith('/auth/')) return true;
    return false;
}

self.addEventListener('fetch', (event) => {
    const request = event.request;
    if (!request || request.method !== 'GET') return;

    let url;
    try {
        url = new URL(request.url);
    } catch {
        return;
    }

    if (isBypassed(url, request)) return;
    if (url.origin !== self.location.origin) return;

    event.respondWith(handleRequest(event));
});

async function handleRequest(event) {
    const request = event.request;
    const isNavigation = request.mode === 'navigate';

    try {
        const response = await fetch(request);

        // Cache successful static asset responses for offline use.
        // Never cache an HTML document under a non-document URL: if a missing
        // asset were ever answered with the app shell, caching it here would
        // persist a "Expected a JavaScript module but got text/html" failure.
        const contentType = (response && response.headers.get('content-type')) || '';
        const cacheable =
            response &&
            response.ok &&
            response.type === 'basic' &&
            !isNavigation &&
            !contentType.toLowerCase().includes('text/html');

        if (cacheable) {
            const copy = response.clone();
            caches.open(CACHE_NAME)
                .then((cache) => cache.put(request, copy))
                .catch(() => { /* quota/private mode — non-fatal */ });
        }

        return response;
    } catch (err) {
        // Offline / network failure: serve the app shell instead of the browser
        // "can't reach this page" error.
        const cached = await caches.match(request, { ignoreSearch: true });
        if (cached) return cached;

        if (isNavigation) {
            const shell =
                (await caches.match('/index.html', { ignoreSearch: true })) ||
                (await caches.match('/', { ignoreSearch: true })) ||
                (await caches.match('./index.html', { ignoreSearch: true }));
            if (shell) return shell;
        }

        // Nothing cached: return an explicit, friendly response rather than
        // letting the browser render its own error page.
        return new Response(
            '<!doctype html><html><head><meta charset="utf-8"><title>VibeHub — offline</title>' +
            '<meta name="viewport" content="width=device-width,initial-scale=1">' +
            '<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;' +
            'background:#050505;color:#eee;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;text-align:center;padding:24px}' +
            'h1{font-size:1.4rem;margin:0 0 10px}p{color:#9a9a9a;margin:0 0 18px}' +
            'button{background:#8b5cf6;color:#fff;border:0;border-radius:10px;padding:12px 20px;font-size:1rem;cursor:pointer}' +
            '</style></head><body><div><h1>You are offline</h1>' +
            '<p>VibeHub could not reach the network. Your session and page are safe.</p>' +
            '<button onclick="location.reload()">Try again</button></div></body></html>',
            { status: 200, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
        );
    }
}
