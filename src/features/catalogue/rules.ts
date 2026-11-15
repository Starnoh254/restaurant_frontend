import type { BadgeTone } from "@/components/ui";
import type { Dimension, Item, ItemType, Unit } from "./types";

/**
 * Catalogue rules the UI needs to *guide* the user. They mirror ItemType.java and Item.java;
 * the backend remains the authority and rejects anything these miss.
 */
export const ITEM_TYPE_INFO: Record<
  ItemType,
  {
    label: string;
    description: string;
    stockable: boolean;
    trackedByDefault: boolean;
    tone: BadgeTone;
  }
> = {
  RAW_INGREDIENT: {
    label: "Raw ingredient",
    description: "Bought and used in cooking (rice, flour, meat).",
    stockable: true,
    trackedByDefault: true,
    tone: "primary",
  },
  PREPARED_FOOD: {
    label: "Prepared food",
    description: "Made in batches in advance and sold from kitchen stock.",
    stockable: true,
    trackedByDefault: true,
    tone: "info",
  },
  MADE_TO_ORDER_DISH: {
    label: "Made-to-order dish",
    description: "Cooked per order. Never stocked; ingredients are consumed instead.",
    stockable: false,
    trackedByDefault: false,
    tone: "warning",
  },
  DIRECT_SALE: {
    label: "Direct sale",
    description: "Sold as bought (sodas, bottled water).",
    stockable: true,
    trackedByDefault: true,
    tone: "success",
  },
  PACKAGING: {
    label: "Packaging",
    description: "Takeaway boxes, bags, cups.",
    stockable: true,
    trackedByDefault: true,
    tone: "neutral",
  },
  CONSUMABLE: {
    label: "Consumable",
    description: "Cleaning supplies, napkins. Tracked only if you choose to.",
    stockable: true,
    trackedByDefault: false,
    tone: "neutral",
  },
  NON_STOCK_CHARGE: {
    label: "Non-stock charge",
    description: "Delivery fee, service charge. Never stocked.",
    stockable: false,
    trackedByDefault: false,
    tone: "neutral",
  },
};

export const DIMENSION_LABELS: Record<Dimension, string> = {
  MASS: "Mass",
  VOLUME: "Volume",
  COUNT: "Count",
  PACKAGE: "Package",
};

/** Units that may be an item's base unit: physical units only (Item.java: BASE_UNIT_IS_PACKAGE). */
export function baseUnitCandidates(units: Unit[]): Unit[] {
  return units.filter((unit) => unit.dimension !== "PACKAGE");
}

/**
 * Units an item-specific conversion can be defined for: anything that does NOT already convert
 * automatically (Item.java: CONVERSION_NOT_NEEDED), i.e. packages and other dimensions.
 */
export function conversionCandidates(
  item: Pick<Item, "baseUnit" | "conversions">,
  units: Unit[],
): Unit[] {
  const base = units.find((unit) => unit.code === item.baseUnit);
  if (!base) return [];
  return units.filter(
    (unit) =>
      unit.code !== base.code &&
      (unit.dimension === "PACKAGE" || unit.dimension !== base.dimension),
  );
}

/**
 * Units a quantity of this item can be entered in (UnitConverter.java):
 * the base unit, every unit of the same dimension (kg for a "g" item), and the item's own
 * conversions (bag, crate...). Base unit first, then alphabetical.
 */
export function quantityUnitsFor(
  item: Pick<Item, "baseUnit" | "conversions">,
  units: Unit[],
): string[] {
  const base = units.find((unit) => unit.code === item.baseUnit);
  if (!base) return item.baseUnit ? [item.baseUnit] : [];
  const sameDimension = units
    .filter(
      (unit) =>
        unit.dimension === base.dimension &&
        unit.dimension !== "PACKAGE" &&
        unit.code !== base.code,
    )
    .map((unit) => unit.code);
  const converted = item.conversions.map((conversion) => conversion.unit);
  const rest = [...new Set([...sameDimension, ...converted])].sort();
  return [base.code, ...rest];
}
