import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface CheckboxProps extends Omit<ComponentProps<"input">, "type"> {
  label: ReactNode;
  description?: ReactNode;
}

/** Checkbox with its label. Clicking the text toggles it because the whole thing is a <label>. */
export function Checkbox({ label, description, className, id, ...props }: CheckboxProps) {
  return (
    <label htmlFor={id} className={cn("flex cursor-pointer items-start gap-3", className)}>
      <input
        id={id}
        type="checkbox"
        className="border-border mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded accent-[var(--primary)]"
        {...props}
      />
      <span className="grid gap-0.5">
        <span className="text-fg text-sm font-medium">{label}</span>
        {description && <span className="text-fg-muted text-xs">{description}</span>}
      </span>
    </label>
  );
}
