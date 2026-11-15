"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { MutationError } from "@/components/data";
import { Button, Dialog, useToast } from "@/components/ui";
import type { StaffUser } from "@/features/auth";
import { useUpdateRoles } from "../hooks";
import { rolesSchema, type RolesValues } from "../schemas";
import { RoleCheckboxes } from "./role-fields";

/** Mounted only while open, so its form always starts from the selected user's current roles. */
export function EditRolesDialog({ user, onClose }: { user: StaffUser; onClose: () => void }) {
  const toast = useToast();
  const updateRoles = useUpdateRoles();
  const form = useForm<RolesValues>({
    resolver: zodResolver(rolesSchema),
    defaultValues: { roles: user.roles as RolesValues["roles"] },
  });

  const onSubmit = form.handleSubmit((values) =>
    updateRoles.mutate(
      { id: user.id, roles: values.roles },
      {
        onSuccess: () => {
          toast.success(`Roles updated for ${user.fullName}`);
          onClose();
        },
      },
    ),
  );

  return (
    <Dialog
      open
      onClose={onClose}
      title={`Roles for ${user.fullName}`}
      description="Only administrators can grant or remove the Admin role."
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="edit-roles-form" loading={updateRoles.isPending}>
            Save roles
          </Button>
        </>
      }
    >
      <form id="edit-roles-form" onSubmit={onSubmit} noValidate className="grid gap-4">
        <MutationError error={updateRoles.error} />
        <RoleCheckboxes
          idPrefix={`roles-${user.id}`}
          register={form.register("roles")}
          error={form.formState.errors.roles?.message}
        />
      </form>
    </Dialog>
  );
}
