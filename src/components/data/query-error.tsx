import { RotateCw } from "lucide-react";
import { ApiError, errorMessage } from "@/lib/api/errors";
import { Alert, Button } from "@/components/ui";

/**
 * Standard display for a failed load: message, the backend's correlation id (so support can
 * find the log line), and a retry button.
 */
export function QueryError({
  error,
  onRetry,
  title = "Couldn't load data",
}: {
  error: unknown;
  onRetry?: () => void;
  title?: string;
}) {
  const correlationId = error instanceof ApiError ? error.correlationId : undefined;
  return (
    <div className="grid gap-3 p-4">
      <Alert tone="danger" title={title}>
        <p>{errorMessage(error)}</p>
        {correlationId && (
          <p className="mt-1 font-mono text-xs opacity-80">Reference: {correlationId}</p>
        )}
      </Alert>
      {onRetry && (
        <Button
          variant="secondary"
          size="sm"
          className="w-fit"
          onClick={onRetry}
          icon={<RotateCw aria-hidden className="h-4 w-4" />}
        >
          Try again
        </Button>
      )}
    </div>
  );
}

/** Inline alert for a failed mutation that isn't tied to a single field (e.g. INSUFFICIENT_STOCK). */
export function MutationError({ error }: { error: unknown }) {
  if (!error) return null;
  // Validation errors are already shown under their fields; don't repeat them in a banner.
  if (error instanceof ApiError && error.isValidation) {
    return <Alert tone="danger" title="Please fix the highlighted fields." />;
  }
  const correlationId = error instanceof ApiError ? error.correlationId : undefined;
  return (
    <Alert tone="danger" title={error instanceof ApiError ? error.title : "Something went wrong"}>
      <p>{errorMessage(error)}</p>
      {correlationId && (
        <p className="mt-1 font-mono text-xs opacity-80">Reference: {correlationId}</p>
      )}
    </Alert>
  );
}
