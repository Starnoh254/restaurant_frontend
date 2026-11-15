import type { Metadata } from "next";
import { OperationDetailScreen } from "@/features/inventory";

export const metadata: Metadata = { title: "Stock operation" };

export default async function Page({ params }: PageProps<"/inventory/operations/[id]">) {
  const { id } = await params;
  return <OperationDetailScreen id={id} />;
}
