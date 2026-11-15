"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MapPinPlus, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { DataTable, MutationError, QueryError, type Column } from "@/components/data";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  ConfirmDialog,
  Dialog,
  EmptyState,
  FormField,
  Input,
  LoadingBlock,
  useToast,
} from "@/components/ui";
import { usePermission } from "@/features/auth";
import { useItem } from "@/features/catalogue";
import { applyApiErrorToForm } from "@/lib/forms/apply-server-errors";
import { formatQuantity } from "@/lib/utils/format";
import { useConfigureItemLocation, useItemBalances, useRemoveItemLocation } from "../hooks";
import { itemLocationSchema, toReorderLevel, type ItemLocationValues } from "../schemas";
import type { Balance } from "../types";
import { LocationSelect, useLocationName } from "./location-select";

/**
 * "Where is this item stocked and how much is there?" Shown on the item detail page.
 * Managers can add the item to a location, set its reorder level, or remove a mistaken location.
 */
export function ItemStockCard({ itemId }: { itemId: string }) {
  const item = useItem(itemId);
  const balances = useItemBalances(itemId);
  const canConfigure = usePermission("inventory:configure");
  const locationName = useLocationName();
  const removeLocation = useRemoveItemLocation(itemId);
  const toast = useToast();
  const [editing, setEditing] = useState<
    { location: string; reorderLevel: number | null } | "new" | null
  >(null);
  const [removing, setRemoving] = useState<string | null>(null);

  if (item.data && !item.data.stockTracked) return null;
  if (balances.isPending || item.isPending) return <LoadingBlock />;
  if (balances.error)
    return <QueryError error={balances.error} onRetry={() => balances.refetch()} />;

  const data = balances.data;
  const columns: Column<Balance>[] = [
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
      cell: (row) => formatQuantity(row.reorderLevel, row.unit),
    },
    {
      key: "status",
      header: "Status",
      cell: (row) =>
        row.lowStock ? <Badge tone="danger">Low</Badge> : <Badge tone="success">OK</Badge>,
    },
  ];
  if (canConfigure) {
    columns.push({
      key: "actions",
      header: <span className="sr-only">Actions</span>,
      className: "text-right",
      cell: (row) => (
        <div className="flex justify-end gap-1">
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Edit reorder level at ${locationName(row.location)}`}
            onClick={() => setEditing({ location: row.location, reorderLevel: row.reorderLevel })}
          >
            <Pencil aria-hidden className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label={`Remove from ${locationName(row.location)}`}
            onClick={() => setRemoving(row.location)}
          >
            <Trash2 aria-hidden className="text-danger h-4 w-4" />
          </Button>
        </div>
      ),
    });
  }

  return (
    <Card>
      <CardHeader
        title="Stock"
        description={
          data.locations.length > 0
            ? `Total on hand: ${formatQuantity(data.total, data.unit)}`
            : undefined
        }
        actions={
          canConfigure && (
            <Button
              variant="secondary"
              size="sm"
              icon={<MapPinPlus aria-hidden className="h-4 w-4" />}
              onClick={() => setEditing("new")}
            >
              Add location
            </Button>
          )
        }
      />
      <DataTable
        caption="Stock by location"
        columns={columns}
        rows={data.locations}
        rowKey={(row) => row.location}
        empty={
          <EmptyState
            title="Not stocked anywhere yet"
            description="Add a location to start recording stock for this item."
          />
        }
      />

      {editing !== null && (
        <ItemLocationDialog
          itemId={itemId}
          unit={item.data?.baseUnit ?? ""}
          initial={editing === "new" ? null : editing}
          onClose={() => setEditing(null)}
        />
      )}
      <ConfirmDialog
        open={removing !== null}
        onClose={() => setRemoving(null)}
        destructive
        loading={removeLocation.isPending}
        title={`Remove from ${removing ? locationName(removing) : ""}?`}
        description="Only possible while no stock has ever moved there. Otherwise the configuration is kept to preserve history."
        confirmLabel="Remove"
        onConfirm={() =>
          removing &&
          removeLocation.mutate(removing, {
            onSuccess: () => {
              toast.success("Location removed");
              setRemoving(null);
            },
            onError: (error) => {
              toast.error("Couldn't remove location", error.message);
              setRemoving(null);
            },
          })
        }
      />
    </Card>
  );
}

function ItemLocationDialog({
  itemId,
  unit,
  initial,
  onClose,
}: {
  itemId: string;
  unit: string;
  initial: { location: string; reorderLevel: number | null } | null;
  onClose: () => void;
}) {
  const toast = useToast();
  const locationName = useLocationName();
  const configure = useConfigureItemLocation(itemId);
  const form = useForm<ItemLocationValues>({
    resolver: zodResolver(itemLocationSchema),
    defaultValues: {
      location: initial?.location ?? "",
      reorderLevel: initial?.reorderLevel?.toString() ?? "",
    },
  });
  const { errors } = form.formState;

  const onSubmit = form.handleSubmit((values) =>
    configure.mutate(
      { location: values.location, reorderLevel: toReorderLevel(values) },
      {
        onSuccess: () => {
          toast.success(initial ? "Reorder level updated" : "Location added");
          onClose();
        },
        onError: (error) =>
          applyApiErrorToForm(error, form.setError, { ITEM_NOT_STOCK_TRACKED: "location" }),
      },
    ),
  );

  return (
    <Dialog
      open
      onClose={onClose}
      title={initial ? "Edit reorder level" : "Add to location"}
      description="You'll see a low-stock warning when the quantity falls to or below the reorder level."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="item-location-form" loading={configure.isPending}>
            Save
          </Button>
        </>
      }
    >
      <form id="item-location-form" onSubmit={onSubmit} noValidate className="grid gap-4">
        {configure.error && !errors.location && !errors.reorderLevel ? (
          <MutationError error={configure.error} />
        ) : null}
        {initial ? (
          // Editing: the location is fixed. It stays in the form values via defaultValues.
          // (A *disabled* input would be submitted as undefined by react-hook-form.)
          <p className="text-sm">
            Location: <strong>{locationName(initial.location)}</strong>
          </p>
        ) : (
          <FormField label="Location" error={errors.location?.message} required>
            <LocationSelect {...form.register("location")} />
          </FormField>
        )}
        <FormField
          label={`Reorder level${unit ? ` (${unit})` : ""}`}
          error={errors.reorderLevel?.message}
          hint="Leave empty for no alert."
        >
          <Input inputMode="decimal" autoComplete="off" {...form.register("reorderLevel")} />
        </FormField>
      </form>
    </Dialog>
  );
}
