/**
 * Display formatting. The backend stores and sends UTC and plain numbers; turning them into
 * local, human-friendly text is purely a presentation concern and lives here.
 */

const LOCALE = undefined; // the browser's locale

const dateTimeFormat = new Intl.DateTimeFormat(LOCALE, { dateStyle: "medium", timeStyle: "short" });
const quantityFormat = new Intl.NumberFormat(LOCALE, { maximumFractionDigits: 4 });

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : dateTimeFormat.format(date);
}

export function formatQuantity(value: number | null | undefined, unit?: string | null): string {
  if (value === null || value === undefined) return "—";
  const text = quantityFormat.format(value);
  return unit ? `${text} ${unit}` : text;
}

/** Signed quantity for ledger rows: `+2 kg`, `−500 g`. */
export function formatDelta(value: number, unit?: string | null): string {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${formatQuantity(Math.abs(value), unit)}`;
}

/** `RAW_INGREDIENT` -> `Raw ingredient`. Used as a fallback when no explicit label exists. */
export function humanizeEnum(value: string | null | undefined): string {
  if (!value) return "—";
  const words = value.toLowerCase().split("_");
  return [words[0].charAt(0).toUpperCase() + words[0].slice(1), ...words.slice(1)].join(" ");
}

/** First letters of the first two words: `Jane Wanjiru` -> `JW`. */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}
