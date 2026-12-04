"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Alert, FormField, PageHeader, Select, Textarea } from "@/components/ui";
import { RequirePermission } from "@/features/auth";
import { LocationSelect } from "../components/location-select";
import { StockOperationForm } from "../components/stock-operation-form";
import { useAdjustStock } from "../hooks";
import { ADJUSTMENT_REASON_LABELS } from "../labels";
import {
  adjustmentSchema,
  emptyLine,
  toAdjustmentRequest,
  type AdjustmentValues,
} from "../schemas";
import { ADJUSTMENT_REASONS } from "../types";
import { adjustmentHelp } from "../help";

const REASONS = ADJUSTMENT_REASONS.map((reason) => ({
  value: reason,
  label: ADJUSTMENT_REASON_LABELS[reason],
}));

export function AdjustmentScreen() {
  const adjust = useAdjustStock();
  const form = useForm<AdjustmentValues>({
    resolver: zodResolver(adjustmentSchema),
    defaultValues: {
      location: "MAIN_STORE",
      reason: "OPENING_BALANCE",
      note: "",
      lines: [emptyLine()],
    },
  });
  const { errors } = form.formState;

  return (
    <>
      <PageHeader
        help={adjustmentHelp}
        title="Adjust stock"
        description="Correct stock levels directly. Every adjustment is audited."
      />
      <RequirePermission permission="inventory:adjust">
        <div className="grid gap-4">
          <Alert tone="warning" title="Prefer a reversal for mistakes">
            If a single transfer or waste entry was wrong, open it from Movements and reverse it
            instead. Adjust only for opening balances, found stock, or corrections that can&apos;t
            be reversed as a whole.
          </Alert>
          <StockOperationForm
            form={form}
            toRequest={toAdjustmentRequest}
            post={adjust.mutateAsync}
            submitLabel="Post adjustment"
            successMessage="Adjustment posted"
            quantityHint="Positive adds stock, negative removes it"
          >
            <FormField label="Location" error={errors.location?.message} required>
              <LocationSelect {...form.register("location")} />
            </FormField>
            <FormField label="Reason" error={errors.reason?.message} required>
              <Select options={REASONS} {...form.register("reason")} />
            </FormField>
            <FormField label="Note" error={errors.note?.message} required className="md:col-span-2">
              <Textarea
                rows={2}
                placeholder="Why is this adjustment needed?"
                {...form.register("note")}
              />
            </FormField>
          </StockOperationForm>
        </div>
      </RequirePermission>
    </>
  );
}
