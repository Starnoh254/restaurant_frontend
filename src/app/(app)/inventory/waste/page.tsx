import type { Metadata } from "next";
import { WasteScreen } from "@/features/inventory";

export const metadata: Metadata = { title: "Record waste" };

export default function Page() {
  return <WasteScreen />;
}
