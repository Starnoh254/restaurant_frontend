# Progressive Web App

The staff app can be installed on tablets, phones and desktops like a native app, and it handles
patchy Wi-Fi gracefully. This page explains how that works and why it was built this way.

## The pieces

| File                                                 | Role                                                                                   |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------- |
| `src/app/manifest.ts`                                | Web App Manifest (`/manifest.webmanifest`): name, icons, start URL, standalone window. |
| `src/lib/pwa/app-icon.tsx`                           | Draws the chef-hat icon as a PNG with `ImageResponse`. No image files to keep in sync. |
| `src/app/icons/[file]/route.ts`                      | Manifest icons (192, 512, maskable 512), rendered once at build time.                  |
| `src/app/apple-icon.tsx`                             | iOS home-screen icon (iOS ignores manifest icons).                                     |
| `src/app/layout.tsx`                                 | `viewport.themeColor` (title bar colour) and `appleWebApp` (iOS meta tags).            |
| `public/sw.js`                                       | The service worker: caching and the offline fallback.                                  |
| `src/components/pwa/service-worker-registration.tsx` | Registers `sw.js` (production builds only).                                            |
| `src/app/offline/page.tsx`                           | Page the service worker shows when a page is opened with no connection.                |
| `src/components/pwa/offline-banner.tsx`              | "You're offline" bar, using Next.js's experimental `useOffline` hook.                  |
| `src/proxy.ts`                                       | Lets the PWA files through without a session (see below).                              |
| `next.config.ts`                                     | `Cache-Control: no-cache` for `sw.js`; enables `experimental.useOffline`.              |

## Caching policy (and what we deliberately don't do)

| Request                | Strategy                 | Why                                                                                |
| ---------------------- | ------------------------ | ---------------------------------------------------------------------------------- |
| `/_next/static/*`      | Cache first              | File names contain a content hash, so a cached copy is never stale. Fast launches. |
| Page navigations       | Network, else `/offline` | Pages aren't cached: a shared tablet must not show the previous user's screens.    |
| `/api/*`               | Not touched              | Stock figures must be live, and writes must reach the server or visibly fail.      |
| Non-GET, other origins | Not touched              |                                                                                    |

We intentionally do **not** queue stock operations offline and replay them later. Stock
operations use idempotency keys and are checked against live stock; replaying a waste or transfer
minutes later, after someone else has changed the same stock, would be surprising. If that's ever
wanted it needs a proper design (visible pending queue, conflict handling), not a silent retry.

## Gotchas worth knowing

- **The proxy must let PWA files through.** The browser fetches the manifest, icons, `sw.js` and
  `/offline` without a session cookie. Redirecting them to `/login` breaks installation silently.
  If you add another PWA file, add it to the `matcher` exclusions in `src/proxy.ts`.
- **Changing `sw.js`:** bump `VERSION` at the top. The new worker deletes caches with other names
  when it activates.
- **HTTPS is required** for service workers and installation, except on `localhost`.
- **iOS** reads `apple-touch-icon` and `apple-mobile-web-app-*` meta tags rather than the manifest,
  and only offers install via Share > Add to Home Screen.
- **No service worker in `next dev`**: it would cache dev assets and fight hot reloading.

## Trying it locally

```powershell
npm run build
npm start              # http://localhost:3000
```

In Chrome DevTools > **Application**: _Manifest_ shows the parsed manifest and installability
errors; _Service workers_ shows the registered worker; _Cache storage_ shows `static-v1` and
`offline-v1`. To test offline, tick **Offline** in the _Network_ tab and open any page. The install
button appears in the address bar.

To unregister while debugging: _Application > Storage > Clear site data_.

## Possible next steps

- **Push notifications** (e.g. "delivery received", "stock below par"): needs VAPID keys, a
  `push` handler in `sw.js`, and the backend storing subscriptions and sending pushes. See
  `node_modules/next/dist/docs/01-app/02-guides/progressive-web-apps.md`.
- **Read-only offline data** (e.g. last-seen stock levels, clearly marked as stale): persist the
  TanStack Query cache, cleared on sign-out.
