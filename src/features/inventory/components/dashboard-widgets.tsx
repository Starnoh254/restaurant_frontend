"use client";

import { AlertTriangle, ArrowRight } from "lucide-react";
import Link from "next/link";
import { QueryError } from "@/components/data";
import { Card, CardHeader, EmptyState, Skeleton } from "@/components/ui";
import { formatDateTime, formatQuantity } from "@/lib/utils/format";
import { useBalances, useMovements } from "../hooks";
import { useLocationName } from "./location-select";
import { OperationTypeBadge, QuantityDelta } from "./operation-type-badge";

/** Dashboard card: items at or below their reorder level. */
export function LowStockCard() {
  const lowStock = useBalances({ lowStockOnly: true, size: 6 });
  const locationName = useLocationName();
  const count = lowStock.data?.page.totalElements;

  return (
    <Card>
      <CardHeader
        title={
          <span className="flex items-center gap-2">
            <AlertTriangle aria-hidden className="text-danger h-4 w-4" /> Low stock
            {count !== undefined && (
              <span className="text-fg-muted text-sm font-normal">({count})</span>
            )}
          </span>
        }
        actions={<ViewAll href="/inventory/stock?low=true" />}
      />
      {lowStock.error ? (
        <QueryError error={lowStock.error} onRetry={() => lowStock.refetch()} />
      ) : !lowStock.data ? (
        <ListSkeleton />
      ) : lowStock.data.content.length === 0 ? (
        <EmptyState
          title="Nothing is running low"
          description="All items with a reorder level are above it."
        />
      ) : (
        <ul className="divide-border divide-y">
          {lowStock.data.content.map((row) => (
            <li
              key={`${row.itemId}-${row.location}`}
              className="flex items-center justify-between gap-3 px-5 py-3 text-sm"
            >
              <div className="min-w-0">
                <Link
                  href={`/catalogue/items/${row.itemId}`}
                  className="hover:text-primary block truncate font-medium"
                >
                  {row.itemName}
                </Link>
                <span className="text-fg-muted text-xs">{locationName(row.location)}</span>
              </div>
              <div className="text-right">
                <p className="text-danger font-semibold tabular-nums">
                  {formatQuantity(row.quantity, row.unit)}
                </p>
                <p className="text-fg-muted text-xs">
                  reorder at {formatQuantity(row.reorderLevel, row.unit)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

/** Dashboard card: the latest ledger entries. */
export function RecentMovementsCard() {
  const movements = useMovements({ size: 8 });
  const locationName = useLocationName();

  return (
    <Card>
      <CardHeader title="Recent movements" actions={<ViewAll href="/inventory/movements" />} />
      {movements.error ? (
        <QueryError error={movements.error} onRetry={() => movements.refetch()} />
      ) : !movements.data ? (
        <ListSkeleton />
      ) : movements.data.content.length === 0 ? (
        <EmptyState title="No stock has moved yet" />
      ) : (
        <ul className="divide-border divide-y">
          {movements.data.content.map((row) => (
            <li key={row.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
              <div className="min-w-0">
                <Link
                  href={`/inventory/operations/${row.operationId}`}
                  className="hover:text-primary block truncate font-medium"
                >
                  {row.itemName}
                </Link>
                <span className="text-fg-muted flex flex-wrap items-center gap-2 text-xs">
                  <OperationTypeBadge type={row.operationType} />
                  {locationName(row.location)} · {formatDateTime(row.occurredAt)}
                </span>
              </div>
              <QuantityDelta value={row.quantityDelta} unit={row.unit} />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function ViewAll({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="text-primary inline-flex items-center gap-1 text-sm font-medium hover:underline"
    >
      View all <ArrowRight aria-hidden className="h-4 w-4" />
    </Link>
  );
}

function ListSkeleton() {
  return (
    <div className="grid gap-3 p-5">
      {Array.from({ length: 4 }, (_, index) => (
        <Skeleton key={index} className="h-10 w-full" />
      ))}
    </div>
  );
}
