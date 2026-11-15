import type { ReactNode } from "react";
import type { PageMeta } from "@/lib/api/types";
import { cn } from "@/lib/utils/cn";
import { Pagination, Skeleton, TBody, THead, Table, Td, Th, Tr } from "@/components/ui";
import { QueryError } from "./query-error";

export interface Column<T> {
  /** Unique key for React; also documents what the column shows. */
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  /** Applied to both header and cells, e.g. "text-right" for numbers. */
  className?: string;
}

export interface DataTableProps<T> {
  columns: Column<T>[];
  rows: T[] | undefined;
  rowKey: (row: T) => string;
  isLoading?: boolean;
  error?: unknown;
  onRetry?: () => void;
  /** Shown when the request succeeded with zero rows. Usually an <EmptyState>. */
  empty: ReactNode;
  /** Pass a Spring page's metadata to show pagination under the table. */
  page?: PageMeta;
  onPageChange?: (page: number) => void;
  /** Accessible name of the table. */
  caption: string;
}

/**
 * Every list in the app is a DataTable. It owns the four states of a remote list so screens
 * never re-implement them: loading (skeleton rows), error (with retry), empty, and data.
 *
 * @example
 * <DataTable
 *   caption="Items"
 *   columns={[{ key: "name", header: "Name", cell: (item) => item.name }]}
 *   rows={query.data?.content}
 *   rowKey={(item) => item.id}
 *   isLoading={query.isPending}
 *   error={query.error}
 *   onRetry={query.refetch}
 *   empty={<EmptyState title="No items yet" />}
 *   page={query.data?.page}
 *   onPageChange={setPage}
 * />
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  isLoading,
  error,
  onRetry,
  empty,
  page,
  onPageChange,
  caption,
}: DataTableProps<T>) {
  if (error) return <QueryError error={error} onRetry={onRetry} />;
  if (!isLoading && rows && rows.length === 0) return <>{empty}</>;

  return (
    <div>
      <Table aria-busy={isLoading || undefined}>
        <caption className="sr-only">{caption}</caption>
        <THead>
          <tr>
            {columns.map((column) => (
              <Th key={column.key} className={column.className}>
                {column.header}
              </Th>
            ))}
          </tr>
        </THead>
        <TBody>
          {isLoading || !rows
            ? Array.from({ length: 5 }, (_, index) => (
                <tr key={index}>
                  {columns.map((column) => (
                    <Td key={column.key}>
                      <Skeleton className="h-4 w-full max-w-40" />
                    </Td>
                  ))}
                </tr>
              ))
            : rows.map((row) => (
                <Tr key={rowKey(row)}>
                  {columns.map((column) => (
                    <Td key={column.key} className={cn(column.className)}>
                      {column.cell(row)}
                    </Td>
                  ))}
                </Tr>
              ))}
        </TBody>
      </Table>
      {page && onPageChange && <Pagination page={page} onPageChange={onPageChange} />}
    </div>
  );
}
