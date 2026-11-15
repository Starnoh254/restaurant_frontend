import { describe, expect, it } from "vitest";
import { hasPermission } from "./permissions";
import { DEFAULT_AFTER_LOGIN, safeNextPath } from "./redirect";

describe("hasPermission (mirrors the backend's @PreAuthorize rules)", () => {
  const as = (...roles: string[]) => ({ roles });

  it("grants by any matching role", () => {
    expect(hasPermission(as("CASHIER", "MANAGER"), "catalogue:edit")).toBe(true);
    expect(hasPermission(as("KITCHEN"), "inventory:waste")).toBe(true);
    expect(hasPermission(as("STORE_OPERATOR"), "inventory:transfer")).toBe(true);
  });

  it("denies everything else", () => {
    expect(hasPermission(as("KITCHEN"), "inventory:transfer")).toBe(false);
    expect(hasPermission(as("MANAGER"), "inventory:ledger-check")).toBe(false);
    expect(hasPermission(as("CASHIER"), "staff:manage")).toBe(false);
    expect(hasPermission(null, "inventory:waste")).toBe(false);
  });
});

describe("safeNextPath (open-redirect protection)", () => {
  it("keeps same-site paths", () => {
    expect(safeNextPath("/inventory/stock?low=true")).toBe("/inventory/stock?low=true");
  });

  it.each([
    null,
    "",
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "javascript:alert(1)",
    "/login",
  ])("falls back to the dashboard for %s", (next) => {
    expect(safeNextPath(next)).toBe(DEFAULT_AFTER_LOGIN);
  });
});
