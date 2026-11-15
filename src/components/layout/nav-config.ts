import {
  ArrowLeftRight,
  History,
  LayoutDashboard,
  Package,
  Ruler,
  ShieldCheck,
  SlidersHorizontal,
  Trash2,
  Users,
  Warehouse,
  type LucideIcon,
} from "lucide-react";
import type { Permission } from "@/features/auth";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Hidden from users without this permission. Omit for "every signed-in user". */
  permission?: Permission;
}

export interface NavSection {
  title?: string;
  items: NavItem[];
}

/**
 * The sidebar, as data. To add a screen to the menu, add one line here.
 */
export const NAV_SECTIONS: NavSection[] = [
  { items: [{ label: "Dashboard", href: "/dashboard", icon: LayoutDashboard }] },
  {
    title: "Inventory",
    items: [
      { label: "Stock levels", href: "/inventory/stock", icon: Warehouse },
      { label: "Movements", href: "/inventory/movements", icon: History },
      {
        label: "Transfer",
        href: "/inventory/transfer",
        icon: ArrowLeftRight,
        permission: "inventory:transfer",
      },
      {
        label: "Record waste",
        href: "/inventory/waste",
        icon: Trash2,
        permission: "inventory:waste",
      },
      {
        label: "Adjust stock",
        href: "/inventory/adjust",
        icon: SlidersHorizontal,
        permission: "inventory:adjust",
      },
      {
        label: "Ledger check",
        href: "/inventory/ledger-check",
        icon: ShieldCheck,
        permission: "inventory:ledger-check",
      },
    ],
  },
  {
    title: "Catalogue",
    items: [
      { label: "Items", href: "/catalogue/items", icon: Package },
      { label: "Units", href: "/catalogue/units", icon: Ruler },
    ],
  },
  {
    title: "Administration",
    items: [{ label: "Staff", href: "/staff", icon: Users, permission: "staff:manage" }],
  },
];
