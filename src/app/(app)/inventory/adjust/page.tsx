import type { Metadata } from "next";
import { AdjustmentScreen } from "@/features/inventory";

export const metadata: Metadata = { title: "Adjust stock" };

export default function Page() {
  return <AdjustmentScreen />;
}
