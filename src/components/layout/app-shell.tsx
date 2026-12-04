"use client";

import { Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui";
import { OfflineBanner } from "@/components/pwa/offline-banner";
import { cn } from "@/lib/utils/cn";
import { Brand, SidebarNav } from "./sidebar";
import { UserMenu } from "./user-menu";

/**
 * Page frame for signed-in screens: fixed sidebar on desktop, slide-in drawer on phones/tablets
 * (kitchen and store staff often use tablets).
 */
export function AppShell({ children }: { children: ReactNode }) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Every link in the drawer calls this (onNavigate), so the drawer closes after navigating.
  // Doing it in the click handler avoids a "setState inside useEffect" re-render.
  const close = () => setDrawerOpen(false);

  return (
    <div className="min-h-screen">
      <a
        href="#main"
        className="focus:bg-surface sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      <OfflineBanner />

      {/* Mobile top bar */}
      <header className="bg-sidebar sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-white/10 px-4 lg:hidden">
        <Button
          variant="ghost"
          size="icon"
          aria-label="Open menu"
          data-tour="menu-button"
          aria-expanded={drawerOpen}
          onClick={() => setDrawerOpen(true)}
          className="hover:bg-sidebar-active text-white"
        >
          <Menu aria-hidden className="h-5 w-5" />
        </Button>
        <Brand />
      </header>

      {/* Backdrop for the mobile drawer */}
      {drawerOpen && (
        <div aria-hidden className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={close} />
      )}

      <aside
        className={cn(
          "bg-sidebar fixed inset-y-0 left-0 z-50 flex w-64 flex-col gap-6 px-3 py-5 transition-transform lg:translate-x-0",
          drawerOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between">
          <Brand />
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close menu"
            onClick={close}
            className="hover:bg-sidebar-active text-white lg:hidden"
          >
            <X aria-hidden className="h-5 w-5" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto">
          <SidebarNav onNavigate={close} />
        </div>
        <UserMenu onNavigate={close} />
      </aside>

      <main id="main" className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
      </main>
    </div>
  );
}
