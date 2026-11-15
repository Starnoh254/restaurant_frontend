import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingBlock } from "@/components/ui";
import { StaffScreen } from "@/features/staff";

export const metadata: Metadata = { title: "Staff" };

// The screen keeps filters in the URL (useSearchParams), which Next.js requires inside <Suspense>.
export default function Page() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <StaffScreen />
    </Suspense>
  );
}
