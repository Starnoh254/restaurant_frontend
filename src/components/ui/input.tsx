import type { ComponentProps } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Shared look for every text-like control (input, select, textarea). `aria-invalid` drives the
 * error style, so a field turns red exactly when screen readers are told it is invalid.
 */
export const controlClasses =
  "w-full rounded-lg border border-border bg-surface px-3 text-sm text-fg shadow-xs transition-colors " +
  "placeholder:text-fg-muted/70 hover:border-border-strong " +
  "focus-visible:border-ring focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/20 " +
  "disabled:cursor-not-allowed disabled:bg-surface-muted disabled:opacity-70 " +
  "aria-invalid:border-danger aria-invalid:focus-visible:ring-danger/20";

export function Input({ className, type = "text", ...props }: ComponentProps<"input">) {
  return <input type={type} className={cn(controlClasses, "h-10", className)} {...props} />;
}

export function Textarea({ className, rows = 3, ...props }: ComponentProps<"textarea">) {
  return <textarea rows={rows} className={cn(controlClasses, "py-2", className)} {...props} />;
}
