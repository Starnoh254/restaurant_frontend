"use client";

import { History } from "lucide-react";
import Link from "next/link";
import { DataTable, type Column } from "@/components/data";
import {
  Button,
  Card,
  CellSubtext,
  EmptyState,
  FormField,
  Input,
  PageHeader,
  Select,
} from "@/components/ui";
import { readPage, useUrlState } from "@/hooks/use-url-state";
import { formatDateTime, formatQuantity } from "@/lib/utils/format";
import { LocationSelect, useLocationName } from "../components/location-select";
import { OperationTypeBadge, QuantityDelta } from "../components/operation-type-badge";
import { useMovements } from "../hooks";
import { OPERATION_TYPE_INFO, reasonLabel } from "../labels";
import { OPERATION_TYPES, type Movement, type OperationType } from "../types";
import { movementsHelp } from "../help";

const TYPE_OPTIONS = OPERATION_TYPES.map((type) => ({
  value: type,
  label: OPERATION_TYPE_INFO[type].label,
}));

/**
 * <input type="date"> gives "2026-11-15" in the user's local calendar. The API wants instants,
 * so "from" is local midnight and "to" is the *next* local midnight (covering the whole day).
 */
function startOfLocalDay(date: string): string | undefined {
  return date ? new Date(`${date}T00:00:00`).toISOString() : undefined;
}
function endOfLocalDay(date: string): string | undefined {
  if (!date) return undefined;
  const next = new Date(`${date}T00:00:00`);
  next.setDate(next.getDate() + 1);
  return next.toISOString();
}

export function MovementsScreen() {
  const [params, setParams] = useUrlState();
  const location = params.get("location") ?? "";
  const type = params.get("type") ?? "";
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const page = readPage(params);
  const locationName = useLocationName();

  const movements = useMovements({
    location: location || undefined,
    type: (type || undefined) as OperationType | undefined,
    from: startOfLocalDay(from),
    to: endOfLocalDay(to),
    page,
    size: 50,
  });

  const columns: Column<Movement>[] = [
    {
      key: "when",
      header: "When",
      cell: (row) => <span className="whitespace-nowrap">{formatDateTime(row.occurredAt)}</span>,
    },
    {
      key: "item",
      header: "Item",
      cell: (row) => (
        <Link
          href={`/catalogue/items/${row.itemId}`}
          className="hover:text-primary font-medium hover:underline"
        >
          {row.itemName}
        </Link>
      ),
    },
    { key: "location", header: "Location", cell: (row) => locationName(row.location) },
    {
      key: "operation",
      header: "Operation",
      cell: (row) => (
        <div>
          <Link href={`/inventory/operations/${row.operationId}`} className="hover:underline">
            <OperationTypeBadge type={row.operationType} />
          </Link>
          {row.reason && <CellSubtext>{reasonLabel(row.reason)}</CellSubtext>}
        </div>
      ),
    },
    {
      key: "delta",
      header: "Change",
      className: "text-right",
      cell: (row) => <QuantityDelta value={row.quantityDelta} unit={row.unit} />,
    },
    {
      key: "after",
      header: "Balance after",
      className: "text-right",
      cell: (row) => (
        <span className="text-fg-muted tabular-nums">
          {formatQuantity(row.balanceAfter, row.unit)}
        </span>
      ),
    },
    { key: "actor", header: "By", cell: (row) => row.actor ?? "—" },
  ];

  const hasFilters = Boolean(location || type || from || to);

  return (
    <>
      <PageHeader
        help={movementsHelp}
        title="Movements"
        description="The stock ledger: every change to every balance, newest first. Entries are never edited."
      />
      <Card>
        <div className="border-border grid gap-3 border-b p-4 sm:grid-cols-2 lg:grid-cols-[repeat(4,minmax(0,12rem))_auto] lg:items-end">
          <FormField label="Location">
            <LocationSelect
              placeholder="All locations"
              value={location}
              onChange={(e) => setParams({ location: e.target.value, page: null })}
            />
          </FormField>
          <FormField label="Type">
            <Select
              options={TYPE_OPTIONS}
              placeholder="All types"
              value={type}
              onChange={(e) => setParams({ type: e.target.value, page: null })}
            />
          </FormField>
          <FormField label="From">
            <Input
              type="date"
              value={from}
              max={to || undefined}
              onChange={(e) => setParams({ from: e.target.value, page: null })}
            />
          </FormField>
          <FormField label="To">
            <Input
              type="date"
              value={to}
              min={from || undefined}
              onChange={(e) => setParams({ to: e.target.value, page: null })}
            />
          </FormField>
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setParams({ location: null, type: null, from: null, to: null, page: null })
              }
            >
              Clear filters
            </Button>
          )}
        </div>
        <DataTable
          caption="Stock movements"
          columns={columns}
          rows={movements.data?.content}
          rowKey={(row) => row.id}
          isLoading={movements.isPending}
          error={movements.error}
          onRetry={() => movements.refetch()}
          page={movements.data?.page}
          onPageChange={(next) => setParams({ page: next || null })}
          empty={
            <EmptyState
              icon={History}
              title={hasFilters ? "No movements match these filters" : "No stock has moved yet"}
              description={
                hasFilters
                  ? "Try a wider date range or clear the filters."
                  : "Transfers, waste and adjustments will appear here."
              }
            />
          }
        />
      </Card>
    </>
  );
}
