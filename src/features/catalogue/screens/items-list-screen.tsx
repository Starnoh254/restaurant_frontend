"use client";

import { Package, Plus } from "lucide-react";
import Link from "next/link";
import { DataTable, SearchInput, type Column } from "@/components/data";
import {
  Button,
  ButtonLink,
  Card,
  CellSubtext,
  EmptyState,
  PageHeader,
  Select,
  StatusBadge,
} from "@/components/ui";
import { Can } from "@/features/auth";
import { readPage, useUrlState } from "@/hooks/use-url-state";
import { useItems } from "../hooks";
import { ItemTypeBadge } from "../components/item-type-badge";
import { ITEM_TYPE_INFO } from "../rules";
import { ITEM_TYPES, type Item, type ItemType } from "../types";
import { itemsHelp } from "../help";

const TYPE_FILTER = ITEM_TYPES.map((type) => ({ value: type, label: ITEM_TYPE_INFO[type].label }));
const STATUS_FILTER = [
  { value: "true", label: "Active" },
  { value: "false", label: "Inactive" },
];

const columns: Column<Item>[] = [
  {
    key: "name",
    header: "Item",
    cell: (item) => (
      <div>
        <Link
          href={`/catalogue/items/${item.id}`}
          className="text-fg hover:text-primary font-medium hover:underline"
        >
          {item.name}
        </Link>
        {item.code && <CellSubtext>{item.code}</CellSubtext>}
      </div>
    ),
  },
  { key: "type", header: "Type", cell: (item) => <ItemTypeBadge type={item.itemType} /> },
  { key: "unit", header: "Base unit", cell: (item) => item.baseUnit ?? "—" },
  {
    key: "tracked",
    header: "Stock",
    cell: (item) => (item.stockTracked ? "Tracked" : "Not tracked"),
  },
  { key: "status", header: "Status", cell: (item) => <StatusBadge active={item.active} /> },
];

export function ItemsListScreen() {
  const [params, setParams] = useUrlState();
  const q = params.get("q") ?? "";
  const type = (params.get("type") as ItemType | null) ?? undefined;
  const active = params.get("active");
  const page = readPage(params);

  const items = useItems({
    q: q || undefined,
    type,
    active: active === null ? undefined : active === "true",
    page,
    size: 20,
    sort: "name,asc",
  });

  const hasFilters = Boolean(q || type || active);

  return (
    <>
      <PageHeader
        help={itemsHelp}
        title="Items"
        description="Everything the restaurant buys, makes or sells."
        actions={
          <Can permission="catalogue:edit">
            <ButtonLink href="/catalogue/items/new" icon={<Plus aria-hidden className="h-4 w-4" />}>
              New item
            </ButtonLink>
          </Can>
        }
      />
      <Card>
        <div className="border-border flex flex-wrap items-center gap-3 border-b p-4">
          <SearchInput
            value={q}
            onSearch={(value) => setParams({ q: value, page: null })}
            placeholder="Search name or code…"
          />
          <div className="w-full sm:w-48">
            <Select
              aria-label="Filter by type"
              options={TYPE_FILTER}
              placeholder="All types"
              value={type ?? ""}
              onChange={(event) => setParams({ type: event.target.value, page: null })}
            />
          </div>
          <div className="w-full sm:w-40">
            <Select
              aria-label="Filter by status"
              options={STATUS_FILTER}
              placeholder="Any status"
              value={active ?? ""}
              onChange={(event) => setParams({ active: event.target.value, page: null })}
            />
          </div>
          {hasFilters && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setParams({ q: null, type: null, active: null, page: null })}
            >
              Clear filters
            </Button>
          )}
        </div>
        <DataTable
          caption="Items"
          columns={columns}
          rows={items.data?.content}
          rowKey={(item) => item.id}
          isLoading={items.isPending}
          error={items.error}
          onRetry={() => items.refetch()}
          page={items.data?.page}
          onPageChange={(next) => setParams({ page: next || null })}
          empty={
            <EmptyState
              icon={Package}
              title={hasFilters ? "No items match these filters" : "No items yet"}
              description={
                hasFilters
                  ? "Try a different search or clear the filters."
                  : "Create your first item to start tracking stock."
              }
            />
          }
        />
      </Card>
    </>
  );
}
