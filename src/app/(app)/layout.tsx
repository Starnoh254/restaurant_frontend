import { AppShell } from "@/components/layout/app-shell";
import { AuthGuard } from "@/features/auth";

/**
 * Layout for every signed-in page. `(app)` is a *route group*: the parentheses keep the name out
 * of the URL, so app/(app)/dashboard/page.tsx is served at /dashboard.
 */
export default function SignedInLayout({ children }: LayoutProps<"/">) {
  return (
    <AuthGuard>
      <AppShell>{children}</AppShell>
    </AuthGuard>
  );
}
