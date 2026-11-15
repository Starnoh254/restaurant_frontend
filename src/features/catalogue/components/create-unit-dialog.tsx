"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { MutationError } from "@/components/data";
import { Button, Dialog, FormField, Input, useToast } from "@/components/ui";
import { applyApiErrorToForm } from "@/lib/forms/apply-server-errors";
import { useCreateUnit } from "../hooks";
import { unitFormSchema, type UnitFormValues } from "../schemas";

/** Creates a PACKAGE unit (bag, crate, tin). Physical units (g, ml, pcs) are fixed by the system. */
export function CreateUnitDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const toast = useToast();
  const createUnit = useCreateUnit();
  const form = useForm<UnitFormValues>({
    resolver: zodResolver(unitFormSchema),
    defaultValues: { code: "", name: "" },
  });
  const { errors } = form.formState;

  const close = () => {
    form.reset();
    createUnit.reset();
    onClose();
  };

  const onSubmit = form.handleSubmit((values) =>
    createUnit.mutate(values, {
      onSuccess: (unit) => {
        toast.success(`Unit "${unit.code}" created`);
        close();
      },
      onError: (error) => applyApiErrorToForm(error, form.setError, { UNIT_CODE_TAKEN: "code" }),
    }),
  );

  const fieldError = errors.code || errors.name;

  return (
    <Dialog
      open={open}
      onClose={close}
      title="New package unit"
      description="Package units like bag or crate differ in size per item; you set the size on each item."
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button type="submit" form="create-unit-form" loading={createUnit.isPending}>
            Create unit
          </Button>
        </>
      }
    >
      <form id="create-unit-form" onSubmit={onSubmit} noValidate className="grid gap-4">
        {createUnit.error && !fieldError ? <MutationError error={createUnit.error} /> : null}
        <FormField
          label="Code"
          error={errors.code?.message}
          hint="Short code used in quantities, e.g. bag"
          required
        >
          <Input autoFocus spellCheck={false} {...form.register("code")} />
        </FormField>
        <FormField label="Name" error={errors.name?.message} required>
          <Input placeholder="e.g. Bag" {...form.register("name")} />
        </FormField>
      </form>
    </Dialog>
  );
}
