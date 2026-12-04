import { authKeys, hasPermission, type Permission, type StaffUser } from "@/features/auth";

/**
 * How a "Getting started" task ticks itself off. Never "the user posted a stock operation":
 * onboarding must not nudge anyone into writing practice entries into the real ledger.
 */
export type TaskCompletion =
  /** Finishing or skipping the tour. */
  | { kind: "tour" }
  /** Opening a page (any URL starting with this path). */
  | { kind: "visit"; path: string }
  /** A successful TanStack Query mutation with this `mutationKey` (e.g. changing the password). */
  | { kind: "mutation"; mutationKey: readonly unknown[] };

export interface OnboardingTask {
  id: string;
  title: string;
  description: string;
  /** Where the task's button goes. Omitted for the tour, which has its own button. */
  href?: string;
  /** Only shown to users with this permission. */
  permission?: Permission;
  completion: TaskCompletion;
}

/**
 * "Get to know the app" tasks. Each one is safe: looking at screens, changing your own password.
 * Order matters: it's the order they're shown in.
 */
export const PERSONAL_TASKS: readonly OnboardingTask[] = [
  {
    id: "tour",
    title: "Take the quick tour",
    description: "A one-minute walk through the screen you're looking at.",
    completion: { kind: "tour" },
  },
  {
    id: "change-password",
    title: "Change the password you were given",
    description: "Your manager knows your first password. Pick one only you know.",
    href: "/account",
    completion: { kind: "mutation", mutationKey: authKeys.changePassword },
  },
  {
    id: "visit-stock",
    title: "Check what's in stock",
    description: "See how much of each item is in the store and the kitchen.",
    href: "/inventory/stock",
    completion: { kind: "visit", path: "/inventory/stock" },
  },
  {
    id: "visit-movements",
    title: "Look at the stock history",
    description: "Every change, who made it and when. Click a row for the details.",
    href: "/inventory/movements",
    completion: { kind: "visit", path: "/inventory/movements" },
  },
  {
    id: "visit-transfer",
    title: "Find the transfer form",
    description: "How stock moves from the store to the kitchen. Just look: no need to submit.",
    href: "/inventory/transfer",
    permission: "inventory:transfer",
    completion: { kind: "visit", path: "/inventory/transfer" },
  },
  {
    id: "visit-waste",
    title: "Find the waste form",
    description: "Where spoiled or expired stock is recorded. Just look: no need to submit.",
    href: "/inventory/waste",
    permission: "inventory:waste",
    completion: { kind: "visit", path: "/inventory/waste" },
  },
];

/** Tasks this user should see. */
export function personalTasksFor(user: StaffUser): OnboardingTask[] {
  return PERSONAL_TASKS.filter((task) => !task.permission || hasPermission(user, task.permission));
}

/**
 * Managers and admins also see "Set up the system" steps (from the user guide's first-time
 * setup). Those are ticked off from real data, not from this list; see the dashboard's
 * getting-started card.
 */
export function canSetUpSystem(user: StaffUser): boolean {
  return (
    hasPermission(user, "catalogue:edit") &&
    hasPermission(user, "staff:manage") &&
    hasPermission(user, "inventory:adjust")
  );
}

/** Same key = same array contents. Mutation keys are small arrays of strings. */
export function sameKey(a: readonly unknown[] | undefined, b: readonly unknown[]): boolean {
  return !!a && a.length === b.length && a.every((part, i) => part === b[i]);
}
