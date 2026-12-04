"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch } from "react-hook-form";
import { FormField, PageHeader, Select, Textarea } from "@/components/ui";
import { RequirePermission } from "@/features/auth";
import { LocationSelect } from "../components/location-select";
import { StockOperationForm } from "../components/stock-operation-form";
import { useRecordWaste } from "../hooks";
import { WASTE_REASON_LABELS } from "../labels";
import { emptyLine, toWasteRequest, wasteSchema, type WasteValues } from "../schemas";
import { WASTE_REASONS } from "../types";
import { wasteHelp } from "../help";

const REASONS = WASTE_REASONS.map((reason) => ({
  value: reason,
  label: WASTE_REASON_LABELS[reason],
}));

export function WasteScreen() {
  const recordWaste = useRecordWaste();
  const form = useForm<WasteValues>({
    resolver: zodResolver(wasteSchema),
    defaultValues: { location: "KITCHEN", reason: "SPOILED", note: "", lines: [emptyLine()] },
  });
  const { errors } = form.formState;
  const reason = useWatch({ control: form.control, name: "reason" });

  return (
    <>
      <PageHeader
        help={wasteHelp}
        title="Record waste"
        description="Stock that was thrown away: spoiled, expired, damaged or lost in preparation."
      />
      <RequirePermission permission="inventory:waste">
        <StockOperationForm
          form={form}
          toRequest={toWasteRequest}
          post={recordWaste.mutateAsync}
          submitLabel="Record waste"
          successMessage="Waste recorded"
          quantityHint="Amount thrown away"
        >
          <FormField label="Location" error={errors.location?.message} required>
            <LocationSelect {...form.register("location")} />
          </FormField>
          <FormField label="Reason" error={errors.reason?.message} required>
            <Select options={REASONS} {...form.register("reason")} />
          </FormField>
          <FormField
            label="Note"
            error={errors.note?.message}
            required={reason === "OTHER"}
            className="md:col-span-2"
          >
            <Textarea
              rows={2}
              placeholder={reason === "OTHER" ? "What happened?" : "Optional"}
              {...form.register("note")}
            />
          </FormField>
        </StockOperationForm>
      </RequirePermission>
    </>
  );
}
