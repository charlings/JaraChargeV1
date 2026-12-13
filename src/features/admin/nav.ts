import type { AdminRole } from "@/lib/auth";

export type AdminNavIcon =
  | "overview"
  | "orders"
  | "customers"
  | "products"
  | "categories"
  | "inventory"
  | "combos"
  | "import"
  | "suppliers"
  | "reports"
  | "pages"
  | "newsletter"
  | "settings";

export type AdminNavItem = { href: string; label: string; icon: AdminNavIcon; ownerOnly?: boolean };
export type AdminNavGroup = { label: string; items: AdminNavItem[] };

export const adminNav: AdminNavGroup[] = [
  {
    label: "Sell",
    items: [
      { href: "/admin", label: "Overview", icon: "overview" },
      { href: "/admin/orders", label: "Orders", icon: "orders" },
      { href: "/admin/customers", label: "Customers", icon: "customers" },
    ],
  },
  {
    label: "Catalogue",
    items: [
      { href: "/admin/products", label: "Products", icon: "products" },
      { href: "/admin/categories", label: "Categories", icon: "categories", ownerOnly: true },
      { href: "/admin/inventory", label: "Inventory", icon: "inventory" },
      { href: "/admin/bundles", label: "Combos", icon: "combos" },
      { href: "/admin/import", label: "Import", icon: "import", ownerOnly: true },
    ],
  },
  {
    label: "Owner",
    items: [
      { href: "/admin/suppliers", label: "Suppliers", icon: "suppliers", ownerOnly: true },
      { href: "/admin/reports", label: "Reports", icon: "reports", ownerOnly: true },
      { href: "/admin/pages", label: "Pages", icon: "pages", ownerOnly: true },
      { href: "/admin/newsletter", label: "Newsletter", icon: "newsletter", ownerOnly: true },
      { href: "/admin/settings", label: "Settings", icon: "settings", ownerOnly: true },
    ],
  },
];

/** The menu a given role sees. Staff never see owner-only links. */
export function navForRole(role: AdminRole): AdminNavGroup[] {
  return adminNav
    .map((g) => ({ ...g, items: g.items.filter((i) => role === "owner" || !i.ownerOnly) }))
    .filter((g) => g.items.length > 0);
}
