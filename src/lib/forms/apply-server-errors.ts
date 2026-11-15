import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { ApiError } from "@/lib/api/errors";

/**
 * The backend reports invalid fields with Java property paths (`lines[0].quantity`);
 * react-hook-form names nested fields with dots (`lines.0.quantity`).
 */
export function toFormPath(javaPath: string): string {
  return javaPath.replace(/\[(\d+)\]/g, ".$1");
}

/**
 * Copies a 400 response's field errors onto the form so each message appears under its input.
 * The client validates too, but the server is the source of truth (it may know rules the
 * client doesn't), so its messages must be shown where the user is looking.
 *
 * @param fieldMap optional renames when a form field differs from the API field (`{ itemId: "item" }`)
 * @returns true if at least one field error was applied; false means show a general alert instead
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fieldMap: Record<string, string> = {},
): boolean {
  if (!(error instanceof ApiError) || error.fieldErrors.length === 0) return false;
  for (const { field, message } of error.fieldErrors) {
    let path = toFormPath(field);
    for (const [from, to] of Object.entries(fieldMap)) {
      path = path.replace(new RegExp(`(^|\\.)${from}$`), `$1${to}`);
    }
    setError(path as Path<T>, { type: "server", message });
  }
  return true;
}

/**
 * Business errors (409/422) carry a stable `code` instead of a field path. This maps known codes
 * to the field they're about, so "Item code 'RICE' is already in use" appears under the Code input.
 *
 * @example applyErrorCodes(error, setError, { ITEM_CODE_TAKEN: "code" })
 * @returns true if the code was mapped to a field
 */
export function applyErrorCodes<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  codeToField: Partial<Record<string, Path<T>>>,
): boolean {
  if (!(error instanceof ApiError) || !error.code) return false;
  const field = codeToField[error.code];
  if (!field) return false;
  setError(field, { type: "server", message: error.message });
  return true;
}

/** Both of the above: field errors first, then known business codes. */
export function applyApiErrorToForm<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  codeToField: Partial<Record<string, Path<T>>> = {},
): boolean {
  return applyServerErrors(error, setError) || applyErrorCodes(error, setError, codeToField);
}
