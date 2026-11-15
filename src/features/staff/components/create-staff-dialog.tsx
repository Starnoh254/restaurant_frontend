"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { MutationError } from "@/components/data";
import { Button, Dialog, FormField, Input, useToast } from "@/components/ui";
import { applyApiErrorToForm } from "@/lib/forms/apply-server-errors";
import { useCreateStaff } from "../hooks";
import { createStaffSchema, type CreateStaffValues } from "../schemas";
import { RoleCheckboxes } from "./role-fields";

export function CreateStaffDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const createStaff = useCreateStaff();
  const form = useForm<CreateStaffValues>({
    resolver: zodResolver(createStaffSchema),
    defaultValues: { username: "", fullName: "", password: "", roles: [] },
  });
  const { errors } = form.formState;

  const close = () => {
    form.reset();
    createStaff.reset();
    onClose();
  };

  const onSubmit = form.handleSubmit((values) =>
    createStaff.mutate(values, {
      onSuccess: (user) => {
        toast.success(`${user.fullName} can now sign in`, `Username: ${user.username}`);
        close();
      },
      onError: (error) =>
        applyApiErrorToForm(error, form.setError, {
          USERNAME_TAKEN: "username",
          PASSWORD_TOO_SHORT: "password",
          PASSWORD_TOO_LONG: "password",
        }),
    }),
  );

  const hasFieldError = Object.keys(errors).length > 0;

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Add staff member"
      description="They sign in with this username and password and should change the password afterwards."
      size="lg"
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" form="create-staff-form" loading={createStaff.isPending}>
            Add staff member
          </Button>
        </>
      }
    >
      <form
        id="create-staff-form"
        onSubmit={onSubmit}
        noValidate
        className="grid gap-4 md:grid-cols-2"
      >
        {createStaff.error && !hasFieldError ? (
          <div className="md:col-span-2">
            <MutationError error={createStaff.error} />
          </div>
        ) : null}
        <FormField label="Full name" error={errors.fullName?.message} required>
          <Input autoFocus autoComplete="off" {...form.register("fullName")} />
        </FormField>
        <FormField label="Username" error={errors.username?.message} required>
          <Input
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            {...form.register("username")}
          />
        </FormField>
        <FormField
          label="Initial password"
          error={errors.password?.message}
          hint="8 to 72 characters."
          required
          className="md:col-span-2"
        >
          <Input type="password" autoComplete="new-password" {...form.register("password")} />
        </FormField>
        <div className="md:col-span-2">
          <RoleCheckboxes
            idPrefix="create"
            register={form.register("roles")}
            error={errors.roles?.message}
          />
        </div>
      </form>
    </Dialog>
  );
}
