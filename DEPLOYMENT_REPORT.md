# VibeHub — Deployment & Stabilization Report

**Date:** 2026-09-12
**Scope:** post-submission redirect fix, routing/error hardening, Apps section, Supabase free-tier resilience, deployment to the **existing** VibeHub Worker, custom domain.

---

## 1. Production URLs

| Address | Status | Notes |
|---|---|---|
| `https://vibehub.designsbynateh3.workers.dev/` | ✅ **Live, updated (verified)** | The pre-existing Worker `vibehub` — same URL as before, now serving the updated build |
| `https://vibehube.yamassee.cc/` | ✅ **Live (verified)** | Custom domain attached to the **same** Worker `vibehub`. DNS resolves, TLS valid, app + SPA fallback + assets all 200 |
| GitHub Pages URL (existing) | ✅ **Untouched** | `.github/workflows/` was not modified |

> **Correction from the first pass:** VibeHub is deployed as a **Worker with Static Assets**, not a Cloudflare Pages project. I initially (incorrectly) created a new Pages project named `vibehub`; that project has been **deleted**, its deployment URL (`vibehub-2l4.pages.dev`) is gone, and the account is back to exactly its original 5 Pages projects. All work was then redone against the existing Worker, so no existing links or connections were changed. No other Worker, Worker custom domain, DNS record or project was modified.

## 2. The Cloudflare target that was updated

- **Worker:** `vibehub` (pre-existing; created 2026-03-23, last deployed 2026-03-31 before this work). Existing URL preserved: `vibehub.designsbynateh3.workers.dev`.
- **Deployment method:** `wrangler deploy` with Workers Static Assets (`wrangler.toml` → `[assets] directory = "./cloudflare-upload"`), replacing the old upload. Current version `7c3e3701`.
- **Custom domain:** `vibehube.yamassee.cc` → service `vibehub`, environment `production`, added via the Workers Custom Domains API (Cloudflare created the DNS record automatically).
- **New (separate) Worker:** `vibehub-supabase-keepalive` — the Supabase cron keep-alive from §6, with its own URL. It does not touch or replace the VibeHub Worker.
- **Untouched:** every other Pages project, the `yamassee.cc` apex Worker, `salongo.org`, `onedollardynasty.win`, `hoopsession.win`, and all other Worker custom domains (verified 200 after the change).

## 3. Post-submission redirect fix (primary issue)

Root cause: the composer's submit handler only refreshed the feed when `currentView === 'home'`; for every other page it did nothing, while `openModal()` had already pushed a history entry, and any failure left the user in an unusable state. Refreshes also re-entered `renderView()` with no route validation.

Fixed in `app.js`:

- `showCreatePostModal()` records the origin (`view`, feed tab, viewed profile id) **before** opening.
- `submitPost()` publishes only when Supabase echoes the inserted row back; a silent/partial response raises `WRITE_NOT_CONFIRMED` and is **never reported as success**.
- `returnAfterPost(origin)` refreshes the **originating view in place** (feed, profile, or any other section), keeps the URL in sync via `history.replaceState`, and highlights the new post. It never pushes an extra history entry, never reloads, and never routes to an error page. Unknown origin → falls back to the feed.
- `onPostFailure()` keeps the composer open with the user's text intact, persists a draft to `localStorage`, shows the connection banner, and states plainly that the post **was not** published.

## 4. Error handling & routing fixes

