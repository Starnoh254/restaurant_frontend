import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, request } from "./client";
import { ApiError, NetworkError } from "./errors";

/**
 * The client is the riskiest shared code (every request goes through it), so it's tested
 * against a fake `fetch` that records what was sent and replays scripted responses.
 */

type Handler = (url: string, init: RequestInit) => Response | Promise<Response>;

function json(status: number, body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": status >= 400 ? "application/problem+json" : "application/json",
      ...headers,
    },
  });
}

let calls: { url: string; init: RequestInit }[];

function mockFetch(handler: Handler) {
  calls = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit = {}) => {
      calls.push({ url, init });
      return handler(url, init);
    }),
  );
}

const header = (init: RequestInit, name: string) => new Headers(init.headers).get(name);

beforeEach(() => {
  document.cookie = "XSRF-TOKEN=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/";
});
afterEach(() => vi.unstubAllGlobals());

describe("api client", () => {
  it("GETs JSON from the same-origin /api/v1 prefix with query params, without CSRF", async () => {
    mockFetch(() => json(200, { ok: true }));

    const data = await api.get<{ ok: boolean }>("/items", { q: "rice", page: 0, type: undefined });

    expect(data).toEqual({ ok: true });
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe("/api/v1/items?q=rice&page=0");
    expect(calls[0]!.init.method).toBe("GET");
    expect(header(calls[0]!.init, "X-XSRF-TOKEN")).toBeNull();
  });

  it("fetches the CSRF cookie before the first mutation and echoes it in the header", async () => {
    mockFetch((url) => {
      if (url === "/api/v1/auth/csrf") {
        document.cookie = "XSRF-TOKEN=token-123; path=/"; // what the browser does with Set-Cookie
        return json(200, { cookieName: "XSRF-TOKEN", headerName: "X-XSRF-TOKEN" });
      }
      return json(201, { id: "1" });
    });

    await api.post("/items", { name: "Rice" });

    expect(calls.map((c) => c.url)).toEqual(["/api/v1/auth/csrf", "/api/v1/items"]);
    const post = calls[1]!.init;
    expect(header(post, "X-XSRF-TOKEN")).toBe("token-123");
    expect(header(post, "Content-Type")).toBe("application/json");
    expect(post.body).toBe(JSON.stringify({ name: "Rice" }));
  });

  it("reuses an existing CSRF cookie without calling /csrf", async () => {
    document.cookie = "XSRF-TOKEN=existing; path=/";
    mockFetch(() => json(200, {}));

    await api.patch("/items/1/status", { active: false });

    expect(calls.map((c) => c.url)).toEqual(["/api/v1/items/1/status"]);
    expect(header(calls[0]!.init, "X-XSRF-TOKEN")).toBe("existing");
  });

  it("refreshes the token and retries once when the backend rejects the CSRF token", async () => {
    document.cookie = "XSRF-TOKEN=stale; path=/";
    let attempts = 0;
    mockFetch((url) => {
      if (url === "/api/v1/auth/csrf") {
        document.cookie = "XSRF-TOKEN=fresh; path=/";
        return json(200, {});
      }
      attempts += 1;
      if (attempts === 1) {
        return json(403, {
          title: "Forbidden",
          type: "https://api.restaurant.local/problems/csrf-token-invalid",
        });
      }
      return json(200, { saved: true });
    });

    const data = await api.post("/items", {});

    expect(data).toEqual({ saved: true });
    expect(calls.map((c) => c.url)).toEqual([
      "/api/v1/items",
      "/api/v1/auth/csrf",
      "/api/v1/items",
    ]);
    expect(header(calls[2]!.init, "X-XSRF-TOKEN")).toBe("fresh");
  });

  it("does not retry a 403 that is a real permission failure", async () => {
    document.cookie = "XSRF-TOKEN=t; path=/";
    mockFetch(() =>
      json(403, { title: "Forbidden", type: "https://api.restaurant.local/problems/forbidden" }),
    );

    await expect(api.post("/items", {})).rejects.toMatchObject({
      status: 403,
      isCsrfFailure: false,
    });
    expect(calls).toHaveLength(1);
  });

  it("turns a ProblemDetail into a typed ApiError with code, field errors and correlation id", async () => {
    document.cookie = "XSRF-TOKEN=t; path=/";
    mockFetch(() =>
      json(400, {
        type: "https://api.restaurant.local/problems/validation-failed",
        title: "Validation failed",
        status: 400,
        detail: "One or more fields are invalid.",
        errors: [{ field: "lines[0].quantity", message: "quantity is required" }],
        correlationId: "abc-123",
      }),
    );

    const error = await api.post("/inventory/waste", {}).catch((e: unknown) => e);

    expect(error).toBeInstanceOf(ApiError);
    const apiError = error as ApiError;
    expect(apiError.message).toBe("One or more fields are invalid.");
    expect(apiError.isValidation).toBe(true);
    expect(apiError.fieldErrors).toEqual([
      { field: "lines[0].quantity", message: "quantity is required" },
    ]);
    expect(apiError.correlationId).toBe("abc-123");
    expect(apiError.typeSlug).toBe("validation-failed");
  });

  it("gives a friendly message for a non-JSON gateway error", async () => {
    mockFetch(
      () =>
        new Response("<html>Bad gateway</html>", {
          status: 502,
          headers: { "Content-Type": "text/html" },
        }),
    );

    const error = (await api.get("/items").catch((e: unknown) => e)) as ApiError;

    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(502);
    expect(error.message).toMatch(/unavailable/i);
  });

  it("wraps connection failures in NetworkError", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => Promise.reject(new TypeError("Failed to fetch"))),
    );

    await expect(api.get("/items")).rejects.toBeInstanceOf(NetworkError);
  });

  it("sends the Idempotency-Key header and exposes response headers", async () => {
    document.cookie = "XSRF-TOKEN=t; path=/";
    mockFetch(() => json(200, { id: "op-1" }, { "Idempotent-Replayed": "true" }));

    const response = await request("POST", "/inventory/transfers", {
      body: {},
      idempotencyKey: "key-1",
    });

    expect(header(calls[0]!.init, "Idempotency-Key")).toBe("key-1");
    expect(response.headers.get("Idempotent-Replayed")).toBe("true");
  });

  it("returns undefined for 204 No Content", async () => {
    document.cookie = "XSRF-TOKEN=t; path=/";
    mockFetch(() => new Response(null, { status: 204 }));

    await expect(api.post("/auth/logout")).resolves.toBeUndefined();
  });
});
