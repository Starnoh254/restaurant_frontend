import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useIdempotencyKey } from "./use-idempotency-key";

describe("useIdempotencyKey", () => {
  it("reuses the key when the same payload is retried", () => {
    const { result } = renderHook(() => useIdempotencyKey());
    const first = result.current.keyFor({ location: "KITCHEN", qty: 2 });
    expect(result.current.keyFor({ location: "KITCHEN", qty: 2 })).toBe(first);
  });

  it("issues a new key when the payload changes (the backend rejects a reused key with a new body)", () => {
    const { result } = renderHook(() => useIdempotencyKey());
    const first = result.current.keyFor({ qty: 2 });
    expect(result.current.keyFor({ qty: 3 })).not.toBe(first);
  });

  it("issues a new key after reset, so the next operation is a new posting", () => {
    const { result } = renderHook(() => useIdempotencyKey());
    const first = result.current.keyFor({ qty: 2 });
    result.current.reset();
    expect(result.current.keyFor({ qty: 2 })).not.toBe(first);
  });
});
