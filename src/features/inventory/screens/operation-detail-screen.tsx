"use client";

import { Undo2 } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { DataTable, QueryError, type Column } from "@/components/data";
import {
  Alert,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  LoadingBlock,
  PageHeader,
} from "@/components/ui";
import { usePermission } from "@/features/auth";
import { formatDateTime, formatQuantity } from "@/lib/utils/format";
import { useLocationName } from "../components/location-select";
import { OperationTypeBadge, QuantityDelta } from "../components/operation-type-badge";
import { ReverseOperationDialog } from "../components/reverse-operation-dialog";
import { useOperation } from "../hooks";
import { operationTypeInfo, reasonLabel } from "../labels";
import type { OperationMovement } from "../types";
import { operationHelp } from "../help";

export function OperationDetailScreen({ id }: { id: string }) {
  const operation = useOperation(id);
  const canReverse = usePermission("inventory:reverse");
  const locationName = useLocationName();
  const [reversing, setReversing] = useState(false);

  if (operation.isPending) return <LoadingBlock />;
  if (operation.error)
    return (
      <QueryError
        error={operation.error}
        onRetry={() => operation.refetch()}
        title="Couldn't load operation"
      />
    );

  const op = operation.data;
  const columns: Column<OperationMovement>[] = [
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
        <span className="tabular-nums">{formatQuantity(row.balanceAfter, row.unit)}</span>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        help={operationHelp}
        back={{ href: "/inventory/movements", label: "Movements" }}
        title={`${operationTypeInfo(op.type).label} · ${formatDateTime(op.occurredAt)}`}
        actions={
          canReverse &&
          op.type !== "REVERSAL" && (
            <Button
              variant="secondary"
              icon={<Undo2 aria-hidden className="h-4 w-4" />}
              onClick={() => setReversing(true)}
            >
              Reverse
            </Button>
          )
        }
      />
      <div className="grid gap-6">
        {op.reversesOperationId && (
          <Alert tone="info" title="This operation is a reversal">
            It undoes{" "}
            <Link
              href={`/inventory/operations/${op.reversesOperationId}`}
              className="font-medium underline"
            >
              the original operation
            </Link>
            .
          </Alert>
        )}
        <Card>
          <CardHeader title="Summary" />
          <CardBody>
            <dl className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
              <Detail label="Type">
                <OperationTypeBadge type={op.type} />
              </Detail>
              <Detail label="Reason">{reasonLabel(op.reason)}</Detail>
              <Detail label="Recorded">{formatDateTime(op.occurredAt)}</Detail>
              <Detail label="Reference">
                <span className="font-mono text-xs break-all">{op.id}</span>
              </Detail>
              {op.note && (
                <div className="sm:col-span-2 lg:col-span-4">
                  <Detail label="Note">{op.note}</Detail>
                </div>
              )}
            </dl>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Movements" description="Quantities are in each item's base unit." />
          <DataTable
            caption="Movements in this operation"
            columns={columns}
            rows={op.movements}
            rowKey={(row) => `${row.itemId}-${row.location}`}
            empty={<EmptyState title="No movements" />}
          />
        </Card>
      </div>
      <ReverseOperationDialog
        operationId={op.id}
        open={reversing}
        onClose={() => setReversing(false)}
      />
    </>
  );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1">
      <dt className="text-fg-muted text-xs font-medium tracking-wide uppercase">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}
