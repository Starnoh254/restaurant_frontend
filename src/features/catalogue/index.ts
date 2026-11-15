/** Public API of the catalogue feature. Import from "@/features/catalogue" only. */
export { ItemPicker } from "./components/item-picker";
export { ItemTypeBadge } from "./components/item-type-badge";
export { catalogueKeys, useItem, useItems, useUnits } from "./hooks";
export { ITEM_TYPE_INFO, quantityUnitsFor } from "./rules";
export { ItemCreateScreen } from "./screens/item-create-screen";
export { ItemDetailScreen } from "./screens/item-detail-screen";
export { ItemsListScreen } from "./screens/items-list-screen";
export { UnitsScreen } from "./screens/units-screen";
export type { Item, ItemType, Unit } from "./types";
