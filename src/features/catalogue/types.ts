import type { Decimal, Id, PageRequest } from "@/lib/api/types";

/** Mirrors ItemType.java, including its two rules. */
export const ITEM_TYPES = [
  "RAW_INGREDIENT",
  "PREPARED_FOOD",
  "MADE_TO_ORDER_DISH",
  "DIRECT_SALE",
  "PACKAGING",
  "CONSUMABLE",
  "NON_STOCK_CHARGE",
] as const;
export type ItemType = (typeof ITEM_TYPES)[number];

export const DIMENSIONS = ["MASS", "VOLUME", "COUNT", "PACKAGE"] as const;
export type Dimension = (typeof DIMENSIONS)[number];

export interface ItemConversion {
  /** Unit code, e.g. "bag". */
  unit: string;
  /** 1 unit = factorToBase base units (1 bag = 25000 g). */
  factorToBase: Decimal;
}

/** Mirrors ItemResponse.java. */
export interface Item {
  id: Id;
  code: string | null;
  name: string;
  itemType: ItemType;
  stockTracked: boolean;
  /** Unit code all stock of this item is recorded in, e.g. "g". Null for untracked items. */
  baseUnit: string | null;
  active: boolean;
  version: number;
  conversions: ItemConversion[];
}

/** Body of POST /items and PUT /items/{id} (ItemRequest.java). */
export interface ItemRequest {
  name: string;
  code: string | null;
  itemType: ItemType;
  stockTracked: boolean | null;
  baseUnit: string | null;
}

export interface ItemFilters extends PageRequest {
  q?: string;
  type?: ItemType;
  active?: boolean;
}

/** Mirrors UnitResponse.java. */
export interface Unit {
  code: string;
  name: string;
  dimension: Dimension;
  /** Factor to the dimension's base unit (kg -> 1000 g). Null for PACKAGE units. */
  toBaseFactor: Decimal | null;
  systemDefined: boolean;
}

export interface UnitRequest {
  code: string;
  name: string;
}
