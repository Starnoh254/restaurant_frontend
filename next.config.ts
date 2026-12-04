import type { NextConfig } from "next";

/**
 * Where the Spring Boot backend lives. Read at build/start time on the server only.
 * The browser never sees this URL: it always calls same-origin `/api/v1/...` paths.
 */
const backendUrl = process.env.BACKEND_URL ?? "http://localhost:8080";

/** Baseline security headers for every page. The API's own headers come from Spring Security. */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  // Don't advertise the framework in responses.
  poweredByHeader: false,

  /**
   * Thin BFF: the browser talks to Next.js, Next.js forwards /api/v1/* to Spring Boot.
   *
   * Why a rewrite instead of calling Spring directly from the browser?
   * - Same origin: the JSESSIONID and XSRF-TOKEN cookies are first-party, so no CORS setup,
   *   no SameSite=None, and no credentials mode gymnastics.
   * - The backend URL stays private and can change per environment without rebuilding the client.
   * - Request/response bodies are streamed through, not buffered (see docs/architecture.md).
   */
  async rewrites() {
    return [{ source: "/api/v1/:path*", destination: `${backendUrl}/api/v1/:path*` }];
  },

  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        // The service worker must never be served from an HTTP cache, or a bug fix in it could
        // take days to reach devices. (Browsers cap this at 24h anyway; we want "always check".)
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Security-Policy", value: "default-src 'self'; script-src 'self'" },
        ],
      },
    ];
  },

  experimental: {
    // Detects lost connectivity, retries blocked navigations when it returns, and powers the
    // `useOffline` hook behind <OfflineBanner>. Experimental in Next.js 16; see docs/pwa.md.
    useOffline: true,
  },

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
