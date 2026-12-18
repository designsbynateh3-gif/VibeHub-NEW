/**
 * VibeHub Worker entry point.
 *
 * Static assets in `cloudflare-upload/` are served by Cloudflare *before* this
 * handler runs. This handler therefore only sees requests that matched no
 * asset, and its job is to tell two very different cases apart:
 *
 *   1. A client-side route  ->  serve the app shell (SPA fallback).
 *      e.g. /apps/profile/42, /some/deep/link
 *
 *   2. A missing static file ->  return a real 404.
 *      e.g. /assets/index-OLDHASH.js (a stale cached shell), /missing.png
 *
 * This distinction matters: if case 2 were answered with index.html, the
 * browser would try to execute HTML as a JavaScript module, and the service
 * worker could cache that HTML under the .js URL — producing a blank page that
 * survives reloads. A clean 404 lets the client recover normally.
 */

export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        // Only read requests can be served from static assets.
        if (request.method !== 'GET' && request.method !== 'HEAD') {
            return new Response('Method Not Allowed', {
                status: 405,
                headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }
            });
        }

        const lastSegment = url.pathname.split('/').pop() || '';

        // A trailing slash (or no dot at all) means "document / route".
        // A dot in the final segment means "file" — do not answer with HTML.
        const looksLikeFile = lastSegment.includes('.') && !lastSegment.endsWith('.html');

        if (looksLikeFile) {
            return new Response('Not found', {
                status: 404,
                headers: {
                    'content-type': 'text/plain; charset=utf-8',
                    'cache-control': 'no-store',
                    'x-content-type-options': 'nosniff'
                }
            });
        }

        // SPA fallback: route requests resolve to the application entry point.
        const shell = await env.ASSETS.fetch(new Request(new URL('/', url), request));

        if (shell.status === 404) {
            // The app shell itself is missing — this is a genuine deployment
            // problem, not a routing problem, so surface it as a 404.
            return new Response('Application shell not found', {
                status: 404,
                headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' }
            });
        }

        return new Response(shell.body, {
            status: 200,
            headers: shell.headers
        });
    }
};
