"use client";

import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { DataTable, type Column } from "@/components/data";
import { Alert, Button, Card, CardBody, PageHeader } from "@/components/ui";
import { Can, RequirePermission } from "@/features/auth";
import { formatQuantity } from "@/lib/utils/format";
import { useLocationName } from "../components/location-select";
import { useLedgerCheck } from "../hooks";
import type { Discrepancy } from "../types";
import { ledgerCheckHelp } from "../help";

/** Admin tool: verifies every balance equals the sum of its movements. */
export function LedgerCheckScreen() {
  const [started, setStarted] = useState(false);
  const check = useLedgerCheck(started);
  const locationName = useLocationName();

  const columns: Column<Discrepancy>[] = [
    {
      key: "item",
      header: "Item id",
      cell: (row) => <span className="font-mono text-xs">{row.itemId}</span>,
    },
    { key: "location", header: "Location", cell: (row) => locationName(row.location) },
    {
      key: "balance",
      header: "Balance",
      className: "text-right",
      cell: (row) => formatQuantity(row.balance),
    },
    {
      key: "ledger",
      header: "Ledger total",
      className: "text-right",
      cell: (row) => formatQuantity(row.ledgerTotal),
    },
  ];

  return (
    <>
      <PageHeader
        help={ledgerCheckHelp}
        title="Ledger consistency check"
        description="Confirms every stored balance equals the sum of its movements. A healthy system has no discrepancies."
        actions={
          <Can permission="inventory:ledger-check">
            <Button
              icon={<ShieldCheck aria-hidden className="h-4 w-4" />}
              loading={check.isFetching}
              onClick={() => (started ? check.refetch() : setStarted(true))}
            >
              {started ? "Run again" : "Run check"}
            </Button>
          </Can>
        }
      />
      <RequirePermission permission="inventory:ledger-check">
        <Card>
          {!started ? (
            <CardBody className="text-fg-muted text-sm">
              Run the check to compare balances with the ledger.
            </CardBody>
          ) : check.data && check.data.length === 0 ? (
            <CardBody>
              <Alert tone="success" title="All balances match the ledger" />
            </CardBody>
          ) : (
            <>
              {check.data && (
                <CardBody>
                  <Alert tone="danger" title={`${check.data.length} discrepancies found`}>
                    Investigate before posting further corrections. The ledger is the source of
                    truth.
                  </Alert>
                </CardBody>
              )}
              <DataTable
                caption="Discrepancies"
                columns={columns}
                rows={check.data}
                rowKey={(row) => `${row.itemId}-${row.location}`}
                isLoading={check.isPending}
                error={check.error}
                onRetry={() => check.refetch()}
                empty={null}
              />
            </>
          )}
        </Card>
      </RequirePermission>
    </>
  );
}