- **Route table** (`KNOWN_ROUTES`) + `isValidView()`: every navigation, hash restore, back-button event and render is validated. Unknown views resolve a friendly in-app state and normalise the URL — no raw framework errors, broken routes or blank pages.
- **`restoreRouteFromHash()`**: refreshing or arriving directly at a route now restores that view instead of dropping the user on home. Protected views while signed out fall back to the login screen.
- **`hashchange` listener** keeps URL ↔ rendered view in sync; **`enterAppAtRoute()`** handles both boot and post-login entry.
- **Graceful fallback view** (`renderFriendlyFallback`) distinguishes *backend unreachable* ("Reconnecting…") from *application error*, with Try Again / Go to Home — no blind redirect-everything-to-home.
- **Global error boundary** (`window.onerror` + `unhandledrejection`) logs the real error for debugging and only paints an in-app fallback if the view container was left blank.
- **`renderView()` catch block** surfaces the real message instead of a generic one; the unknown-view `default` case shows an explicit "not launched yet" state with a Home button.
- **Service worker rewritten** (`vibehub-v3`): non-GET and Supabase traffic bypassed, failed navigations fall back to the cached shell, and a friendly offline page is returned instead of the browser's raw error page. It was previously **not served at all** on the Worker — it is now (200).
- **SPA fallback fixed on the Worker, without swallowing assets.** Previously every unmatched path returned 404. Static assets are now served first, and a small `worker.js` entry point runs only on a miss, where it separates two cases:
  - *client-side route* (`/apps/profile/42`, `/some/deep/link`) → serves the app shell, 200;
  - *missing static file* (`/assets/index-OLDHASH.js`, `/missing.png`) → a real **404**, not HTML.

  The distinction matters: the blanket `not_found_handling = "single-page-application"` mode also answered missing `.js` requests with `index.html`, so a client holding a stale bundle hash would try to execute HTML as a JavaScript module (and the service worker could cache that HTML under the `.js` URL) — a blank page that survives reloads. This was caught during review and fixed before final deploy. The old Pages-style `_redirects` catch-all (`/* /index.html 200`) is still rejected by Workers static assets with "Infinite loop detected in this rule", so `_redirects` is now comment-only and documents the decision.
- **Service worker caching hardened** to match: an HTML response is never cached under a non-document URL, so a routing mistake can never persist as a broken module.
- `_headers` verified live: `x-frame-options`, `x-content-type-options`, `referrer-policy`, plus `immutable` caching for `/assets/*` and `no-cache` for the shell and service worker. No CSP was added.

## 5. Apps section

Two sections, no duplicates. **Yamassee Ecosystem** (external, normal HTTPS navigation): SalonGo → https://salongo.org, ServicesGuru → https://servicesguru.org, One Dollar Dynasty → https://onedollardynasty.win, Yamassee → https://yamassee.cc. **VibeHub Originals** (unchanged): Grimoire of Herbal Science, Shatterbound, GameHub Lobby.

WebView / embedded-browser safety:

- `isEmbeddedOrStandalone()` detects Android WebView, iOS WebView and standalone PWA mode. Inside those, links use `target="_self"` because many WebView hosts silently drop `target="_blank"` window requests; normal browsers keep the previous new-tab behaviour.
- Only plain `<a href="https://…">` navigation — no JS interception, no forced redirects, no iframing, no postMessage hand-off. Each external site keeps full control of its routing, sessions, auth, PWA behaviour and WebView wrappers.
- Nothing was added that constrains the external apps (no CSP, no frame policy, no routing rule targeting their domains).
- Fixed a latent bug: the Grimoire cover fallback pointed at a non-existent `vibe-os-wallpaper.png` (real asset is `vibehub-os-wallpaper.png`), and the Grimoire path is now URL-encoded (`Grimoire%20App%201`) so it resolves.

## 6. Supabase free-tier fallback & recovery

Verified platform behaviour: Supabase pauses Free Plan projects after ~7 days of low activity; paused projects remain restorable for ~90 days. A keep-alive reduces the risk but **cannot guarantee uninterrupted availability** and does not bypass billing, inactivity policy, project limits or suspension rules.

New `resilience.js` module:

- `createResilientFetch()` wraps the Supabase client's `fetch`, so **every** request reports availability centrally. 5xx/network failures mark the backend degraded; successes clear it. Reads get one quick retry; **writes are never retried** (no duplicate posts).
- `supabaseStatus` state machine (`unknown` → `online` → `reconnecting` → `unavailable`) with capped backoff (5s, 15s, 45s, 2m, 5m, 10m). Probes run **only after a real failure**, plus one lightweight check at boot — no polling loop.
- `publicCache` — whitelist-only (`feed`, `trending`, `apps`) `localStorage` cache with timestamps and a 6-hour staleness flag. Private data (messages, tokens, private client data) is **rejected by design**. Cached reads are logged and tagged (`_fromCache`).
- `postDraft` persists text that failed to publish and re-fills the composer next time it opens.
- UI: non-blocking `connection-banner` with **Retry now**; on recovery the banner clears, the view refreshes with no restart, and the user is told the draft is ready.

Server side:

- Worker `vibehub-supabase-keepalive` reads one row every 6 hours (cron `17 */6 * * *`) and exposes `GET /health` → `{supabaseReachable, status, latencyMs, checkedAt}` with no URLs, keys or project identifiers.
- Verified live: `https://vibehub-supabase-keepalive.designsbynateh3.workers.dev/health` → `supabaseReachable: true`, 200, ~756 ms.
- Secrets `SUPABASE_URL` / `SUPABASE_ANON_KEY` live as **Cloudflare Worker secrets** (no service-role key, no DB credential anywhere in client code, browser storage, public env vars or the repo).
- A paused project still requires a dashboard restore; the app degrades gracefully and the worker detects/reports the state.

