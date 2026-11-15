"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { FormProvider, type FieldValues, type UseFormReturn } from "react-hook-form";
import { MutationError } from "@/components/data";
import { Button, Card, CardBody, CardFooter, useToast } from "@/components/ui";
import { useIdempotencyKey } from "@/hooks/use-idempotency-key";
import { applyServerErrors } from "@/lib/forms/apply-server-errors";
import type { PostingResult } from "../types";
import { QuantityLinesField } from "./quantity-lines-field";

export interface StockOperationFormProps<TValues extends FieldValues, TBody> {
  form: UseFormReturn<TValues>;
  /** Form values -> API body. */
  toRequest: (values: TValues) => TBody;
  /** The mutation's `mutateAsync`. */
  post: (variables: { body: TBody; idempotencyKey: string }) => Promise<PostingResult>;
  submitLabel: string;
  successMessage: string;
  quantityHint?: string;
  /** The kind-specific header fields (locations, reason, note). */
  children: ReactNode;
}

/**
 * Shared shell for every stock-posting form (transfer, waste, adjustment). It owns the parts
 * that must behave identically and correctly everywhere:
 *
 * - one Idempotency-Key per logical submission, so a retry can never post stock twice;
 * - server field errors mapped onto inputs, business errors (e.g. INSUFFICIENT_STOCK) in a banner;
 * - the item lines editor;
 * - after success, navigation to the posted operation, which shows the new balances.
 */
export function StockOperationForm<TValues extends FieldValues, TBody>({
  form,
  toRequest,
  post,
  submitLabel,
  successMessage,
  quantityHint,
  children,
}: StockOperationFormProps<TValues, TBody>) {
  const router = useRouter();
  const toast = useToast();
  const idempotency = useIdempotencyKey();
  const [error, setError] = useState<unknown>(null);

  const onSubmit = form.handleSubmit(async (values) => {
    setError(null);
    const body = toRequest(values);
    try {
      const result = await post({ body, idempotencyKey: idempotency.keyFor(body) });
      idempotency.reset();
      if (result.replayed) {
        toast.info(
          "Already recorded",
          "This operation had already been posted; nothing was posted twice.",
        );
      } else {
        toast.success(successMessage);
      }
      router.push(`/inventory/operations/${result.operation.id}`);
    } catch (caught) {
      applyServerErrors(caught, form.setError);
      setError(caught);
    }
  });

  return (
    <FormProvider {...form}>
      <Card>
        <form onSubmit={onSubmit} noValidate>
          <CardBody className="grid gap-6">
            {error ? <MutationError error={error} /> : null}
            <div className="grid gap-4 md:grid-cols-2">{children}</div>
            <QuantityLinesField quantityHint={quantityHint} />
          </CardBody>
          <CardFooter>
            <Button
              variant="secondary"
              onClick={() => router.back()}
              disabled={form.formState.isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" loading={form.formState.isSubmitting}>
              {submitLabel}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </FormProvider>
  );
}
