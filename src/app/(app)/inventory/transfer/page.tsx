import type { Metadata } from "next";
import { TransferScreen } from "@/features/inventory";

export const metadata: Metadata = { title: "Transfer stock" };

export default function Page() {
  return <TransferScreen />;
}
