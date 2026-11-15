import type { Metadata } from "next";
import { LedgerCheckScreen } from "@/features/inventory";

export const metadata: Metadata = { title: "Ledger check" };

export default function Page() {
  return <LedgerCheckScreen />;
}
