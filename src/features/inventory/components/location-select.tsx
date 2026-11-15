"use client";

import { Select, type SelectProps } from "@/components/ui";
import { useLocations } from "../hooks";

/** <Select> pre-filled with stock locations (Main store, Kitchen...). */
export function LocationSelect({
  placeholder = "Select location",
  ...props
}: Omit<SelectProps, "options">) {
  const locations = useLocations();
  const options = (locations.data ?? []).map((location) => ({
    value: location.code,
    label: location.name,
  }));
  return (
    <Select
      options={options}
      placeholder={locations.isPending ? "Loading…" : placeholder}
      {...props}
    />
  );
}

/** Display name for a location code, falling back to the code itself. */
export function useLocationName() {
  const locations = useLocations();
  return (code: string) => locations.data?.find((location) => location.code === code)?.name ?? code;
}
