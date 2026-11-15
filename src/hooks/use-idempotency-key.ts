"use client";

import { useCallback, useRef } from "react";

/**
 * Gives each *logical* submission one `Idempotency-Key`.
 *
 * Why: stock operations must never be posted twice. If a request times out, the user (or the
 * network layer) retries; with the same key the backend replays the original result instead of
 * moving stock again.
 *
 * Rules implemented here:
 * - Retrying the same payload reuses the key (safe retry).
 * - Changing the payload creates a new key. The backend rejects a reused key with a different
 *   body (409 IDEMPOTENCY_KEY_REUSED), so editing a form after a failure must not reuse it.
 * - After a success, call `reset()` so the next operation gets a fresh key.
 */
export function useIdempotencyKey() {
  const last = useRef<{ fingerprint: string; key: string } | null>(null);

  const keyFor = useCallback((payload: unknown): string => {
    const fingerprint = JSON.stringify(payload);
    if (last.current?.fingerprint !== fingerprint) {
      last.current = { fingerprint, key: crypto.randomUUID() };
    }
    return last.current.key;
  }, []);

  const reset = useCallback(() => {
    last.current = null;
  }, []);

  return { keyFor, reset };
}
