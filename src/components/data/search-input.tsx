"use client";

import { Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui";

const DEBOUNCE_MS = 300;

export interface SearchInputProps {
  /** The committed value (usually from the URL). */
  value: string;
  /** Called with the text after typing pauses, so "chicken" makes one request, not seven. */
  onSearch: (value: string) => void;
  placeholder?: string;
  label?: string;
}

export function SearchInput({
  value,
  onSearch,
  placeholder = "Search…",
  label = "Search",
}: SearchInputProps) {
  const [text, setText] = useState(value);
  const [committed, setCommitted] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // The URL changed from outside (back button, "Clear filters"): show the new value.
  // Adjusting state during render is React's recommended alternative to a syncing effect.
  if (value !== committed) {
    setCommitted(value);
    setText(value);
  }

  // Cancel a pending search if the component unmounts mid-typing.
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <div className="relative w-full sm:max-w-xs">
      <Search
        aria-hidden
        className="text-fg-muted pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2"
      />
      <Input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={text}
        maxLength={100}
        onChange={(event) => {
          const next = event.target.value;
          setText(next);
          clearTimeout(timer.current);
          timer.current = setTimeout(() => onSearch(next.trim()), DEBOUNCE_MS);
        }}
        className="pl-9"
      />
    </div>
  );
}
