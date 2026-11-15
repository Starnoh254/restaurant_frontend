import type { Metadata } from "next";
import { ItemCreateScreen } from "@/features/catalogue";

export const metadata: Metadata = { title: "New item" };

export default function Page() {
  return <ItemCreateScreen />;
}
