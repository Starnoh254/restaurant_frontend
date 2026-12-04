import { NextResponse, type NextRequest } from "next/server";

/**
 * Next.js 16 "proxy" (formerly "middleware"): runs on the server before a page renders.
 *
 * It does an *optimistic* check only: no session cookie at all means the user is certainly not
 * signed in, so redirect to /login immediately instead of rendering a page that would just
 * bounce. It cannot tell whether a present cookie is still valid (only Spring knows), so that
 * case is handled in the browser by <AuthGuard> via GET /api/v1/auth/me.
 */
const SESSION_COOKIE = "JSESSIONID";

export function proxy(request: NextRequest) {
  if (!request.cookies.has(SESSION_COOKIE)) {
    const { pathname, search } = request.nextUrl;
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  // Everything except: the login page, API calls (forwarded to Spring, which answers 401 itself),
  // Next.js internals, static files, and the PWA files. The browser fetches the manifest, icons,
  // service worker and offline page *without* the user being signed in (e.g. while installing),
  // so redirecting those to /login would silently break installation and offline mode.
  matcher: [
    "/((?!login|offline|api/|_next/|favicon.ico|manifest.webmanifest|sw.js|apple-icon|.*\\.(?:svg|png|jpg|ico|webp)$).*)",
  ],
};
