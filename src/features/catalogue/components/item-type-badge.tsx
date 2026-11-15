import { Badge } from "@/components/ui";
import { ITEM_TYPE_INFO } from "../rules";
import type { ItemType } from "../types";

export function ItemTypeBadge({ type }: { type: ItemType }) {
  const info = ITEM_TYPE_INFO[type];
  return <Badge tone={info.tone}>{info.label}</Badge>;
}
