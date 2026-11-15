"use client";

import type { UseFormRegisterReturn } from "react-hook-form";
import { Badge, Checkbox } from "@/components/ui";
import { ROLES, type Role } from "@/features/auth";
import { humanizeEnum } from "@/lib/utils/format";

export const ROLE_DESCRIPTIONS: Record<Role, string> = {
  ADMIN: "Full access, including staff and system checks.",
  MANAGER: "Runs the restaurant: catalogue, staff, adjustments and reversals.",
  CASHIER: "Takes orders and payments.",
  KITCHEN: "Prepares orders and records kitchen waste.",
  STORE_OPERATOR: "Moves stock between store and kitchen, records waste.",
};

/** The role checkboxes used by both "create staff" and "edit roles". */
export function RoleCheckboxes({
  register,
  error,
  idPrefix,
}: {
  register: UseFormRegisterReturn;
  error?: string;
  idPrefix: string;
}) {
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-1 text-sm font-medium">
        Roles <span className="text-danger">*</span>
      </legend>
      {ROLES.map((role) => (
        <Checkbox
          key={role}
          id={`${idPrefix}-${role}`}
          value={role}
          label={humanizeEnum(role)}
          description={ROLE_DESCRIPTIONS[role]}
          {...register}
        />
      ))}
      {error && (
        <p role="alert" className="text-danger text-xs">
          {error}
        </p>
      )}
    </fieldset>
  );
}

export function RoleBadges({ roles }: { roles: string[] }) {
  return (
    <div className="flex flex-wrap gap-1">
      {roles.map((role) => (
        <Badge key={role} tone={role === "ADMIN" ? "primary" : "neutral"}>
          {humanizeEnum(role)}
        </Badge>
      ))}
    </div>
  );
}
