/**
 * Service worker: a script the browser runs in the background, separate from the page. Once
 * registered (see src/components/pwa/service-worker-registration.tsx) it sees every request the
 * app makes and decides how to answer it: from the network, from its own cache, or both.
 *
 * Plain JavaScript in public/ on purpose: it must be served from the site root (/sw.js) so its
 * scope covers the whole app, and it never goes through the Next.js bundler.
 *
 * What we cache, and what we deliberately don't (see docs/pwa.md for the reasoning):
 * - /_next/static/*  cache-first. File names contain a content hash, so a cached copy can never
 *                    be stale. This makes repeat launches fast and survives flaky Wi-Fi.
 * - page navigations network-first, and if the network is down, the /offline page.
 *                    Pages are NOT cached: they belong to a signed-in user, and a shared kitchen
 *                    tablet must not show the previous person's screens after they sign out.
 * - /api/*           never touched. Stock numbers must be live, and writes must reach the server
 *                    or visibly fail; a service worker silently replaying them would be dangerous.
 */

// Bump this when the caching logic changes: `activate` deletes caches with any other name.
const VERSION = "v1";
const STATIC_CACHE = `static-${VERSION}`;
const OFFLINE_CACHE = `offline-${VERSION}`;
const OFFLINE_URL = "/offline";

// ---------------------------------------------------------------------------------------------
// install: runs once when a new version of this file is found. Prepare the offline fallback now,
// while we still have a network.
// ---------------------------------------------------------------------------------------------
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(OFFLINE_CACHE);
      const response = await fetch(OFFLINE_URL, { cache: "reload" });
      if (!response.ok) throw new Error(`Could not fetch ${OFFLINE_URL}: ${response.status}`);

      // The offline page needs its CSS (and fonts) too, or it renders unstyled. Find the hashed
      // /_next/static files it references and cache those alongside it.
      const html = await response.clone().text();
      // (Backslash excluded: the same URLs also appear JSON-escaped inside the inline RSC payload.)
      const assets = [...new Set(html.match(/\/_next\/static\/[^"'\s)\\]+/g) ?? [])];
      const staticCache = await caches.open(STATIC_CACHE);
      await Promise.all(
        assets.map((url) =>
          staticCache.add(url).catch(() => {
            /* A missing asset shouldn't block installation. */
          }),
        ),
      );

      await cache.put(OFFLINE_URL, response);
      // Take over from the previous version immediately instead of waiting for every tab to
      // close. Safe here because we never cache pages, so old and new versions can't disagree.
      await self.skipWaiting();
    })(),
  );
});

// ---------------------------------------------------------------------------------------------
// activate: the new version is now in charge. Delete caches left by older versions.
// ---------------------------------------------------------------------------------------------
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keep = new Set([STATIC_CACHE, OFFLINE_CACHE]);
      const names = await caches.keys();
      await Promise.all(names.filter((name) => !keep.has(name)).map((name) => caches.delete(name)));
      // Start controlling pages that are already open (otherwise only the next load would be).
      await self.clients.claim();
    })(),
  );
});

// ---------------------------------------------------------------------------------------------
// fetch: every request from a controlled page passes through here. Not calling
// event.respondWith() means "do what the browser would have done anyway".
// ---------------------------------------------------------------------------------------------
self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Only same-origin GETs. Everything else (POST/PUT/DELETE, other sites) goes straight through.
  if (request.method !== "GET" || url.origin !== self.location.origin) return;

  // The API is always live. See the note at the top of this file.
  if (url.pathname.startsWith("/api/")) return;

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(networkWithOfflineFallback(request));
  }
});

/** Answer from the cache if we have it; otherwise fetch, keep a copy, and answer. */
async function cacheFirst(request) {
  const cache = await caches.open(STATIC_CACHE);
  const cached = await cache.match(request);
  if (cached) return cached;

  const response = await fetch(request);
  if (response.ok) await cache.put(request, response.clone());
  return response;
}

/** Always try the network. Only when it fails outright (no connection) show the offline page. */
async function networkWithOfflineFallback(request) {
  try {
    return await fetch(request);
  } catch {
    const cached = await caches.match(OFFLINE_URL, { cacheName: OFFLINE_CACHE });
    return cached ?? Response.error();
  }
}
