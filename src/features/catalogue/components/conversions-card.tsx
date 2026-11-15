"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Plus, Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { MutationError } from "@/components/data";
import {
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  FormField,
  Input,
  Select,
  useToast,
} from "@/components/ui";
import { usePermission } from "@/features/auth";
import { applyApiErrorToForm } from "@/lib/forms/apply-server-errors";
import { formatQuantity } from "@/lib/utils/format";
import { useRemoveConversion, useSetConversion, useUnits } from "../hooks";
import { conversionCandidates } from "../rules";
import { conversionFormSchema, type ConversionFormValues } from "../schemas";
import type { Item } from "../types";

/**
 * Item-specific unit conversions: "1 bag = 25000 g". Needed for packages (bag, crate) and for
 * crossing dimensions (pieces <-> grams). Same-dimension units (kg <-> g) convert automatically.
 */
export function ConversionsCard({ item }: { item: Item }) {
  const canEdit = usePermission("catalogue:edit");
  const units = useUnits();
  const setConversion = useSetConversion(item.id);
  const removeConversion = useRemoveConversion(item.id);
  const toast = useToast();

  const form = useForm<ConversionFormValues>({
    resolver: zodResolver(conversionFormSchema),
    defaultValues: { unit: "", factorToBase: "" },
  });
  const { errors } = form.formState;

  const options = conversionCandidates(item, units.data ?? []).map((unit) => ({
    value: unit.code,
    label: `${unit.name} (${unit.code})`,
  }));

  const onSubmit = form.handleSubmit((values) =>
    setConversion.mutate(
      { unit: values.unit, factorToBase: Number(values.factorToBase) },
      {
        onSuccess: () => {
          toast.success("Conversion saved");
          form.reset();
        },
        onError: (error) =>
          applyApiErrorToForm(error, form.setError, {
            CONVERSION_NOT_NEEDED: "unit",
            INVALID_FACTOR: "factorToBase",
          }),
      },
    ),
  );

  if (!item.baseUnit) {
    return (
      <Card>
        <CardHeader title="Unit conversions" />
        <EmptyState
          title="No base unit"
          description="Set a base unit for this item before defining conversions."
        />
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader
        title="Unit conversions"
        description={`How other units convert to ${item.baseUnit} for this item.`}
      />
      <CardBody className="grid gap-5">
        {item.conversions.length === 0 ? (
          <p className="text-fg-muted text-sm">
            No conversions. Same-dimension units (e.g. kg ↔ g) convert automatically.
          </p>
        ) : (
          <ul className="divide-border border-border divide-y rounded-lg border">
            {item.conversions.map((conversion) => (
              <li
                key={conversion.unit}
                className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm"
              >
                <span>
                  1 <strong>{conversion.unit}</strong> ={" "}
                  {formatQuantity(conversion.factorToBase, item.baseUnit)}
                </span>
                {canEdit && (
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${conversion.unit} conversion`}
                    disabled={removeConversion.isPending}
                    onClick={() =>
                      removeConversion.mutate(conversion.unit, {
                        onSuccess: () => toast.success(`Removed ${conversion.unit} conversion`),
                        onError: (error) =>
                          toast.error("Couldn't remove conversion", error.message),
                      })
                    }
                  >
                    <Trash2 aria-hidden className="text-danger h-4 w-4" />
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}

        {canEdit && (
          <form onSubmit={onSubmit} noValidate className="grid gap-3">
            {setConversion.error && !errors.unit && !errors.factorToBase ? (
              <MutationError error={setConversion.error} />
            ) : null}
            <div className="grid items-start gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <FormField label="Unit" error={errors.unit?.message}>
                <Select options={options} placeholder="Select unit" {...form.register("unit")} />
              </FormField>
              <FormField label={`Equals (${item.baseUnit})`} error={errors.factorToBase?.message}>
                <Input
                  inputMode="decimal"
                  placeholder="e.g. 25000"
                  {...form.register("factorToBase")}
                />
              </FormField>
              <Button
                type="submit"
                variant="secondary"
                className="sm:mt-6"
                loading={setConversion.isPending}
                icon={<Plus aria-hidden className="h-4 w-4" />}
              >
                Save
              </Button>
            </div>
          </form>
        )}
      </CardBody>
    </Card>
  );
}
