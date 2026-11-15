/** Inventory endpoints: InventoryController.java and StockOperationController.java. */
import { api, request } from "@/lib/api/client";
import type { Decimal, Id, Page } from "@/lib/api/types";
import type {
  AdjustmentRequest,
  Balance,
  BalanceFilters,
  Discrepancy,
  ItemBalances,
  ItemLocationConfig,
  Location,
  Movement,
  MovementFilters,
  Operation,
  PostingResult,
  TransferRequest,
  WasteRequest,
} from "./types";

const enc = encodeURIComponent;

/**
 * Stock-changing POSTs carry an Idempotency-Key. A new operation answers 201; a recognised retry
 * answers 200 with `Idempotent-Replayed: true` and the ORIGINAL operation (nothing posted twice).
 */
async function post(path: string, body: unknown, idempotencyKey: string): Promise<PostingResult> {
  const response = await request<Operation>("POST", path, { body, idempotencyKey });
  return {
    operation: response.data,
    replayed: response.headers.get("Idempotent-Replayed") === "true",
  };
}

export const inventoryApi = {
  locations: (signal?: AbortSignal) =>
    api.get<Location[]>("/inventory/locations", undefined, signal),

  balances: (filters: BalanceFilters, signal?: AbortSignal) =>
    api.get<Page<Balance>>("/inventory/balances", { ...filters }, signal),
  itemBalances: (itemId: Id, signal?: AbortSignal) =>
    api.get<ItemBalances>(`/inventory/items/${enc(itemId)}/balances`, undefined, signal),
  movements: (filters: MovementFilters, signal?: AbortSignal) =>
    api.get<Page<Movement>>("/inventory/movements", { ...filters }, signal),
  operation: (id: Id, signal?: AbortSignal) =>
    api.get<Operation>(`/inventory/operations/${enc(id)}`, undefined, signal),
  ledgerCheck: (signal?: AbortSignal) =>
    api.get<Discrepancy[]>("/inventory/ledger-check", undefined, signal),

  configureItemLocation: (itemId: Id, location: string, reorderLevel: Decimal | null) =>
    api.put<ItemLocationConfig>(`/inventory/items/${enc(itemId)}/locations/${enc(location)}`, {
      reorderLevel,
    }),
  removeItemLocation: (itemId: Id, location: string) =>
    api.delete(`/inventory/items/${enc(itemId)}/locations/${enc(location)}`),

  transfer: (body: TransferRequest, key: string) => post("/inventory/transfers", body, key),
  waste: (body: WasteRequest, key: string) => post("/inventory/waste", body, key),
  adjust: (body: AdjustmentRequest, key: string) => post("/inventory/adjustments", body, key),
  reverse: (operationId: Id, note: string, key: string) =>
    post(`/inventory/operations/${enc(operationId)}/reversal`, { note }, key),
};
