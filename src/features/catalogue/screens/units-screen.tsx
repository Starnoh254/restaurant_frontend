"use client";

import { Plus, Ruler } from "lucide-react";
import { useState } from "react";
import { DataTable, type Column } from "@/components/data";
import { Badge, Button, Card, EmptyState, PageHeader } from "@/components/ui";
import { Can } from "@/features/auth";
import { formatQuantity } from "@/lib/utils/format";
import { CreateUnitDialog } from "../components/create-unit-dialog";
import { useUnits } from "../hooks";
import { DIMENSION_LABELS } from "../rules";
import type { Unit } from "../types";
import { unitsHelp } from "../help";

const BASE_UNIT_OF: Record<string, string> = { MASS: "g", VOLUME: "ml", COUNT: "pcs" };

const columns: Column<Unit>[] = [
  {
    key: "code",
    header: "Code",
    cell: (unit) => <span className="font-mono font-medium">{unit.code}</span>,
  },
  { key: "name", header: "Name", cell: (unit) => unit.name },
  { key: "dimension", header: "Measures", cell: (unit) => DIMENSION_LABELS[unit.dimension] },
  {
    key: "factor",
    header: "Converts to",
    cell: (unit) =>
      unit.toBaseFactor === null ? (
        <span className="text-fg-muted">Set per item</span>
      ) : (
        formatQuantity(unit.toBaseFactor, BASE_UNIT_OF[unit.dimension])
      ),
  },
  {
    key: "origin",
    header: "Origin",
    cell: (unit) => (
      <Badge tone={unit.systemDefined ? "neutral" : "primary"}>
        {unit.systemDefined ? "System" : "Custom"}
      </Badge>
    ),
  },
];

export function UnitsScreen() {
  const units = useUnits();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader
        help={unitsHelp}
        title="Units of measure"
        description="Physical units convert automatically within their dimension. Package units are sized per item."
        actions={
          <Can permission="catalogue:edit">
            <Button
              icon={<Plus aria-hidden className="h-4 w-4" />}
              onClick={() => setCreating(true)}
            >
              New package unit
            </Button>
          </Can>
        }
      />
      <Card>
        <DataTable
          caption="Units of measure"
          columns={columns}
          rows={units.data}
          rowKey={(unit) => unit.code}
          isLoading={units.isPending}
          error={units.error}
          onRetry={() => units.refetch()}
          empty={<EmptyState icon={Ruler} title="No units" />}
        />
      </Card>
      <CreateUnitDialog open={creating} onClose={() => setCreating(false)} />
    </>
  );
}
