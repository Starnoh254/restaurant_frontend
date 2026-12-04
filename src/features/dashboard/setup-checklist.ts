"use client";

import type { StaffUser } from "@/features/auth";
import { useItems } from "@/features/catalogue";
import { useMovements } from "@/features/inventory";
import { canSetUpSystem, type ChecklistItem } from "@/features/onboarding";
import { useStaffList } from "@/features/staff";

/**
 * "Set up the system" steps for managers and admins (user guide §5), ticked off from real data
 * rather than from clicks, so they're right even if someone else did the step, and an
 * established system shows them all done straight away.
 *
 * Lives in the dashboard because it reads three other features; onboarding itself only depends
 * on auth.
 */
export function useSetupChecklist(user: StaffUser | null | undefined): ChecklistItem[] {
  const enabled = !!user && canSetUpSystem(user);
  // size: 1 because only the totals matter.
  const staff = useStaffList({ size: 1 }, { enabled });
  const items = useItems({ size: 1 }, { enabled });
  const movements = useMovements({ size: 1 }, { enabled });

  if (!enabled) return [];

  const total = (data: { page: { totalElements: number } } | undefined) =>
    data?.page.totalElements ?? 0;

  return [
    {
      id: "setup-staff",
      title: "Add your staff",
      description: "Give each person their own account, with the roles they need.",
      href: "/staff",
      // More than just you.
      done: total(staff.data) > 1,
    },
    {
      id: "setup-items",
      title: "Create your items",
      description: "Everything you buy, make or sell, and where each one is stocked.",
      href: "/catalogue/items/new",
      done: total(items.data) > 0,
    },
    {
      id: "setup-opening-balances",
      title: "Enter opening balances",
      description: 'Adjust stock with reason "Opening balance" for what\'s on the shelves today.',
      href: "/inventory/adjust",
      done: total(movements.data) > 0,
    },
  ];
}
