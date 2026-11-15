"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";

/**
 * List filters and the current page live in the URL (`/catalogue/items?q=rice&page=2`), not in
 * component state. That makes them survive a refresh, work with the back button, and be shareable.
 *
 * `useSearchParams` requires a <Suspense> boundary above the component (Next.js rule), which every
 * screen gets from its page.tsx.
 *
 * @example
 * const [params, setParams] = useUrlState();
 * params.get("q");                 // read
 * setParams({ q: "rice", page: null }); // write; null/"" removes the key
 */
export function useUrlState() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const setParams = useCallback(
    (updates: Record<string, string | number | boolean | null | undefined>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === undefined || value === "") next.delete(key);
        else next.set(key, String(value));
      }
      const query = next.toString();
      router.replace(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const params = useMemo(() => new URLSearchParams(searchParams.toString()), [searchParams]);
  return [params, setParams] as const;
}

/** Reads a 0-based page number from the URL, tolerating garbage like `?page=abc`. */
export function readPage(params: URLSearchParams): number {
  const value = Number(params.get("page"));
  return Number.isInteger(value) && value > 0 ? value : 0;
}
