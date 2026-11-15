import type { Id } from "@/lib/api/types";

/** Mirrors RoleCode.java. */
export const ROLES = ["ADMIN", "MANAGER", "CASHIER", "KITCHEN", "STORE_OPERATOR"] as const;
export type Role = (typeof ROLES)[number];

/** Mirrors StaffResponse.java. Returned by /auth/login, /auth/me and the staff endpoints. */
export interface StaffUser {
  id: Id;
  username: string;
  fullName: string;
  active: boolean;
  /** Plain role codes, e.g. ["MANAGER"]. Typed as string[] because the backend may add roles. */
  roles: string[];
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface PasswordChangeRequest {
  currentPassword: string;
  newPassword: string;
}
