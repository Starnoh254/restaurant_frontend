"use client";

import { ChefHat } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { hasPermission, useCurrentUser } from "@/features/auth";
import { cn } from "@/lib/utils/cn";
import { NAV_SECTIONS } from "./nav-config";

export function Brand() {
  return (
    <Link href="/dashboard" className="flex items-center gap-2.5 px-2 text-white">
      <span className="bg-primary text-primary-fg flex h-8 w-8 items-center justify-center rounded-lg">
        <ChefHat aria-hidden className="h-5 w-5" />
      </span>
      <span className="text-base font-semibold tracking-tight">Restaurant</span>
    </Link>
  );
}

/** Sidebar navigation. Items the user may not use are hidden (see nav-config.ts). */
export function SidebarNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { data: user } = useCurrentUser();

  return (
    <nav aria-label="Main" data-tour="nav" className="grid gap-6">
      {NAV_SECTIONS.map((section, index) => {
        const items = section.items.filter(
          (item) => !item.permission || hasPermission(user, item.permission),
        );
        if (items.length === 0) return null;
        return (
          <div key={section.title ?? index} className="grid gap-1">
            {section.title && (
              <p className="text-sidebar-fg/50 px-3 pb-1 text-xs font-semibold tracking-wider uppercase">
                {section.title}
              </p>
            )}
            {items.map((item) => {
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-sidebar-active text-white"
                      : "text-sidebar-fg hover:bg-sidebar-active/60 hover:text-white",
                  )}
                >
                  <item.icon aria-hidden className={cn("h-4 w-4", active && "text-primary")} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
}
