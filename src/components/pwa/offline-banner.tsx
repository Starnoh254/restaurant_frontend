"use client";

import { WifiOff } from "lucide-react";
import { useOffline } from "next/offline";

/**
 * Thin bar shown while the connection is down (kitchen and store-room Wi-Fi is often patchy).
 *
 * `useOffline` comes from Next.js's experimental offline support (`experimental.useOffline` in
 * next.config.ts): it notices the browser's offline event or a failed navigation, polls until the
 * server is reachable again, then retries the blocked navigation by itself.
 */
export function OfflineBanner() {
  const isOffline = useOffline();
  if (!isOffline) return null;

  return (
    <div
      role="status"
      className="bg-warning-soft text-warning border-border sticky top-0 z-40 flex items-center justify-center gap-2 border-b px-4 py-2 text-sm font-medium"
    >
      <WifiOff aria-hidden className="h-4 w-4" />
      You&apos;re offline. Changes can&apos;t be saved until the connection is back.
    </div>
  );
}
