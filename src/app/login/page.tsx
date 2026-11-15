import { ChefHat } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/features/auth";

export const metadata: Metadata = { title: "Sign in" };

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="bg-sidebar relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3">
          <span className="bg-primary text-primary-fg flex h-10 w-10 items-center justify-center rounded-xl">
            <ChefHat aria-hidden className="h-6 w-6" />
          </span>
          <span className="text-lg font-semibold">Restaurant</span>
        </div>
        <div className="grid max-w-md gap-4">
          <h2 className="text-3xl leading-tight font-semibold">
            Every ingredient accounted for, from the store to the plate.
          </h2>
          <p className="text-sidebar-fg">
            Inventory, production and point of sale for your whole team, in one place.
          </p>
        </div>
        <p className="text-sidebar-fg/60 text-xs">Staff access only.</p>
        <div
          aria-hidden
          className="bg-primary/15 absolute -right-24 -bottom-24 h-96 w-96 rounded-full blur-3xl"
        />
      </aside>

      <main className="flex items-center justify-center px-6 py-12">
        <div className="grid w-full max-w-sm gap-8">
          <div className="grid gap-2">
            <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
            <p className="text-fg-muted text-sm">
              Use the username and password your manager gave you.
            </p>
          </div>
          {/* LoginForm reads ?next= with useSearchParams, which Next.js requires inside <Suspense>. */}
          <Suspense>
            <LoginForm />
          </Suspense>
        </div>
      </main>
    </div>
  );
}
