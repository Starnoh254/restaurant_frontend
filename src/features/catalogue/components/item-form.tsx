"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { MutationError } from "@/components/data";
import {
  Button,
  Card,
  CardBody,
  CardFooter,
  Checkbox,
  FormField,
  Input,
  Select,
} from "@/components/ui";
import { applyApiErrorToForm } from "@/lib/forms/apply-server-errors";
import { useUnits } from "../hooks";
import { baseUnitCandidates, DIMENSION_LABELS, ITEM_TYPE_INFO } from "../rules";
import { itemFormSchema, toItemRequest, type ItemFormValues } from "../schemas";
import { ITEM_TYPES, type Item, type ItemRequest } from "../types";

const TYPE_OPTIONS = ITEM_TYPES.map((type) => ({ value: type, label: ITEM_TYPE_INFO[type].label }));

/** Backend business-error codes that belong to a specific input. */
const CODE_TO_FIELD = {
  ITEM_CODE_TAKEN: "code",
  BASE_UNIT_REQUIRED: "baseUnit",
  BASE_UNIT_IS_PACKAGE: "baseUnit",
  BASE_UNIT_LOCKED: "baseUnit",
  BASE_UNIT_HAS_CONVERSIONS: "baseUnit",
  STOCK_TRACKING_LOCKED: "stockTracked",
  ITEM_TYPE_NOT_STOCKABLE: "stockTracked",
} as const;

export interface ItemFormProps {
  /** Existing item when editing; omit to create. */
  item?: Item;
  submitLabel: string;
  /** Return the mutation promise (`mutation.mutateAsync`); errors are shown by the form. */
  onSubmit: (request: ItemRequest) => Promise<unknown>;
  onCancel?: () => void;
}

/** One form for both "create item" and "edit item". */
export function ItemForm({ item, submitLabel, onSubmit, onCancel }: ItemFormProps) {
  const units = useUnits();
  const [submitError, setSubmitError] = useState<unknown>(null);

  const form = useForm<ItemFormValues>({
    resolver: zodResolver(itemFormSchema),
    defaultValues: {
      name: item?.name ?? "",
      code: item?.code ?? "",
      itemType: item?.itemType ?? "RAW_INGREDIENT",
      stockTracked: item?.stockTracked ?? true,
      baseUnit: item?.baseUnit ?? "",
    },
  });
  const { errors, isSubmitting } = form.formState;
  // useWatch (not form.watch) so only this component re-renders and React Compiler can optimise it.
  const itemType = useWatch({ control: form.control, name: "itemType" });
  const stockTracked = useWatch({ control: form.control, name: "stockTracked" });
  const typeInfo = ITEM_TYPE_INFO[itemType];

  const unitOptions = baseUnitCandidates(units.data ?? []).map((unit) => ({
    value: unit.code,
    label: `${unit.name} (${unit.code}) · ${DIMENSION_LABELS[unit.dimension]}`,
  }));

  const submit = form.handleSubmit(async (values) => {
    setSubmitError(null);
    try {
      await onSubmit(toItemRequest(values));
    } catch (error) {
      if (!applyApiErrorToForm(error, form.setError, CODE_TO_FIELD)) setSubmitError(error);
    }
  });

  const typeField = form.register("itemType");

  return (
    <Card>
      <form onSubmit={submit} noValidate>
        <CardBody className="grid gap-5 md:grid-cols-2">
          {submitError ? (
            <div className="md:col-span-2">
              <MutationError error={submitError} />
            </div>
          ) : null}

          <FormField label="Name" error={errors.name?.message} required>
            <Input placeholder="e.g. Basmati rice" {...form.register("name")} />
          </FormField>

          <FormField
            label="Code"
            error={errors.code?.message}
            hint="Optional short code, e.g. RICE-BAS."
          >
            <Input autoCapitalize="characters" spellCheck={false} {...form.register("code")} />
          </FormField>

          <FormField
            label="Type"
            error={errors.itemType?.message}
            hint={typeInfo.description}
            required
          >
            <Select
              options={TYPE_OPTIONS}
              {...typeField}
              onChange={(event) => {
                void typeField.onChange(event);
                // Apply the type's default tracking (ItemType.trackedByDefault) whenever the type changes.
                const info = ITEM_TYPE_INFO[event.target.value as ItemFormValues["itemType"]];
                form.setValue("stockTracked", info.trackedByDefault, { shouldValidate: true });
              }}
            />
          </FormField>

          <FormField
            label="Base unit"
            error={errors.baseUnit?.message}
            hint="All stock of this item is recorded in this unit. It can't change once stock has moved."
            required={stockTracked}
          >
            <Select
              options={unitOptions}
              placeholder={units.isPending ? "Loading units…" : "No unit"}
              {...form.register("baseUnit")}
            />
          </FormField>

          <div className="grid gap-1 md:col-span-2">
            <Checkbox
              label="Track stock for this item"
              description={
                typeInfo.stockable
                  ? "Stock levels and movements are recorded for tracked items."
                  : `${typeInfo.label} items are never stock-tracked.`
              }
              disabled={!typeInfo.stockable}
              {...form.register("stockTracked")}
            />
            {errors.stockTracked?.message && (
              <p role="alert" className="text-danger text-xs">
                {errors.stockTracked.message}
              </p>
            )}
          </div>
        </CardBody>
        <CardFooter>
          {onCancel && (
            <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
              Cancel
            </Button>
          )}
          <Button type="submit" loading={isSubmitting}>
            {submitLabel}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
