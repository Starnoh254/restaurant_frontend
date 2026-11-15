"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { QueryError } from "@/components/data";
import { LoadingBlock } from "@/components/ui";
import { useCurrentUser } from "../hooks";
import { loginPathFor } from "../redirect";

/**
 * Wraps every signed-in page (see app/(app)/layout.tsx).
 *
 * proxy.ts already redirects requests that have no session cookie at all. This guard handles the
 * rest: an expired or invalid session (cookie present, /auth/me says 401) and loading/error states.
 */
export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: user, isPending, error, refetch } = useCurrentUser();

  useEffect(() => {
    if (user === null) router.replace(loginPathFor(pathname));
  }, [user, pathname, router]);

  if (isPending) return <LoadingBlock label="Checking your session…" className="min-h-screen" />;
  if (error) {
    return (
      <div className="mx-auto max-w-md pt-24">
        <QueryError error={error} onRetry={() => refetch()} title="Couldn't verify your session" />
      </div>
    );
  }
  if (!user) return <LoadingBlock label="Redirecting to sign in…" className="min-h-screen" />;

  return <>{children}</>;
}
