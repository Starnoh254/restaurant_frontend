/**
 * CSRF protection, client side.
 *
 * The backend authenticates with a session cookie, which the browser attaches to every request
 * automatically, including requests triggered by a malicious site. To prove a request really comes
 * from our own pages, Spring Security requires state-changing requests (POST/PUT/PATCH/DELETE) to
 * echo the value of the `XSRF-TOKEN` cookie in the `X-XSRF-TOKEN` header. Another site can make
 * the browser *send* our cookie but cannot *read* it, so it cannot build that header.
 *
 * The cookie is created lazily by `GET /api/v1/auth/csrf`. We read it fresh before every
 * mutation, because the backend may rotate or clear it (e.g. on logout).
 */

export const CSRF_COOKIE = "XSRF-TOKEN";
export const CSRF_HEADER = "X-XSRF-TOKEN";
export const CSRF_ENDPOINT = "/api/v1/auth/csrf";

export function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const prefix = `${name}=`;
  for (const part of document.cookie.split(";")) {
    const cookie = part.trim();
    if (cookie.startsWith(prefix)) {
      const value = decodeURIComponent(cookie.slice(prefix.length));
      return value || undefined;
    }
  }
  return undefined;
}

// Shared in-flight request so ten parallel mutations trigger only one /csrf call.
let pending: Promise<void> | null = null;

/** Asks the backend to (re)issue the XSRF-TOKEN cookie. */
export function refreshCsrfToken(): Promise<void> {
  pending ??= fetch(CSRF_ENDPOINT, { credentials: "same-origin", cache: "no-store" })
    .then(() => undefined)
    .finally(() => {
      pending = null;
    });
  return pending;
}

/** Returns the current token, fetching it first if the cookie doesn't exist yet. */
export async function ensureCsrfToken(): Promise<string | undefined> {
  let token = readCookie(CSRF_COOKIE);
  if (!token) {
    await refreshCsrfToken();
    token = readCookie(CSRF_COOKIE);
  }
  return token;
}
