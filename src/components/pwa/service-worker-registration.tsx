"use client";

import { useEffect } from "react";

/**
 * Registers public/sw.js once the page has loaded. Renders nothing.
 *
 * Production only: in `next dev` a service worker caching /_next/static would fight with hot
 * reloading. To try the PWA locally, use `npm run build && npm start` (see docs/pwa.md).
 */
export function ServiceWorkerRegistration() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    navigator.serviceWorker
      // updateViaCache: "none" makes the browser always re-download sw.js to check for a new
      // version, instead of trusting its HTTP cache.
      .register("/sw.js", { scope: "/", updateViaCache: "none" })
      .catch((error: unknown) => {
        // The app works fine without a service worker; it just isn't available offline.
        console.warn("Service worker registration failed", error);
      });
  }, []);

  return null;
}
