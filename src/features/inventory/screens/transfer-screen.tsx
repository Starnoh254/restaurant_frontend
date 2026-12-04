"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { FormField, PageHeader, Textarea } from "@/components/ui";
import { RequirePermission } from "@/features/auth";
import { LocationSelect } from "../components/location-select";
import { StockOperationForm } from "../components/stock-operation-form";
import { useTransfer } from "../hooks";
import { emptyLine, toTransferRequest, transferSchema, type TransferValues } from "../schemas";
import { transferHelp } from "../help";

export function TransferScreen() {
  const transfer = useTransfer();
  const form = useForm<TransferValues>({
    resolver: zodResolver(transferSchema),
    defaultValues: {
      fromLocation: "MAIN_STORE",
      toLocation: "KITCHEN",
      note: "",
      lines: [emptyLine()],
    },
  });
  const { errors } = form.formState;

  return (
    <>
      <PageHeader
        help={transferHelp}
        title="Transfer stock"
        description="Move stock between locations, e.g. from the main store to the kitchen."
      />
      <RequirePermission permission="inventory:transfer">
        <StockOperationForm
          form={form}
          toRequest={toTransferRequest}
          post={transfer.mutateAsync}
          submitLabel="Post transfer"
          successMessage="Transfer posted"
        >
          <FormField label="From" error={errors.fromLocation?.message} required>
            <LocationSelect {...form.register("fromLocation")} />
          </FormField>
          <FormField label="To" error={errors.toLocation?.message} required>
            <LocationSelect {...form.register("toLocation")} />
          </FormField>
          <FormField label="Note" error={errors.note?.message} className="md:col-span-2">
            <Textarea rows={2} placeholder="Optional" {...form.register("note")} />
          </FormField>
        </StockOperationForm>
      </RequirePermission>
    </>
  );
}
