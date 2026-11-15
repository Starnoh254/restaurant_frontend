import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

/**
 * Low-level table pieces with consistent styling. Most screens should use <DataTable>
 * (components/data/data-table.tsx), which builds on these and handles loading/empty states.
 */
export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div className="w-full overflow-x-auto">
      <table className={cn("w-full border-collapse text-sm", className)} {...props} />
    </div>
  );
}

export function THead(props: ComponentProps<"thead">) {
  return <thead className="border-border bg-surface-muted/60 border-b" {...props} />;
}

export function TBody(props: ComponentProps<"tbody">) {
  return <tbody className="divide-border divide-y" {...props} />;
}

export function Tr({ className, ...props }: ComponentProps<"tr">) {
  return <tr className={cn("hover:bg-surface-muted/40 transition-colors", className)} {...props} />;
}

export function Th({ className, ...props }: ComponentProps<"th">) {
  return (
    <th
      scope="col"
      className={cn(
        "text-fg-muted px-4 py-2.5 text-left text-xs font-semibold tracking-wide uppercase",
        className,
      )}
      {...props}
    />
  );
}

export function Td({ className, ...props }: ComponentProps<"td">) {
  return <td className={cn("text-fg px-4 py-3 align-middle", className)} {...props} />;
}

/** Secondary line under a cell's main text (e.g. an item code under its name). */
export function CellSubtext({ children }: { children: ReactNode }) {
  return <div className="text-fg-muted text-xs">{children}</div>;
}
