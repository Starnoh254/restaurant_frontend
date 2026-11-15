export const DEFAULT_AFTER_LOGIN = "/dashboard";

/**
 * Sanitises the `?next=` parameter used to return to a page after login.
 * Only same-site paths are allowed: `//evil.com` or `https://evil.com` would turn the login page
 * into an "open redirect" an attacker could use in phishing links.
 */
export function safeNextPath(next: string | null | undefined): string {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return DEFAULT_AFTER_LOGIN;
  }
  if (next.startsWith("/login")) return DEFAULT_AFTER_LOGIN;
  return next;
}

export function loginPathFor(currentPath: string): string {
  return `/login?next=${encodeURIComponent(currentPath)}`;
}
