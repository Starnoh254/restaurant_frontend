import { cn } from "@/lib/utils/cn";

/** Grey placeholder shown while content loads; keeps the layout from jumping. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cn("bg-surface-muted animate-pulse rounded-md", className)} />;
}
