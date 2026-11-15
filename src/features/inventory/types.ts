import type { Decimal, Id, IsoDateTime, PageRequest } from "@/lib/api/types";

/** Mirrors OperationType.java. Later backend phases add RECEIPT, SALE, PRODUCTION... */
export const OPERATION_TYPES = ["TRANSFER", "ADJUSTMENT", "WASTE", "REVERSAL"] as const;
export type OperationType = (typeof OPERATION_TYPES)[number];

/** Mirrors WasteReason.java. OTHER requires a note. */
export const WASTE_REASONS = ["SPOILED", "EXPIRED", "PREPARATION", "DAMAGED", "OTHER"] as const;
export type WasteReason = (typeof WASTE_REASONS)[number];

/** Mirrors AdjustmentReason.java. Adjustments always require a note. */
export const ADJUSTMENT_REASONS = ["OPENING_BALANCE", "FOUND", "DATA_CORRECTION", "OTHER"] as const;
export type AdjustmentReason = (typeof ADJUSTMENT_REASONS)[number];

// ---- Responses (InventoryResponses.java). All quantities are in the item's base unit (`unit`). ----

export interface Location {
  /** e.g. MAIN_STORE, KITCHEN */
  code: string;
  name: string;
}

export interface Balance {
  itemId: Id;
  itemName: string;
  itemCode: string | null;
  itemActive: boolean;
  location: string;
  quantity: Decimal;
  unit: string;
  /** Null means no low-stock alert for this item at this location. */
  reorderLevel: Decimal | null;
  lowStock: boolean;
  updatedAt: IsoDateTime;
}

export interface ItemBalances {
  itemId: Id;
  unit: string | null;
  total: Decimal;
  locations: Balance[];
}

export interface ItemLocationConfig {
  itemId: Id;
  itemName: string;
  location: string;
  reorderLevel: Decimal | null;
  quantity: Decimal;
  unit: string;
}

/** One row of the stock ledger. */
export interface Movement {
  id: Id;
  operationId: Id;
  operationType: OperationType | string;
  reason: string | null;
  itemId: Id;
  itemName: string;
  location: string;
  /** Positive = stock added, negative = stock removed. */
  quantityDelta: Decimal;
  balanceAfter: Decimal;
  unit: string;
  occurredAt: IsoDateTime;
  /** Username of whoever recorded it. */
  actor: string | null;
}

export interface OperationMovement {
  itemId: Id;
  itemName: string;
  location: string;
  quantityDelta: Decimal;
  balanceAfter: Decimal;
  unit: string;
}

export interface Operation {
  id: Id;
  type: OperationType;
  reason: string | null;
  note: string | null;
  actorId: Id;
  occurredAt: IsoDateTime;
  /** Set on REVERSAL operations: the operation this one undoes. */
  reversesOperationId: Id | null;
  movements: OperationMovement[];
}

export interface Discrepancy {
  itemId: Id;
  location: string;
  balance: Decimal;
  ledgerTotal: Decimal;
}

// ---- Requests (InventoryRequests.java) ----

/** One item quantity in any unit the item can convert ("2 bag", "1.5 kg"). */
export interface QuantityLine {
  itemId: Id;
  quantity: Decimal;
  unit: string;
}

export interface TransferRequest {
  fromLocation: string;
  toLocation: string;
  lines: QuantityLine[];
  note: string | null;
}

export interface WasteRequest {
  location: string;
  reason: WasteReason;
  note: string | null;
  lines: QuantityLine[];
}

/** Quantities are signed: positive adds stock, negative removes it. */
export interface AdjustmentRequest {
  location: string;
  reason: AdjustmentReason;
  note: string;
  lines: QuantityLine[];
}

/** Result of a stock-changing POST. `replayed` = the backend recognised a retry and did NOT post again. */
export interface PostingResult {
  operation: Operation;
  replayed: boolean;
}

export interface BalanceFilters extends PageRequest {
  location?: string;
  itemId?: Id;
  lowStockOnly?: boolean;
}

export interface MovementFilters extends PageRequest {
  itemId?: Id;
  location?: string;
  type?: OperationType;
  /** ISO date-time, inclusive lower bound. */
  from?: IsoDateTime;
  /** ISO date-time, upper bound. */
  to?: IsoDateTime;
}
