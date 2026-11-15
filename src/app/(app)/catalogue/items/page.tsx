import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingBlock } from "@/components/ui";
import { ItemsListScreen } from "@/features/catalogue";

export const metadata: Metadata = { title: "Items" };

// The screen keeps filters in the URL (useSearchParams), which Next.js requires inside <Suspense>.
export default function Page() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <ItemsListScreen />
    </Suspense>
  );
}
