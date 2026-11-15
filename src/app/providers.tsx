"use client";

import { MutationCache, QueryCache, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ToastProvider } from "@/components/ui";
import { authKeys } from "@/features/auth";
import { ApiError } from "@/lib/api/errors";

/**
 * App-wide client providers. Mounted once by the root layout.
 *
 * TanStack Query is our server-state cache: it fetches, caches, de-duplicates, retries and
 * refreshes data, so components just call `useItems()` and render.
 */
function createQueryClient() {
  // When any request returns 401 the session has expired. Re-checking /auth/me flips the user to
  // `null`, and <AuthGuard> sends them to the login page. One place, every screen.
  const onError = (error: unknown) => {
    if (error instanceof ApiError && error.isUnauthorized) {
      void queryClient.invalidateQueries({ queryKey: authKeys.me });
    }
  };

  const queryClient: QueryClient = new QueryClient({
    queryCache: new QueryCache({ onError }),
    mutationCache: new MutationCache({ onError }),
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: true,
        // Retrying a 4xx can't succeed (bad request, forbidden, not found); only retry server/network failures.
        retry: (failureCount, error) => {
          if (error instanceof ApiError && error.status < 500) return false;
          return failureCount < 2;
        },
      },
      // Never auto-retry writes: a stock operation must be retried deliberately (with its idempotency key).
      mutations: { retry: false },
    },
  });
  return queryClient;
}

export function Providers({ children }: { children: ReactNode }) {
  // useState, not a module-level constant: one client per browser tab and never shared between
  // server requests (which would leak one user's cached data to another).
  const [queryClient] = useState(createQueryClient);
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  );
}
