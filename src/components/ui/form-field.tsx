"use client";

import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export function Label({
  htmlFor,
  children,
  required,
}: {
  htmlFor?: string;
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className="text-fg text-sm font-medium">
      {children}
      {required && (
        <span aria-hidden className="text-danger ml-0.5">
          *
        </span>
      )}
    </label>
  );
}

interface ControlA11yProps {
  id?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
  required?: boolean;
}

export interface FormFieldProps {
  label: ReactNode;
  /** The single control: <Input>, <Select>, <Textarea>... */
  children: ReactElement<ControlA11yProps>;
  error?: string;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
}

/**
 * Label + control + hint/error, wired for accessibility automatically:
 * the label's `for`, `aria-invalid` and `aria-describedby` are injected into the child, so every
 * form in the app gets them right without repeating the boilerplate.
 *
 * @example
 * <FormField label="Name" error={errors.name?.message} required>
 *   <Input {...register("name")} />
 * </FormField>
 */
export function FormField({ label, children, error, hint, required, className }: FormFieldProps) {
  const generatedId = useId();
  const id = (isValidElement(children) && children.props.id) || generatedId;
  const messageId = `${id}-message`;
  const message = error ?? hint;

  const control = isValidElement(children)
    ? cloneElement(children, {
        id,
        required,
        "aria-invalid": error ? true : undefined,
        "aria-describedby": message ? messageId : undefined,
      })
    : children;

  return (
    <div className={cn("grid gap-1.5", className)}>
      <Label htmlFor={id} required={required}>
        {label}
      </Label>
      {control}
      {message && (
        <p
          id={messageId}
          className={cn("text-xs", error ? "text-danger" : "text-fg-muted")}
          role={error ? "alert" : undefined}
        >
          {message}
        </p>
      )}
    </div>
  );
}
