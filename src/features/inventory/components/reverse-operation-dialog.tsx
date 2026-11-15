"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { MutationError } from "@/components/data";
import { Button, Dialog, FormField, Textarea, useToast } from "@/components/ui";
import { useIdempotencyKey } from "@/hooks/use-idempotency-key";
import { applyServerErrors } from "@/lib/forms/apply-server-errors";
import { useReverseOperation } from "../hooks";
import { reversalSchema, type ReversalValues } from "../schemas";

/** Posts the exact opposite of an operation. The original stays in the ledger, linked to its reversal. */
export function ReverseOperationDialog({
  operationId,
  open,
  onClose,
}: {
  operationId: string;
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const toast = useToast();
  const reverse = useReverseOperation(operationId);
  const idempotency = useIdempotencyKey();
  const form = useForm<ReversalValues>({
    resolver: zodResolver(reversalSchema),
    defaultValues: { note: "" },
  });

  const close = () => {
    form.reset();
    reverse.reset();
    onClose();
  };

  const onSubmit = form.handleSubmit((values) => {
    const body = { note: values.note.trim() };
    reverse.mutate(
      { body, idempotencyKey: idempotency.keyFor(body) },
      {
        onSuccess: (result) => {
          idempotency.reset();
          toast.success("Operation reversed");
          close();
          router.push(`/inventory/operations/${result.operation.id}`);
        },
        onError: (error) => applyServerErrors(error, form.setError),
      },
    );
  });

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Reverse this operation?"
      description="Every movement is undone by an opposite movement. Nothing is deleted; both stay in the ledger."
      footer={
        <>
          <Button variant="secondary" onClick={close}>
            Cancel
          </Button>
          <Button variant="danger" type="submit" form="reverse-form" loading={reverse.isPending}>
            Reverse operation
          </Button>
        </>
      }
    >
      <form id="reverse-form" onSubmit={onSubmit} noValidate className="grid gap-4">
        {reverse.error && !form.formState.errors.note ? (
          <MutationError error={reverse.error} />
        ) : null}
        <FormField label="Reason for reversal" error={form.formState.errors.note?.message} required>
          <Textarea
            autoFocus
            placeholder="e.g. Entered the wrong quantity"
            {...form.register("note")}
          />
        </FormField>
      </form>
    </Dialog>
  );
}
