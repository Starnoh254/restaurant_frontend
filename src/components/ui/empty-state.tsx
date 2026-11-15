import { Inbox, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface EmptyStateProps {
  title: ReactNode;
  description?: ReactNode;
  icon?: LucideIcon;
  /** Usually a button that resolves the emptiness ("Create item"). */
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center gap-3 px-6 py-14 text-center", className)}>
      <div className="bg-surface-muted text-fg-muted rounded-full p-3">
        <Icon aria-hidden className="h-6 w-6" />
      </div>
      <div className="grid gap-1">
        <p className="text-fg font-medium">{title}</p>
        {description && <p className="text-fg-muted max-w-sm text-sm">{description}</p>}
      </div>
      {action}
    </div>
  );
}
