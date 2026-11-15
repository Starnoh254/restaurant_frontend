"use client";

import { useEffect } from "react";
import { Alert, Button } from "@/components/ui";

/**
 * Error boundary for signed-in pages: a rendering bug shows this panel inside the app shell
 * instead of a blank screen. Data-loading errors are handled closer to the data (QueryError).
 */
export default function SignedInError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto grid max-w-lg gap-4 pt-16">
      <Alert tone="danger" title="This page crashed">
        <p>Something unexpected happened while showing this page.</p>
        {error.digest && <p className="mt-1 font-mono text-xs">Reference: {error.digest}</p>}
      </Alert>
      <Button variant="secondary" className="w-fit" onClick={reset}>
        Try again
      </Button>
    </div>
  );
}
