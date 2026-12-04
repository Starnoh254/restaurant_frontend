"use client";

import { useRouter } from "next/navigation";
import { PageHeader, useToast } from "@/components/ui";
import { RequirePermission } from "@/features/auth";
import { ItemForm } from "../components/item-form";
import { useCreateItem } from "../hooks";
import { itemFormHelp } from "../help";

export function ItemCreateScreen() {
  const router = useRouter();
  const toast = useToast();
  const createItem = useCreateItem();

  return (
    <>
      <PageHeader
        help={itemFormHelp}
        title="New item"
        back={{ href: "/catalogue/items", label: "Items" }}
      />
      <RequirePermission permission="catalogue:edit">
        <ItemForm
          submitLabel="Create item"
          onCancel={() => router.back()}
          onSubmit={async (request) => {
            const item = await createItem.mutateAsync(request);
            toast.success(`"${item.name}" created`);
            // Go to the new item, where conversions and stock locations are configured next.
            router.replace(`/catalogue/items/${item.id}`);
          }}
        />
      </RequirePermission>
    </>
  );
}
