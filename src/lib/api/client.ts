/**
 * The single HTTP client for the backend. Every feature's `api.ts` goes through here, so these
 * rules are implemented exactly once:
 *
 * 1. Same-origin `/api/v1/...` URLs (Next.js forwards them to Spring Boot, see next.config.ts).
 * 2. JSON in, JSON out.
 * 3. CSRF header on every state-changing request, with one automatic retry if the token was stale.
 * 4. Non-2xx responses become a typed `ApiError`; network failures become `NetworkError`.
 * 5. Optional `Idempotency-Key` header for stock operations.
 */
import { ApiError, NetworkError, toApiError } from "./errors";
import { CSRF_HEADER, ensureCsrfToken, refreshCsrfToken } from "./csrf";
import { toQueryString, type QueryParams } from "./query-string";

export const API_BASE = "/api/v1";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export interface RequestOptions {
  query?: QueryParams;
  body?: unknown;
  /** Sent as `Idempotency-Key`; the backend returns the original result if the same key is retried. */
  idempotencyKey?: string;
  signal?: AbortSignal;
}

export interface ApiResponse<T> {
  data: T;
  status: number;
  headers: Headers;
}

const MUTATING: ReadonlySet<Method> = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export async function request<T>(
  method: Method,
  path: string,
  options: RequestOptions = {},
): Promise<ApiResponse<T>> {
  const url = `${API_BASE}${path}${toQueryString(options.query)}`;

  const send = async (): Promise<Response> => {
    const headers = new Headers({ Accept: "application/json" });
    if (options.body !== undefined) headers.set("Content-Type", "application/json");
    if (options.idempotencyKey) headers.set("Idempotency-Key", options.idempotencyKey);
    if (MUTATING.has(method)) {
      const token = await ensureCsrfToken();
      if (token) headers.set(CSRF_HEADER, token);
    }
    try {
      return await fetch(url, {
        method,
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        credentials: "same-origin",
        cache: "no-store",
        signal: options.signal,
      });
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === "AbortError") throw cause;
      throw new NetworkError(cause);
    }
  };

  let response = await send();

  // A stale or missing CSRF token (e.g. after the session expired) is recoverable: get a fresh
  // token and try exactly once more. A second failure is a real error and is surfaced.
  if (response.status === 403 && MUTATING.has(method)) {
    const error = await toApiError(response.clone());
    if (error.isCsrfFailure) {
      await refreshCsrfToken();
      response = await send();
    }
  }

  if (!response.ok) throw await toApiError(response);

  return { data: await parseBody<T>(response), status: response.status, headers: response.headers };
}

async function parseBody<T>(response: Response): Promise<T> {
  if (response.status === 204) return undefined as T;
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

/** Convenience wrappers that return only the body. Use `request()` when you need status or headers. */
export const api = {
  get: <T>(path: string, query?: QueryParams, signal?: AbortSignal) =>
    request<T>("GET", path, { query, signal }).then((r) => r.data),
  post: <T>(path: string, body?: unknown, options?: Omit<RequestOptions, "body">) =>
    request<T>("POST", path, { ...options, body }).then((r) => r.data),
  put: <T>(path: string, body?: unknown) => request<T>("PUT", path, { body }).then((r) => r.data),
  patch: <T>(path: string, body?: unknown) =>
    request<T>("PATCH", path, { body }).then((r) => r.data),
  delete: <T = void>(path: string) => request<T>("DELETE", path).then((r) => r.data),
};

export { ApiError, NetworkError };
