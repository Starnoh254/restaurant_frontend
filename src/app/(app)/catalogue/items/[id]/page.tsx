import type { Metadata } from "next";
import { ItemDetailScreen } from "@/features/catalogue";
import { ItemStockCard } from "@/features/inventory";

export const metadata: Metadata = { title: "Item" };

/**
 * The page is the "composition root": it combines the catalogue screen with the inventory stock
 * card. Neither feature needs to know about the other (see docs/architecture.md, "Dependency rules").
 */
export default async function Page({ params }: PageProps<"/catalogue/items/[id]">) {
  const { id } = await params;
  return (
    <ItemDetailScreen id={id}>
      <ItemStockCard itemId={id} />
    </ItemDetailScreen>
  );
}
