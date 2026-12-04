"use client";

import { Pencil, Power } from "lucide-react";
import { useState, type ReactNode } from "react";
import { QueryError } from "@/components/data";
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  LoadingBlock,
  PageHeader,
  StatusBadge,
  useToast,
} from "@/components/ui";
import { usePermission } from "@/features/auth";
import { ConversionsCard } from "../components/conversions-card";
import { ItemForm } from "../components/item-form";
import { ItemTypeBadge } from "../components/item-type-badge";
import { useItem, useSetItemActive, useUpdateItem } from "../hooks";
import { ITEM_TYPE_INFO } from "../rules";
import { itemDetailHelp } from "../help";

export interface ItemDetailScreenProps {
  id: string;
  /**
   * Extra sections rendered below the catalogue cards. The page passes the inventory "stock"
   * card here, so the catalogue feature never imports inventory (dependencies point one way).
   */
  children?: ReactNode;
}

export function ItemDetailScreen({ id, children }: ItemDetailScreenProps) {
  const item = useItem(id);
  const canEdit = usePermission("catalogue:edit");
  const updateItem = useUpdateItem(id);
  const setActive = useSetItemActive(id);
  const toast = useToast();
  const [editing, setEditing] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState(false);

  if (item.isPending) return <LoadingBlock />;
  if (item.error)
    return (
      <QueryError error={item.error} onRetry={() => item.refetch()} title="Couldn't load item" />
    );

  const data = item.data;
  const toggleStatus = () =>
    setActive.mutate(!data.active, {
      onSuccess: (updated) => {
        toast.success(updated.active ? "Item activated" : "Item deactivated");
        setConfirmStatus(false);
      },
      onError: (error) => toast.error("Couldn't change status", error.message),
    });

  return (
    <>
      <PageHeader
        help={itemDetailHelp}
        back={{ href: "/catalogue/items", label: "Items" }}
        title={
          <span className="flex flex-wrap items-center gap-3">
            {data.name} <StatusBadge active={data.active} />
          </span>
        }
        description={data.code ?? undefined}
        actions={
          canEdit &&
          !editing && (
            <>
              <Button
                variant="secondary"
                icon={<Power aria-hidden className="h-4 w-4" />}
                onClick={() => setConfirmStatus(true)}
              >
                {data.active ? "Deactivate" : "Activate"}
              </Button>
              <Button
                icon={<Pencil aria-hidden className="h-4 w-4" />}
                onClick={() => setEditing(true)}
              >
                Edit
              </Button>
            </>
          )
        }
      />

      <div className="grid gap-6">
        {editing ? (
          <ItemForm
            item={data}
            submitLabel="Save changes"
            onCancel={() => setEditing(false)}
            onSubmit={async (request) => {
              await updateItem.mutateAsync(request);
              toast.success("Item saved");
              setEditing(false);
            }}
          />
        ) : (
          <Card>
            <CardHeader title="Details" />
            <CardBody>
              <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
                <Detail label="Type">
                  <ItemTypeBadge type={data.itemType} />
                </Detail>
                <Detail label="Base unit">{data.baseUnit ?? "—"}</Detail>
                <Detail label="Stock tracking">
                  <Badge tone={data.stockTracked ? "success" : "neutral"}>
                    {data.stockTracked ? "Tracked" : "Not tracked"}
                  </Badge>
                </Detail>
                <Detail label="About this type">
                  <span className="text-fg-muted text-sm">
                    {ITEM_TYPE_INFO[data.itemType].description}
                  </span>
                </Detail>
              </dl>
            </CardBody>
          </Card>
        )}

        {data.stockTracked && <ConversionsCard item={data} />}
        {children}
      </div>

      <ConfirmDialog
        open={confirmStatus}
        onClose={() => setConfirmStatus(false)}
        onConfirm={toggleStatus}
        loading={setActive.isPending}
        destructive={data.active}
        title={data.active ? `Deactivate ${data.name}?` : `Activate ${data.name}?`}
        description={
          data.active
            ? "It will disappear from pickers and can't be transferred. Existing stock and history stay, and adjustments can still clear leftovers."
            : "It will be available again for stock operations."
        }
        confirmLabel={data.active ? "Deactivate" : "Activate"}
      />
    </>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1">
      <dt className="text-fg-muted text-xs font-medium tracking-wide uppercase">{label}</dt>
      <dd className="text-fg text-sm">{children}</dd>
    </div>
  );
}
