import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils/cn";

const sizes = { sm: "h-4 w-4", md: "h-5 w-5", lg: "h-8 w-8" };

export function Spinner({
  size = "md",
  className,
}: {
  size?: keyof typeof sizes;
  className?: string;
}) {
  return <Loader2 aria-hidden className={cn("animate-spin", sizes[size], className)} />;
}

/** A centred spinner with an accessible label, for whole-section loading. */
export function LoadingBlock({
  label = "Loading…",
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      role="status"
      className={cn("text-fg-muted flex items-center justify-center gap-3 py-12", className)}
    >
      <Spinner />
      <span className="text-sm">{label}</span>
    </div>
  );
}
