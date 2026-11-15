"use client";

import { Check, ChevronsUpDown } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { controlClasses, Spinner } from "@/components/ui";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { cn } from "@/lib/utils/cn";
import { useItems } from "../hooks";
import type { Item } from "../types";

export interface ItemPickerProps {
  value: Item | null;
  onChange: (item: Item | null) => void;
  /** Extra client-side filter, e.g. only stock-tracked items. */
  filter?: (item: Item) => boolean;
  placeholder?: string;
  // Injected by <FormField>:
  id?: string;
  "aria-invalid"?: boolean;
  "aria-describedby"?: string;
}

/**
 * Searchable item selector (an ARIA "combobox"). Searches the backend as you type, so it works
 * with thousands of items, unlike a <select> that would have to load them all.
 *
 * Keyboard: ↓/↑ move, Enter selects, Escape closes.
 */
export function ItemPicker({
  value,
  onChange,
  filter,
  placeholder = "Search items…",
  ...a11y
}: ItemPickerProps) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [highlight, setHighlight] = useState(0);
  const search = useDebouncedValue(text, 250);

  const items = useItems(
    { q: search || undefined, active: true, size: 10, sort: "name,asc" },
    { enabled: open },
  );
  const options = (items.data?.content ?? []).filter((item) => !filter || filter(item));

  const select = (item: Item) => {
    onChange(item);
    setOpen(false);
    setText("");
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setHighlight((index) => Math.min(index + 1, options.length - 1));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlight((index) => Math.max(index - 1, 0));
    } else if (event.key === "Enter" && open) {
      event.preventDefault(); // don't submit the surrounding form
      const option = options[highlight];
      if (option) select(option);
    } else if (event.key === "Escape") {
      setOpen(false);
    }
  };

  const activeOption = open ? options[highlight] : undefined;

  return (
    <div className="relative">
      <input
        {...a11y}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={activeOption ? `${listId}-${activeOption.id}` : undefined}
        autoComplete="off"
        placeholder={value ? value.name : placeholder}
        value={open ? text : (value?.name ?? "")}
        onChange={(event) => {
          setText(event.target.value);
          setHighlight(0);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        className={cn(controlClasses, "h-10 pr-9")}
      />
      <ChevronsUpDown
        aria-hidden
        className="text-fg-muted pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2"
      />

      {open && (
        <ul
          id={listId}
          role="listbox"
          className="border-border bg-surface absolute z-20 mt-1 max-h-64 w-full overflow-y-auto rounded-lg border py-1 shadow-lg"
        >
          {items.isFetching && options.length === 0 && (
            <li className="text-fg-muted flex items-center gap-2 px-3 py-2 text-sm">
              <Spinner size="sm" /> Searching…
            </li>
          )}
          {!items.isFetching && options.length === 0 && (
            <li className="text-fg-muted px-3 py-2 text-sm">No matching items</li>
          )}
          {options.map((item, index) => (
            <li
              key={item.id}
              id={`${listId}-${item.id}`}
              role="option"
              aria-selected={value?.id === item.id}
              // mousedown (not click) fires before the input's blur closes the list.
              onMouseDown={(event) => {
                event.preventDefault();
                select(item);
              }}
              onMouseEnter={() => setHighlight(index)}
              className={cn(
                "flex cursor-pointer items-center justify-between gap-2 px-3 py-2 text-sm",
                index === highlight && "bg-surface-muted",
              )}
            >
              <span>
                {item.name}
                {item.code && <span className="text-fg-muted ml-2 text-xs">{item.code}</span>}
              </span>
              {value?.id === item.id && <Check aria-hidden className="text-primary h-4 w-4" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
