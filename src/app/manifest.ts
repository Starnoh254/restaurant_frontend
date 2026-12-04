import type { MetadataRoute } from "next";

/**
 * Web App Manifest, served at /manifest.webmanifest. Next.js links it from every page's <head>.
 *
 * This file is what makes the app *installable*: it tells the browser the app's name, its icons,
 * which URL to open when launched, and to open it in its own window (`display: "standalone"`)
 * instead of a browser tab. See docs/pwa.md.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    // A stable identity for the installed app, so changing start_url later doesn't create a
    // "different" app on devices that already installed it.
    id: "/",
    name: "Restaurant Back Office",
    short_name: "Restaurant", // Shown under the home-screen icon, where space is tight.
    description: "Restaurant inventory, production and POS back office",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    // Kitchen and store tablets are used both ways round.
    orientation: "any",
    // Splash screen colour while the app boots (Android), and the window/status-bar colour.
    // Match --bg and --sidebar in globals.css so launching doesn't flash a different colour.
    background_color: "#f6f5f3",
    theme_color: "#1c1917",
    categories: ["business", "food", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // Long-press the home-screen icon (Android) or right-click the dock icon (desktop) to jump
    // straight to the most common staff tasks.
    shortcuts: [
      { name: "Stock levels", url: "/inventory/stock" },
      { name: "Record waste", url: "/inventory/waste" },
      { name: "Adjust stock", url: "/inventory/adjust" },
    ],
  };
}
