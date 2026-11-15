/** Catalogue endpoints: ItemController.java and UnitController.java. */
import { api } from "@/lib/api/client";
import type { Decimal, Id, Page } from "@/lib/api/types";
import type { Item, ItemFilters, ItemRequest, Unit, UnitRequest } from "./types";

const enc = encodeURIComponent;

export const catalogueApi = {
  listItems: (filters: ItemFilters, signal?: AbortSignal) =>
    api.get<Page<Item>>("/items", { ...filters }, signal),
  getItem: (id: Id, signal?: AbortSignal) => api.get<Item>(`/items/${enc(id)}`, undefined, signal),
  createItem: (body: ItemRequest) => api.post<Item>("/items", body),
  updateItem: (id: Id, body: ItemRequest) => api.put<Item>(`/items/${enc(id)}`, body),
  setItemActive: (id: Id, active: boolean) =>
    api.patch<Item>(`/items/${enc(id)}/status`, { active }),
  setConversion: (id: Id, unitCode: string, factorToBase: Decimal) =>
    api.put<Item>(`/items/${enc(id)}/unit-conversions/${enc(unitCode)}`, { factorToBase }),
  removeConversion: (id: Id, unitCode: string) =>
    api.delete<Item>(`/items/${enc(id)}/unit-conversions/${enc(unitCode)}`),

  listUnits: (signal?: AbortSignal) => api.get<Unit[]>("/units", undefined, signal),
  createUnit: (body: UnitRequest) => api.post<Unit>("/units", body),
};
