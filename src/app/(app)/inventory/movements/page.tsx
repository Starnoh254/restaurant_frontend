import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingBlock } from "@/components/ui";
import { MovementsScreen } from "@/features/inventory";

export const metadata: Metadata = { title: "Movements" };

// The screen keeps filters in the URL (useSearchParams), which Next.js requires inside <Suspense>.
export default function Page() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <MovementsScreen />
    </Suspense>
  );
}
