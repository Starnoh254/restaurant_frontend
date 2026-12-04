"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Decimal, Id } from "@/lib/api/types";
import { inventoryApi } from "./api";
import type {
  AdjustmentRequest,
  BalanceFilters,
  MovementFilters,
  PostingResult,
  TransferRequest,
  WasteRequest,
} from "./types";

export const inventoryKeys = {
  all: ["inventory"] as const,
  locations: () => [...inventoryKeys.all, "locations"] as const,
  balances: (filters: BalanceFilters) => [...inventoryKeys.all, "balances", filters] as const,
  itemBalances: (itemId: Id) => [...inventoryKeys.all, "item-balances", itemId] as const,
  movements: (filters: MovementFilters) => [...inventoryKeys.all, "movements", filters] as const,
  operation: (id: Id) => [...inventoryKeys.all, "operation", id] as const,
  ledgerCheck: () => [...inventoryKeys.all, "ledger-check"] as const,
};

/** Locations are fixed reference data: cache for 30 minutes. */
export function useLocations() {
  return useQuery({
    queryKey: inventoryKeys.locations(),
    queryFn: ({ signal }) => inventoryApi.locations(signal),
    staleTime: 30 * 60_000,
  });
}

export function useBalances(filters: BalanceFilters) {
  return useQuery({
    queryKey: inventoryKeys.balances(filters),
    queryFn: ({ signal }) => inventoryApi.balances(filters, signal),
    placeholderData: keepPreviousData,
  });
}

export function useItemBalances(itemId: Id) {
  return useQuery({
    queryKey: inventoryKeys.itemBalances(itemId),
    queryFn: ({ signal }) => inventoryApi.itemBalances(itemId, signal),
  });
}

export function useMovements(filters: MovementFilters, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: inventoryKeys.movements(filters),
    queryFn: ({ signal }) => inventoryApi.movements(filters, signal),
    placeholderData: keepPreviousData,
    enabled: options.enabled,
  });
}

export function useOperation(id: Id) {
  return useQuery({
    queryKey: inventoryKeys.operation(id),
    queryFn: ({ signal }) => inventoryApi.operation(id, signal),
    // A posted operation never changes (the ledger is immutable).
    staleTime: Infinity,
  });
}

export function useLedgerCheck(enabled: boolean) {
  return useQuery({
    queryKey: inventoryKeys.ledgerCheck(),
    queryFn: ({ signal }) => inventoryApi.ledgerCheck(signal),
    enabled,
    staleTime: 0,
  });
}

/** Any stock change makes every balance, movement and check stale. */
function useInvalidateStock() {
  const queryClient = useQueryClient();
  return (result?: PostingResult) => {
    if (result)
      queryClient.setQueryData(inventoryKeys.operation(result.operation.id), result.operation);
    return queryClient.invalidateQueries({
      queryKey: inventoryKeys.all,
      predicate: (query) => query.queryKey[1] !== "locations" && query.queryKey[1] !== "operation",
    });
  };
}

export function useConfigureItemLocation(itemId: Id) {
  const invalidate = useInvalidateStock();
  return useMutation({
    mutationFn: ({ location, reorderLevel }: { location: string; reorderLevel: Decimal | null }) =>
      inventoryApi.configureItemLocation(itemId, location, reorderLevel),
    onSuccess: () => invalidate(),
  });
}

export function useRemoveItemLocation(itemId: Id) {
  const invalidate = useInvalidateStock();
  return useMutation({
    mutationFn: (location: string) => inventoryApi.removeItemLocation(itemId, location),
    onSuccess: () => invalidate(),
  });
}

/** Variables for every stock-posting mutation: the body plus its idempotency key. */
interface Posting<T> {
  body: T;
  idempotencyKey: string;
}

export function useTransfer() {
  const invalidate = useInvalidateStock();
  return useMutation({
    mutationFn: ({ body, idempotencyKey }: Posting<TransferRequest>) =>
      inventoryApi.transfer(body, idempotencyKey),
    onSuccess: invalidate,
  });
}

export function useRecordWaste() {
  const invalidate = useInvalidateStock();
  return useMutation({
    mutationFn: ({ body, idempotencyKey }: Posting<WasteRequest>) =>
      inventoryApi.waste(body, idempotencyKey),
    onSuccess: invalidate,
  });
}

export function useAdjustStock() {
  const invalidate = useInvalidateStock();
  return useMutation({
    mutationFn: ({ body, idempotencyKey }: Posting<AdjustmentRequest>) =>
      inventoryApi.adjust(body, idempotencyKey),
    onSuccess: invalidate,
  });
}

export function useReverseOperation(operationId: Id) {
  const invalidate = useInvalidateStock();
  return useMutation({
    mutationFn: ({ body, idempotencyKey }: Posting<{ note: string }>) =>
      inventoryApi.reverse(operationId, body.note, idempotencyKey),
    onSuccess: invalidate,
  });
}
