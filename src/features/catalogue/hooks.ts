"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Decimal, Id } from "@/lib/api/types";
import { catalogueApi } from "./api";
import type { Item, ItemFilters, ItemRequest, UnitRequest } from "./types";

/**
 * Query keys, hierarchical so invalidation can be broad or narrow:
 *   invalidateQueries({ queryKey: catalogueKeys.items() })  -> every item list and detail
 *   invalidateQueries({ queryKey: catalogueKeys.item(id) }) -> one item
 */
export const catalogueKeys = {
  all: ["catalogue"] as const,
  items: () => [...catalogueKeys.all, "items"] as const,
  itemList: (filters: ItemFilters) => [...catalogueKeys.items(), "list", filters] as const,
  item: (id: Id) => [...catalogueKeys.items(), "detail", id] as const,
  units: () => [...catalogueKeys.all, "units"] as const,
};

export function useItems(filters: ItemFilters, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: catalogueKeys.itemList(filters),
    queryFn: ({ signal }) => catalogueApi.listItems(filters, signal),
    // Keep showing the previous page while the next one loads: no flicker when paging/searching.
    placeholderData: keepPreviousData,
    enabled: options.enabled,
  });
}

export function useItem(id: Id) {
  return useQuery({
    queryKey: catalogueKeys.item(id),
    queryFn: ({ signal }) => catalogueApi.getItem(id, signal),
  });
}

/** Units rarely change, so they're cached for 10 minutes. */
export function useUnits() {
  return useQuery({
    queryKey: catalogueKeys.units(),
    queryFn: ({ signal }) => catalogueApi.listUnits(signal),
    staleTime: 10 * 60_000,
  });
}

/**
 * After any item change: put the fresh item in the detail cache (instant UI update) and mark
 * every list stale (they'll refetch when shown).
 */
function useItemSaved() {
  const queryClient = useQueryClient();
  return (item: Item) => {
    queryClient.setQueryData(catalogueKeys.item(item.id), item);
    void queryClient.invalidateQueries({ queryKey: [...catalogueKeys.items(), "list"] });
  };
}

export function useCreateItem() {
  const onSaved = useItemSaved();
  return useMutation({
    mutationFn: (body: ItemRequest) => catalogueApi.createItem(body),
    onSuccess: onSaved,
  });
}

export function useUpdateItem(id: Id) {
  const onSaved = useItemSaved();
  return useMutation({
    mutationFn: (body: ItemRequest) => catalogueApi.updateItem(id, body),
    onSuccess: onSaved,
  });
}

export function useSetItemActive(id: Id) {
  const onSaved = useItemSaved();
  return useMutation({
    mutationFn: (active: boolean) => catalogueApi.setItemActive(id, active),
    onSuccess: onSaved,
  });
}

export function useSetConversion(id: Id) {
  const onSaved = useItemSaved();
  return useMutation({
    mutationFn: ({ unit, factorToBase }: { unit: string; factorToBase: Decimal }) =>
      catalogueApi.setConversion(id, unit, factorToBase),
    onSuccess: onSaved,
  });
}

export function useRemoveConversion(id: Id) {
  const onSaved = useItemSaved();
  return useMutation({
    mutationFn: (unit: string) => catalogueApi.removeConversion(id, unit),
    onSuccess: onSaved,
  });
}

export function useCreateUnit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: UnitRequest) => catalogueApi.createUnit(body),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: catalogueKeys.units() }),
  });
}
