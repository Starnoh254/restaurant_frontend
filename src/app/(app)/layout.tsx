import { AppShell } from "@/components/layout/app-shell";
import { AuthGuard } from "@/features/auth";
import { OnboardingProvider } from "@/features/onboarding";

/**
 * Layout for every signed-in page. `(app)` is a *route group*: the parentheses keep the name out
 * of the URL, so app/(app)/dashboard/page.tsx is served at /dashboard.
 */
export default function SignedInLayout({ children }: LayoutProps<"/">) {
  return (
    <AuthGuard>
      {/* Inside the guard: onboarding is per user, so it needs to know who's signed in. */}
      <OnboardingProvider>
        <AppShell>{children}</AppShell>
      </OnboardingProvider>
    </AuthGuard>
  );
}