No schema, RLS, storage, realtime or auth changes. `addPost()` still inserts exactly the existing `posts` columns (`user_id, text, media_url, media_type, username, tags`).

## 7. Build & verification status

| Check | Result |
|---|---|
| `npm run build` | ✅ Success — 45 modules, no errors |
| `wrangler deploy --dry-run` | ✅ Config valid, 19 asset files, `env.ASSETS` binding resolved |
| Deploy to existing Worker `vibehub` | ✅ Version `0a79beae` at 100% (verified on the version preview URL first), URL unchanged |
| `https://vibehub.designsbynateh3.workers.dev/` | ✅ 200, updated bundle, new code present |
| `https://vibehube.yamassee.cc/` | ✅ 200, TLS verified, correct title |
| Nested routes (`/some/nested/route`, `/apps/profile/xyz`) | ✅ 200 + app shell (SPA fallback) |
| Missing file (`/assets/does-not-exist.js`, stale hash, `/missing.png`) | ✅ 404 `text/plain` (not HTML) |
| Non-GET to an unknown route | ✅ 405 |
| `/assets/*`, `/service-worker.js`, `/manifest.json`, `/Applications/*` | ✅ 200 with correct content types |
| `/manifest.json` | ✅ Served as real `application/json` (was missing from the build entirely; now shipped via `public/`) |
| Headless-Chrome boot test (local build, preview version and production) | ✅ App boots, login screen renders, **no JS errors, no console errors** |
| 27 runtime assertions via Chrome DevTools Protocol | ✅ 27/27 pass, 0 page errors (routing guards, Apps section, post-failure draft, connection banner, error boundary, modal) |
| Neighbouring sites unaffected (`yamassee.cc`, `salongo.org`) | ✅ 200 |
| Only the 5 original Pages projects remain | ✅ Verified |

## 8. Remaining items for manual attention

1. **Authenticated smoke test.** Post creation, the post-publish redirect and the reconnect banner need a signed-in session. The logic is in place and the bundle is live, but the click-through should be run once from a real account. The service worker is versioned (`vibehub-v3`) and self-activating, so no manual cache clear is needed. If a stale bundle is seen, a hard refresh clears it.
2. **Rotate the Supabase token pasted into chat.** The `sbp_…` value is a Supabase **personal access token** (management API). Revoke it in Supabase → Account → Access Tokens. It is not in any file, commit, log or client bundle (only the public anon key and project URL live in the git-ignored `.env`).
3. **`.env` hygiene.** `VITE_ADMIN_USER` / `VITE_ADMIN_PASS` and the Cloudinary/Firebase/Upstash values would be inlined into the public client bundle if any code imported them. They are currently unused — worth deleting or moving server-side.
4. **Deploy command changed.** `npm run deploy` now runs `npm run build && npx wrangler deploy` (targets the existing Worker). The old script pointed at a Pages project and would have created one — that has been fixed. Deployment is manual; wiring it into CI would need a Cloudflare API token as a GitHub secret (not created or requested here).

## 9. Files changed

- `app.js` — route table, hash route restore, navigation/render guards, error boundary, resilience UI, post-publish redirect, Apps section.
- `services.js` — resilient Supabase fetch, health-probe registration, cached public feed/trending reads, confirmed-write check in `addPost`.
- `resilience.js` — **new** availability/cache/draft layer.
- `service-worker.js` — rewritten safe offline handling.
- `worker.js` — **new** Worker entry point: SPA fallback for routes, real 404 for missing files, 405 for non-GET.
- `wrangler.toml` — targets the existing Worker `vibehub` with Static Assets (`main` + `ASSETS` binding).
- `public/manifest.json` — moved from the repo root so Vite actually ships it (it was never in the build output before).
- `_redirects` — catch-all rewrite removed (Workers rejects it as an infinite loop); now comment-only and documented.
- `_headers` — cache-control rules added; existing security headers preserved; no CSP.
- `build.js` / `package.json` — deploy script and build hints now target the Worker, not Pages.
- `workers/supabase-keepalive/` — **new** cron Worker.
- `.gitignore` — ignores `.dev.vars` / `.wrangler/`.
