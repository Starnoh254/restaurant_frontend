import { z } from "zod";

/**
 * Quantities are typed into text inputs (inputMode="decimal"), not <input type="number">:
 * number inputs silently accept "1e5", change value on mouse-wheel scroll, and behave
 * differently across browsers. We validate the text ourselves, matching the backend's
 * `@Digits(integer, fraction)` limits, and convert to a number only when submitting.
 */
export interface DecimalRules {
  /** Max digits before the decimal point (backend @Digits integer). */
  integer: number;
  /** Max digits after the decimal point (backend @Digits fraction). */
  fraction: number;
  sign: "positive" | "non-negative" | "non-zero";
  required?: boolean;
}

export function decimalString({ integer, fraction, sign, required = true }: DecimalRules) {
  const pattern = new RegExp(`^-?\\d{1,${integer}}(\\.\\d{1,${fraction}})?$`);
  return z
    .string()
    .trim()
    .superRefine((text, ctx) => {
      if (text === "") {
        if (required) ctx.addIssue({ code: "custom", message: "Required" });
        return;
      }
      if (!pattern.test(text)) {
        ctx.addIssue({
          code: "custom",
          message: `Enter a number with at most ${integer} digits and ${fraction} decimals`,
        });
        return;
      }
      const value = Number(text);
      if (sign === "positive" && value <= 0)
        ctx.addIssue({ code: "custom", message: "Must be greater than 0" });
      if (sign === "non-negative" && value < 0)
        ctx.addIssue({ code: "custom", message: "Must not be negative" });
      if (sign === "non-zero" && value === 0)
        ctx.addIssue({ code: "custom", message: "Must not be 0" });
    });
}

/** "" -> null, "1.50" -> 1.5. Call after validation. */
export function toNumberOrNull(text: string): number | null {
  const trimmed = text.trim();
  return trimmed === "" ? null : Number(trimmed);
}
