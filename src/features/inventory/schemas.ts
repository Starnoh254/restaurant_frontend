import { z } from "zod";
import type { Item } from "@/features/catalogue";
import { decimalString, toNumberOrNull } from "@/lib/forms/decimal";
import {
  ADJUSTMENT_REASONS,
  WASTE_REASONS,
  type AdjustmentRequest,
  type QuantityLine,
  type TransferRequest,
  type WasteRequest,
} from "./types";

/**
 * Transfers, waste and adjustments share one form (StockOperationForm) whose header fields
 * differ by kind. Each kind has its own schema; the lines part is shared.
 */
export type StockOperationKind = "transfer" | "waste" | "adjustment";

const MAX_LINES = 100; // InventoryRequests.java @Size(max = 100)

/** A line as the form holds it: the full Item (for name and units), quantity as typed text. */
const lineSchema = (sign: "positive" | "non-zero") =>
  z.object({
    // Explicit `: boolean`: otherwise TypeScript infers a type predicate and narrows the output type.
    item: z.custom<Item | null>().refine((item): boolean => item !== null, "Choose an item"),
    quantity: decimalString({ integer: 12, fraction: 6, sign }),
    unit: z.string().min(1, "Choose a unit"),
  });

const linesSchema = (sign: "positive" | "non-zero") =>
  z
    .array(lineSchema(sign))
    .min(1, "Add at least one item")
    .max(MAX_LINES, `At most ${MAX_LINES} lines`);

const note = z.string().trim().max(500, "At most 500 characters");

export const transferSchema = z
  .object({
    fromLocation: z.string().min(1, "Choose where stock leaves"),
    toLocation: z.string().min(1, "Choose where stock arrives"),
    note,
    lines: linesSchema("positive"),
  })
  .refine((values) => values.fromLocation !== values.toLocation, {
    path: ["toLocation"],
    message: "Must be different from the source location",
  });

export const wasteSchema = z
  .object({
    location: z.string().min(1, "Choose a location"),
    reason: z.enum(WASTE_REASONS, { message: "Choose a reason" }),
    note,
    lines: linesSchema("positive"),
  })
  .refine((values) => values.reason !== "OTHER" || values.note.length > 0, {
    path: ["note"],
    message: "Explain what happened when the reason is Other",
  });

export const adjustmentSchema = z.object({
  location: z.string().min(1, "Choose a location"),
  reason: z.enum(ADJUSTMENT_REASONS, { message: "Choose a reason" }),
  note: note.min(1, "A note is required for adjustments"),
  lines: linesSchema("non-zero"),
});

export type TransferValues = z.infer<typeof transferSchema>;
export type WasteValues = z.infer<typeof wasteSchema>;
export type AdjustmentValues = z.infer<typeof adjustmentSchema>;
export type LineValues = TransferValues["lines"][number];

export const emptyLine = (): LineValues => ({ item: null, quantity: "", unit: "" });

function toLines(lines: LineValues[]): QuantityLine[] {
  return lines.map((line) => ({
    itemId: line.item!.id,
    quantity: Number(line.quantity),
    unit: line.unit,
  }));
}

const optionalNote = (text: string) => text.trim() || null;

export const toTransferRequest = (v: TransferValues): TransferRequest => ({
  fromLocation: v.fromLocation,
  toLocation: v.toLocation,
  note: optionalNote(v.note),
  lines: toLines(v.lines),
});

export const toWasteRequest = (v: WasteValues): WasteRequest => ({
  location: v.location,
  reason: v.reason,
  note: optionalNote(v.note),
  lines: toLines(v.lines),
});

export const toAdjustmentRequest = (v: AdjustmentValues): AdjustmentRequest => ({
  location: v.location,
  reason: v.reason,
  note: v.note.trim(),
  lines: toLines(v.lines),
});

/** Reorder level dialog. InventoryRequests.ItemLocation: >= 0, @Digits(14, 4), optional. */
export const itemLocationSchema = z.object({
  location: z.string().min(1, "Choose a location"),
  reorderLevel: decimalString({ integer: 14, fraction: 4, sign: "non-negative", required: false }),
});
export type ItemLocationValues = z.infer<typeof itemLocationSchema>;
export const toReorderLevel = (v: ItemLocationValues) => toNumberOrNull(v.reorderLevel);

export const reversalSchema = z.object({
  note: z
    .string()
    .trim()
    .min(1, "Explain why the operation is reversed")
    .max(500, "At most 500 characters"),
});
export type ReversalValues = z.infer<typeof reversalSchema>;
