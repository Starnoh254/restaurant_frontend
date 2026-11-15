import type { Role, StaffUser } from "./types";

/**
 * What each role may do, mirroring the backend's @PreAuthorize rules.
 *
 * IMPORTANT: this only decides what the UI *shows*. The backend enforces every rule again and
 * returns 403 if the UI is wrong or bypassed. Never treat this as security.
 *
 * Keeping it as one table (instead of `roles.includes("ADMIN")` scattered across components)
 * means a rule change on the backend is a one-line change here.
 */
export const PERMISSIONS = {
  "catalogue:edit": ["ADMIN", "MANAGER"],
  "staff:manage": ["ADMIN", "MANAGER"],
  "inventory:transfer": ["ADMIN", "MANAGER", "STORE_OPERATOR"],
  "inventory:waste": ["ADMIN", "MANAGER", "STORE_OPERATOR", "KITCHEN"],
  "inventory:adjust": ["ADMIN", "MANAGER"],
  "inventory:reverse": ["ADMIN", "MANAGER"],
  "inventory:configure": ["ADMIN", "MANAGER"],
  "inventory:ledger-check": ["ADMIN"],
} as const satisfies Record<string, readonly Role[]>;

export type Permission = keyof typeof PERMISSIONS;

export function hasPermission(
  user: Pick<StaffUser, "roles"> | null | undefined,
  permission: Permission,
): boolean {
  if (!user) return false;
  const allowed: readonly string[] = PERMISSIONS[permission];
  return user.roles.some((role) => allowed.includes(role));
}
