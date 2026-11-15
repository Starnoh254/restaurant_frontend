import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PageMeta } from "@/lib/api/types";
import { Button } from "./button";

export interface PaginationProps {
  page: PageMeta;
  /** Receives the new 0-based page number. */
  onPageChange: (page: number) => void;
}

/** "Showing 21–40 of 132" with previous/next. Works with Spring's 0-based page numbers. */
export function Pagination({ page, onPageChange }: PaginationProps) {
  const { number, size, totalElements, totalPages } = page;
  if (totalElements === 0) return null;

  const from = number * size + 1;
  const to = Math.min((number + 1) * size, totalElements);

  return (
    <nav
      aria-label="Pagination"
      className="border-border flex items-center justify-between gap-4 border-t px-4 py-3"
    >
      <p className="text-fg-muted text-sm">
        Showing <span className="text-fg font-medium">{from}</span>–
        <span className="text-fg font-medium">{to}</span> of{" "}
        <span className="text-fg font-medium">{totalElements}</span>
      </p>
      <div className="flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(number - 1)}
          disabled={number <= 0}
          icon={<ChevronLeft aria-hidden className="h-4 w-4" />}
        >
          Previous
        </Button>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => onPageChange(number + 1)}
          disabled={number + 1 >= totalPages}
        >
          Next
          <ChevronRight aria-hidden className="h-4 w-4" />
        </Button>
      </div>
    </nav>
  );
}
