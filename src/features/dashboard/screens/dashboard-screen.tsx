"use client";

import {
  ArrowLeftRight,
  Package,
  SlidersHorizontal,
  Trash2,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { hasPermission, useCurrentUser, type Permission } from "@/features/auth";
import { LowStockCard, RecentMovementsCard } from "@/features/inventory";
import { GettingStartedCard } from "@/features/onboarding";
import { dashboardHelp } from "../help";
import { useSetupChecklist } from "../setup-checklist";

interface QuickAction {
  label: string;
  description: string;
  href: string;
  icon: LucideIcon;
  permission?: Permission;
}

const QUICK_ACTIONS: QuickAction[] = [
  {
    label: "Transfer stock",
    description: "Store → kitchen",
    href: "/inventory/transfer",
    icon: ArrowLeftRight,
    permission: "inventory:transfer",
  },
  {
    label: "Record waste",
    description: "Spoiled, expired, damaged",
    href: "/inventory/waste",
    icon: Trash2,
    permission: "inventory:waste",
  },
  {
    label: "Adjust stock",
    description: "Opening balances, corrections",
    href: "/inventory/adjust",
    icon: SlidersHorizontal,
    permission: "inventory:adjust",
  },
  {
    label: "Stock levels",
    description: "What's on hand now",
    href: "/inventory/stock",
    icon: Warehouse,
  },
  { label: "Items", description: "The catalogue", href: "/catalogue/items", icon: Package },
];

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

/** Landing page after sign-in: role-aware shortcuts plus what needs attention. */
export function DashboardScreen() {
  const { data: user } = useCurrentUser();
  const actions = QUICK_ACTIONS.filter(
    (action) => !action.permission || hasPermission(user, action.permission),
  );
  const firstName = user?.fullName.split(" ")[0];
  const setupItems = useSetupChecklist(user);

  return (
    <>
      <PageHeader
        help={dashboardHelp}
        title={`${greeting()}${firstName ? `, ${firstName}` : ""}`}
        description="Here's what's happening with your stock."
      />
      <div className="grid gap-6">
        <GettingStartedCard setupItems={setupItems} />
        <nav
          aria-label="Quick actions"
          data-tour="quick-actions"
          className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          {actions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="group border-border bg-surface hover:border-primary/40 flex items-center gap-3 rounded-xl border p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              <span className="bg-primary-soft text-primary flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
                <action.icon aria-hidden className="h-5 w-5" />
              </span>
              <span className="grid">
                <span className="group-hover:text-primary text-sm font-semibold">
                  {action.label}
                </span>
                <span className="text-fg-muted text-xs">{action.description}</span>
              </span>
            </Link>
          ))}
        </nav>
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Wrappers carry the tour anchors, so the inventory cards don't need to know about it. */}
          <div data-tour="low-stock">
            <LowStockCard />
          </div>
          <div data-tour="recent-movements">
            <RecentMovementsCard />
          </div>
        </div>
      </div>
    </>
  );
}
