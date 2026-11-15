import { z } from "zod";
import { decimalString } from "@/lib/forms/decimal";
import { ITEM_TYPE_INFO } from "./rules";
import { ITEM_TYPES, type ItemRequest } from "./types";

/** Item form. Limits copy ItemRequest.java; cross-field rules copy Item.java. */
export const itemFormSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(120, "At most 120 characters"),
    code: z
      .string()
      .trim()
      .max(32, "At most 32 characters")
      .regex(/^[A-Za-z0-9._-]*$/, "Only letters, digits, '.', '_' and '-'"),
    itemType: z.enum(ITEM_TYPES, { message: "Choose a type" }),
    // Optional because RHF reports a *disabled* checkbox as undefined (non-stockable types disable it).
    stockTracked: z.boolean().optional(),
    baseUnit: z.string(),
  })
  .superRefine((values, ctx) => {
    if (values.stockTracked && !ITEM_TYPE_INFO[values.itemType].stockable) {
      ctx.addIssue({
        code: "custom",
        path: ["stockTracked"],
        message: "This item type can't be stock-tracked",
      });
    }
    if (values.stockTracked && !values.baseUnit) {
      ctx.addIssue({
        code: "custom",
        path: ["baseUnit"],
        message: "A stock-tracked item needs a base unit",
      });
    }
  });
export type ItemFormValues = z.infer<typeof itemFormSchema>;

/** Form values -> API body. Empty optional strings become null, as the backend expects. */
export function toItemRequest(values: ItemFormValues): ItemRequest {
  return {
    name: values.name.trim(),
    code: values.code.trim() || null,
    itemType: values.itemType,
    stockTracked: values.stockTracked ?? false,
    baseUnit: values.baseUnit || null,
  };
}

/** ConversionRequest.java: factor > 0, @Digits(12, 6). */
export const conversionFormSchema = z.object({
  unit: z.string().min(1, "Choose a unit"),
  factorToBase: decimalString({ integer: 12, fraction: 6, sign: "positive" }),
});
export type ConversionFormValues = z.infer<typeof conversionFormSchema>;

/** UnitRequest.java. */
export const unitFormSchema = z.object({
  code: z
    .string()
    .trim()
    .regex(/^[A-Za-z][A-Za-z0-9_]{0,15}$/, "Start with a letter; up to 16 letters, digits or '_'"),
  name: z.string().trim().min(1, "Name is required").max(64, "At most 64 characters"),
});
export type UnitFormValues = z.infer<typeof unitFormSchema>;
