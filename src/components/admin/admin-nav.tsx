"use client";

import {
  BarChart3,
  Boxes,
  FileText,
  FileUp,
  LayoutDashboard,
  Menu,
  Package,
  PackageCheck,
  Settings,
  Shapes,
  ShoppingBag,
  Truck,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { AdminNavGroup, AdminNavIcon } from "@/features/admin/nav";
import { cn } from "@/lib/utils";

const icons: Record<AdminNavIcon, LucideIcon> = {
  overview: LayoutDashboard,
  orders: ShoppingBag,
  customers: Users,
  products: Package,
  categories: Shapes,
  inventory: PackageCheck,
  combos: Boxes,
  import: FileUp,
  suppliers: Truck,
  reports: BarChart3,
  pages: FileText,
  settings: Settings,
};

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

export function AdminNav({ groups, onNavigate }: { groups: AdminNavGroup[]; onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <nav aria-label="Admin" className="space-y-6">
      {groups.map((group) => (
        <div key={group.label}>
          <p className="text-slate px-3 text-[11px] font-semibold tracking-[0.12em] uppercase">
            {group.label}
          </p>
          <ul className="mt-2 space-y-0.5">
            {group.items.map((item) => {
              const Icon = icons[item.icon];
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rounded-control flex h-10 items-center gap-3 px-3 text-sm font-medium transition-colors",
                      active ? "bg-navy text-white" : "text-ink/80 hover:bg-offwhite hover:text-ink",
                    )}
                  >
                    <Icon className={cn("size-[18px]", active ? "text-white" : "text-slate")} aria-hidden />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** Phone and tablet: a menu button that opens the same nav in a drawer. */
export function MobileAdminNav({ groups, footer }: { groups: AdminNavGroup[]; footer: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="rounded-control hover:bg-offwhite grid size-10 place-items-center"
        aria-label="Open admin menu"
      >
        <Menu className="size-5" aria-hidden />
      </button>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
        aria-label="Admin menu"
        className="text-ink fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-none w-[85vw] max-w-[300px] bg-white p-0 open:animate-[drawer-in-left_260ms_ease-out]"
      >
        <div className="flex h-full flex-col">
          <div className="border-line flex h-14 items-center justify-between border-b px-4">
            <span className="text-sm font-semibold">Menu</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-control hover:bg-offwhite grid size-10 place-items-center"
              aria-label="Close menu"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-5">
            <AdminNav groups={groups} onNavigate={() => setOpen(false)} />
          </div>
          <div className="border-line border-t p-4">{footer}</div>
        </div>
      </dialog>
    </>
  );
}
