import type { Metadata } from "next";
import { WifiOff } from "lucide-react";

export const metadata: Metadata = { title: "Offline" };

/**
 * Shown by the service worker (public/sw.js) when a page is opened with no connection.
 *
 * It's cached when the service worker installs, so it must work on its own: no data fetching,
 * no sign-in check (it lives outside the (app) route group), and a plain <a> rather than <Link>
 * so "Try again" works even if the page's JavaScript never loads.
 */
export default function OfflinePage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="bg-surface border-border grid max-w-sm gap-4 rounded-xl border p-8 text-center shadow-sm">
        <span className="bg-primary-soft text-primary mx-auto flex h-12 w-12 items-center justify-center rounded-full">
          <WifiOff aria-hidden className="h-6 w-6" />
        </span>
        <h1 className="text-fg text-lg font-semibold">You&apos;re offline</h1>
        <p className="text-fg-muted text-sm">
          This device can&apos;t reach the server. Check the Wi-Fi, then try again.
        </p>
        {/* href="" reloads the current URL, i.e. the page the user was actually trying to open. */}
        <a
          href=""
          className="bg-primary text-primary-fg hover:bg-primary-hover rounded-lg px-4 py-2 text-sm font-medium"
        >
          Try again
        </a>
      </div>
    </main>
  );
}
