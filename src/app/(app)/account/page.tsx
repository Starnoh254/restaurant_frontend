import type { Metadata } from "next";
import { AccountScreen } from "@/features/auth";

export const metadata: Metadata = { title: "My account" };

export default function Page() {
  return <AccountScreen />;
}
