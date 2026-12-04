"use client";

import { Compass, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCurrentUser, useLogout } from "@/features/auth";
import { useOnboarding } from "@/features/onboarding";
import { humanizeEnum, initials } from "@/lib/utils/format";

/** Signed-in user card at the bottom of the sidebar, with account and sign-out links. */
export function UserMenu({ onNavigate }: { onNavigate?: () => void }) {
  const router = useRouter();
  const { data: user } = useCurrentUser();
  const logout = useLogout();
  const { startTour } = useOnboarding();
  if (!user) return null;

  return (
    <div data-tour="user-menu" className="grid gap-1 border-t border-white/10 pt-4">
      <div className="flex items-center gap-3 px-2 pb-2">
        <span className="bg-sidebar-active flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white">
          {initials(user.fullName)}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-white">{user.fullName}</p>
          <p className="text-sidebar-fg/70 truncate text-xs">
            {user.roles.map(humanizeEnum).join(", ")}
          </p>
        </div>
      </div>
      <Link
        href="/account"
        onClick={onNavigate}
        className="text-sidebar-fg hover:bg-sidebar-active/60 flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:text-white"
      >
        <UserRound aria-hidden className="h-4 w-4" />
        My account
      </Link>
      <button
        type="button"
        onClick={() => {
          onNavigate?.(); // Close the mobile drawer so the tour can point at the page.
          startTour();
        }}
        className="text-sidebar-fg hover:bg-sidebar-active/60 flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:text-white"
      >
        <Compass aria-hidden className="h-4 w-4" />
        Show me around
      </button>
      <button
        type="button"
        disabled={logout.isPending}
        onClick={() => logout.mutate(undefined, { onSettled: () => router.replace("/login") })}
        className="text-sidebar-fg hover:bg-sidebar-active/60 flex items-center gap-3 rounded-lg px-3 py-2 text-left text-sm hover:text-white disabled:opacity-50"
      >
        <LogOut aria-hidden className="h-4 w-4" />
        {logout.isPending ? "Signing out…" : "Sign out"}
      </button>
    </div>
  );
}
