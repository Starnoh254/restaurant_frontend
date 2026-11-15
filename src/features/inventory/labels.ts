import type { BadgeTone } from "@/components/ui";
import { humanizeEnum } from "@/lib/utils/format";
import type { AdjustmentReason, OperationType, WasteReason } from "./types";

export const OPERATION_TYPE_INFO: Record<OperationType, { label: string; tone: BadgeTone }> = {
  TRANSFER: { label: "Transfer", tone: "info" },
  ADJUSTMENT: { label: "Adjustment", tone: "warning" },
  WASTE: { label: "Waste", tone: "danger" },
  REVERSAL: { label: "Reversal", tone: "neutral" },
};

export const WASTE_REASON_LABELS: Record<WasteReason, string> = {
  SPOILED: "Spoiled",
  EXPIRED: "Expired",
  PREPARATION: "Preparation loss",
  DAMAGED: "Damaged",
  OTHER: "Other (explain in note)",
};

export const ADJUSTMENT_REASON_LABELS: Record<AdjustmentReason, string> = {
  OPENING_BALANCE: "Opening balance",
  FOUND: "Found stock",
  DATA_CORRECTION: "Data correction",
  OTHER: "Other",
};

/** Label for any reason code, including ones added by future backend versions. */
export function reasonLabel(reason: string | null | undefined): string {
  if (!reason) return "—";
  return (
    (WASTE_REASON_LABELS as Record<string, string>)[reason] ??
    (ADJUSTMENT_REASON_LABELS as Record<string, string>)[reason] ??
    humanizeEnum(reason)
  );
}

export function operationTypeInfo(type: string): { label: string; tone: BadgeTone } {
  return (
    (OPERATION_TYPE_INFO as Record<string, { label: string; tone: BadgeTone }>)[type] ?? {
      label: humanizeEnum(type),
      tone: "neutral",
    }
  );
}
