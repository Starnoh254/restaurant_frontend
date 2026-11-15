import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingBlock } from "@/components/ui";
import { StockLevelsScreen } from "@/features/inventory";

export const metadata: Metadata = { title: "Stock levels" };

// The screen keeps filters in the URL (useSearchParams), which Next.js requires inside <Suspense>.
export default function Page() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <StockLevelsScreen />
    </Suspense>
  );
}
