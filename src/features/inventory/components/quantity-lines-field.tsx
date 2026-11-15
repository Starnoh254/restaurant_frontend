"use client";

import { Plus, Trash2 } from "lucide-react";
import { Controller, useFieldArray, useFormContext, useWatch } from "react-hook-form";
import { Button, FormField, Input, Select } from "@/components/ui";
import { ItemPicker, quantityUnitsFor, useUnits, type Item } from "@/features/catalogue";
import { emptyLine, type LineValues } from "../schemas";

interface LinesForm {
  lines: LineValues[];
}

export interface QuantityLinesFieldProps {
  /** Help text for the quantity column, e.g. "Use a negative number to remove stock". */
  quantityHint?: string;
}

/**
 * The "items and quantities" table shared by transfer, waste and adjustment forms.
 * Must be rendered inside a react-hook-form <FormProvider> whose values have `lines`.
 *
 * Each line: item (searchable) + quantity + unit. The unit list depends on the chosen item
 * (its base unit, same-dimension units and its own conversions), and resets when the item changes.
 */
export function QuantityLinesField({ quantityHint }: QuantityLinesFieldProps) {
  const { control, register, setValue, formState } = useFormContext<LinesForm>();
  const { fields, append, remove } = useFieldArray({ control, name: "lines" });
  const lines = useWatch({ control, name: "lines" });
  const units = useUnits();
  const linesError = formState.errors.lines;

  return (
    <fieldset className="grid gap-3">
      <legend className="text-fg mb-1 text-sm font-medium">Items</legend>

      {fields.map((field, index) => {
        const lineErrors = linesError?.[index];
        const item = lines?.[index]?.item ?? null;
        const unitOptions = item
          ? quantityUnitsFor(item, units.data ?? []).map((code) => ({ value: code, label: code }))
          : [];

        return (
          <div
            key={field.id}
            className="border-border bg-surface-muted/40 grid items-start gap-3 rounded-lg border p-3 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_8rem_auto]"
          >
            <FormField label="Item" error={lineErrors?.item?.message} required>
              <Controller
                control={control}
                name={`lines.${index}.item`}
                render={({ field: { value, onChange } }) => (
                  <ItemPicker
                    value={value}
                    filter={(candidate: Item) => candidate.stockTracked}
                    onChange={(picked) => {
                      onChange(picked);
                      // Default to the base unit; the previous item's unit may not apply.
                      setValue(`lines.${index}.unit`, picked?.baseUnit ?? "", {
                        shouldValidate: formState.isSubmitted,
                      });
                    }}
                  />
                )}
              />
            </FormField>
            <FormField
              label="Quantity"
              error={lineErrors?.quantity?.message}
              hint={index === 0 ? quantityHint : undefined}
              required
            >
              <Input
                inputMode="decimal"
                autoComplete="off"
                {...register(`lines.${index}.quantity`)}
              />
            </FormField>
            <FormField label="Unit" error={lineErrors?.unit?.message} required>
              <Select
                options={unitOptions}
                placeholder={item ? "Unit" : "—"}
                {...register(`lines.${index}.unit`)}
              />
            </FormField>
            <Button
              variant="ghost"
              size="icon"
              className="md:mt-6"
              aria-label={`Remove line ${index + 1}`}
              disabled={fields.length === 1}
              onClick={() => remove(index)}
            >
              <Trash2 aria-hidden className="h-4 w-4" />
            </Button>
          </div>
        );
      })}

      {linesError?.root?.message || linesError?.message ? (
        <p role="alert" className="text-danger text-xs">
          {linesError.root?.message ?? linesError.message}
        </p>
      ) : null}

      <Button
        variant="secondary"
        size="sm"
        className="w-fit"
        icon={<Plus aria-hidden className="h-4 w-4" />}
        onClick={() => append(emptyLine())}
      >
        Add item
      </Button>
    </fieldset>
  );
}
