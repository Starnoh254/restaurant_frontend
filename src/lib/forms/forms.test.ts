import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/errors";
import { applyApiErrorToForm, applyServerErrors, toFormPath } from "./apply-server-errors";
import { decimalString, toNumberOrNull } from "./decimal";

describe("toFormPath", () => {
  it("converts Java bean paths to react-hook-form paths", () => {
    expect(toFormPath("lines[0].quantity")).toBe("lines.0.quantity");
    expect(toFormPath("a[12].b[3].c")).toBe("a.12.b.3.c");
    expect(toFormPath("name")).toBe("name");
  });
});

describe("applyServerErrors / applyApiErrorToForm", () => {
  const validation = new ApiError(400, {
    title: "Validation failed",
    errors: [
      { field: "name", message: "name is required" },
      { field: "lines[1].unit", message: "unit is required" },
    ],
  });

  it("puts each field error on its input", () => {
    const setError = vi.fn();
    expect(applyServerErrors(validation, setError)).toBe(true);
    expect(setError).toHaveBeenCalledWith("name", { type: "server", message: "name is required" });
    expect(setError).toHaveBeenCalledWith("lines.1.unit", {
      type: "server",
      message: "unit is required",
    });
  });

  it("maps a known business error code to a field", () => {
    const setError = vi.fn();
    const conflict = new ApiError(409, {
      detail: "Item code 'RICE' is already in use.",
      code: "ITEM_CODE_TAKEN",
    });
    expect(applyApiErrorToForm(conflict, setError, { ITEM_CODE_TAKEN: "code" })).toBe(true);
    expect(setError).toHaveBeenCalledWith("code", {
      type: "server",
      message: "Item code 'RICE' is already in use.",
    });
  });

  it("returns false for errors it can't place, so the caller shows a banner", () => {
    const setError = vi.fn();
    expect(
      applyApiErrorToForm(new ApiError(422, { code: "INSUFFICIENT_STOCK" }), setError, {}),
    ).toBe(false);
    expect(applyApiErrorToForm(new Error("boom"), setError)).toBe(false);
    expect(setError).not.toHaveBeenCalled();
  });
});

describe("decimalString", () => {
  const positive = decimalString({ integer: 12, fraction: 6, sign: "positive" });
  const nonZero = decimalString({ integer: 12, fraction: 6, sign: "non-zero" });
  const optional = decimalString({
    integer: 14,
    fraction: 4,
    sign: "non-negative",
    required: false,
  });

  it("accepts well-formed numbers within the backend's @Digits limits", () => {
    expect(positive.safeParse("2").success).toBe(true);
    expect(positive.safeParse(" 1.5 ").success).toBe(true);
    expect(positive.safeParse("0.000001").success).toBe(true);
    expect(nonZero.safeParse("-3.25").success).toBe(true);
  });

  it("rejects what the backend would reject", () => {
    expect(positive.safeParse("").success).toBe(false);
    expect(positive.safeParse("0").success).toBe(false);
    expect(positive.safeParse("-1").success).toBe(false);
    expect(positive.safeParse("1e5").success).toBe(false);
    expect(positive.safeParse("1.0000001").success).toBe(false); // 7 decimals
    expect(positive.safeParse("1234567890123").success).toBe(false); // 13 integer digits
    expect(nonZero.safeParse("0.0").success).toBe(false);
  });

  it("allows empty when not required", () => {
    expect(optional.safeParse("").success).toBe(true);
    expect(optional.safeParse("-1").success).toBe(false);
    expect(toNumberOrNull("")).toBeNull();
    expect(toNumberOrNull("12.5")).toBe(12.5);
  });
});
