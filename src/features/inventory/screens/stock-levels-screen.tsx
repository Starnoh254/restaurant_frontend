"use client";

import { AlertTriangle, Warehouse } from "lucide-react";
import Link from "next/link";
import { DataTable, type Column } from "@/components/data";
import {
  Badge,
  Button,
  Card,
  CellSubtext,
  Checkbox,
  EmptyState,
  PageHeader,
} from "@/components/ui";
import { readPage, useUrlState } from "@/hooks/use-url-state";
import { formatDateTime, formatQuantity } from "@/lib/utils/format";
import { LocationSelect, useLocationName } from "../components/location-select";
import { useBalances } from "../hooks";
import type { Balance } from "../types";
import { stockLevelsHelp } from "../help";

export function StockLevelsScreen() {
  const [params, setParams] = useUrlState();
  const location = params.get("location") ?? "";
  const lowStockOnly = params.get("low") === "true";
  const page = readPage(params);
  const locationName = useLocationName();

  const balances = useBalances({ location: location || undefined, lowStockOnly, page, size: 50 });

  const columns: Column<Balance>[] = [
    {
      key: "item",
      header: "Item",
      cell: (row) => (
        <div>
          <Link
            href={`/catalogue/items/${row.itemId}`}
            className="hover:text-primary font-medium hover:underline"
          >
            {row.itemName}
          </Link>
          <CellSubtext>
            {row.itemCode ?? ""}
            {!row.itemActive && " · inactive"}
          </CellSubtext>
        </div>
      ),
    },
    { key: "location", header: "Location", cell: (row) => locationName(row.location) },
    {
      key: "quantity",
      header: "On hand",
      className: "text-right",
      cell: (row) => (
        <span className="font-medium tabular-nums">{formatQuantity(row.quantity, row.unit)}</span>
      ),
    },
    {
      key: "reorder",
      header: "Reorder at",
      className: "text-right",
      cell: (row) => (
        <span className="text-fg-muted tabular-nums">
          {formatQuantity(row.reorderLevel, row.unit)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) =>
        row.lowStock ? (
          <Badge tone="danger">
            <AlertTriangle aria-hidden className="h-3 w-3" /> Low
          </Badge>
        ) : (
          <Badge tone="success">OK</Badge>
        ),
    },
    {
      key: "updated",
      header: "Last change",
      cell: (row) => <span className="text-fg-muted">{formatDateTime(row.updatedAt)}</span>,
    },
  ];

  return (
    <>
      <PageHeader
        help={stockLevelsHelp}
        title="Stock levels"
        description="Current quantity of every tracked item at each location, in its base unit."
      />
      <Card>
        <div className="border-border flex flex-wrap items-center gap-4 border-b p-4">
          <div className="w-full sm:w-56">
            <LocationSelect
              aria-label="Filter by location"
              placeholder="All locations"
              value={location}
              onChange={(event) => setParams({ location: event.target.value, page: null })}
            />
          </div>
          <Checkbox
            id="low-stock-only"
            label="Low stock only"
            checked={lowStockOnly}
            onChange={(event) =>
              setParams({ low: event.target.checked ? "true" : null, page: null })
            }
          />
          {(location || lowStockOnly) && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setParams({ location: null, low: null, page: null })}
            >
              Clear filters
            </Button>
          )}
        </div>
        <DataTable
          caption="Stock levels"
          columns={columns}
          rows={balances.data?.content}
          rowKey={(row) => `${row.itemId}-${row.location}`}
          isLoading={balances.isPending}
          error={balances.error}
          onRetry={() => balances.refetch()}
          page={balances.data?.page}
          onPageChange={(next) => setParams({ page: next || null })}
          empty={
            <EmptyState
              icon={Warehouse}
              title={lowStockOnly ? "Nothing is low on stock" : "No stock configured yet"}
              description={
                lowStockOnly
                  ? "Every item with a reorder level is above it."
                  : "Open an item and add it to a location to start tracking its stock."
              }
            />
          }
        />
      </Card>
    </>
  );
}
