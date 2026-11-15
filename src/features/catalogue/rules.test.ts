import { describe, expect, it } from "vitest";
import { baseUnitCandidates, conversionCandidates, quantityUnitsFor } from "./rules";
import { itemFormSchema, toItemRequest } from "./schemas";
import type { Unit } from "./types";

const unit = (
  code: string,
  dimension: Unit["dimension"],
  toBaseFactor: number | null = 1,
): Unit => ({
  code,
  name: code,
  dimension,
  toBaseFactor,
  systemDefined: dimension !== "PACKAGE",
});

const UNITS: Unit[] = [
  unit("g", "MASS"),
  unit("kg", "MASS", 1000),
  unit("ml", "VOLUME"),
  unit("l", "VOLUME", 1000),
  unit("pcs", "COUNT"),
  unit("bag", "PACKAGE", null),
  unit("crate", "PACKAGE", null),
];

describe("catalogue unit rules (mirror UnitConverter.java / Item.java)", () => {
  it("base units are physical units only", () => {
    expect(baseUnitCandidates(UNITS).map((u) => u.code)).toEqual(["g", "kg", "ml", "l", "pcs"]);
  });

  it("a quantity can be entered in the base unit, its dimension, or the item's conversions", () => {
    const rice = { baseUnit: "g", conversions: [{ unit: "bag", factorToBase: 25000 }] };
    expect(quantityUnitsFor(rice, UNITS)).toEqual(["g", "bag", "kg"]);
  });

  it("conversions are only offered for units that don't already convert automatically", () => {
    const rice = { baseUnit: "g", conversions: [] };
    expect(conversionCandidates(rice, UNITS).map((u) => u.code)).toEqual([
      "ml",
      "l",
      "pcs",
      "bag",
      "crate",
    ]);
    expect(conversionCandidates({ baseUnit: null, conversions: [] }, UNITS)).toEqual([]);
  });
});

describe("itemFormSchema", () => {
  const base = {
    name: "Rice",
    code: "",
    itemType: "RAW_INGREDIENT" as const,
    stockTracked: true,
    baseUnit: "g",
  };

  it("requires a base unit for stock-tracked items", () => {
    const result = itemFormSchema.safeParse({ ...base, baseUnit: "" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["baseUnit"]);
  });

  it("rejects tracking for types that are never stocked", () => {
    const result = itemFormSchema.safeParse({ ...base, itemType: "MADE_TO_ORDER_DISH" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.path).toEqual(["stockTracked"]);
  });

  it("maps empty optional fields to null for the API", () => {
    const values = itemFormSchema.parse({
      ...base,
      itemType: "NON_STOCK_CHARGE",
      stockTracked: undefined,
      baseUnit: "",
    });
    expect(toItemRequest(values)).toEqual({
      name: "Rice",
      code: null,
      itemType: "NON_STOCK_CHARGE",
      stockTracked: false,
      baseUnit: null,
    });
  });
});
