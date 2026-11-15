import { Badge } from "@/components/ui";
import { formatDelta } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";
import { operationTypeInfo } from "../labels";

export function OperationTypeBadge({ type }: { type: string }) {
  const info = operationTypeInfo(type);
  return <Badge tone={info.tone}>{info.label}</Badge>;
}

/** Signed quantity coloured green (stock in) or red (stock out). */
export function QuantityDelta({ value, unit }: { value: number; unit: string }) {
  const tone = value > 0 ? "text-success" : value < 0 ? "text-danger" : "text-fg-muted";
  return (
    <span className={cn("font-medium whitespace-nowrap tabular-nums", tone)}>
      {formatDelta(value, unit)}
    </span>
  );
}
