"use client";

import {
  BarChart3,
  Boxes,
  ExternalLink,
  FileText,
  FileUp,
  LayoutDashboard,
  LogOut,
  Menu as MenuIcon,
  Package,
  PackageCheck,
  PanelLeft,
  Mail,
  Settings,
  Shapes,
  ShoppingBag,
  Truck,
  UserRound,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Logo } from "@/components/store/logo";
import { Menu, menuItemClass, MenuSeparator } from "@/components/ui/menu";
import { ThemeSwitcher } from "@/components/ui/theme";
import { SIDEBAR_KEY, THEME_ROOT_ID } from "@/lib/theme-ids";
import type { AdminNavGroup, AdminNavIcon } from "@/features/admin/nav";
import { signOut } from "@/features/auth/actions";
import { cn } from "@/lib/utils";
import { CommandMenu } from "./command-menu";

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
  newsletter: Mail,
  settings: Settings,
};

export type ShellUser = { name: string; email: string; role: "owner" | "staff" };

function isActive(pathname: string, href: string) {
  return href === "/admin" ? pathname === "/admin" : pathname === href || pathname.startsWith(`${href}/`);
}

/* ─── Sidebar ──────────────────────────────────────────────────────────────── */

/** Collapsed: icons only (desktop). The choice is remembered on this device. */
function toggleSidebar() {
  const root = document.getElementById(THEME_ROOT_ID);
  if (!root) return;
  const collapsed = root.dataset.sidebar !== "collapsed";
  if (collapsed) root.dataset.sidebar = "collapsed";
  else delete root.dataset.sidebar;
  try {
    if (collapsed) localStorage.setItem(SIDEBAR_KEY, "collapsed");
    else localStorage.removeItem(SIDEBAR_KEY);
  } catch {
    // Not remembered in private mode; still works for this visit.
  }
}

export function AdminNav({
  groups,
  onNavigate,
  collapsible = false,
}: {
  groups: AdminNavGroup[];
  onNavigate?: () => void;
  /** In the desktop sidebar, labels hide when the sidebar is collapsed. */
  collapsible?: boolean;
}) {
  const pathname = usePathname();
  const hideWhenCollapsed = collapsible ? "group-data-[sidebar=collapsed]/admin:hidden" : "";

  return (
    <nav aria-label="Admin" className="space-y-5">
      {groups.map((group) => (
        <div key={group.label}>
          <p className={cn("text-muted px-2.5 pb-1.5 text-[11px] font-medium", hideWhenCollapsed)}>
            {group.label}
          </p>
          {collapsible && (
            <div
              className="bg-hairline mx-2.5 mb-2 hidden h-px group-data-[sidebar=collapsed]/admin:block"
              aria-hidden
            />
          )}
          <ul className="space-y-px">
            {group.items.map((item) => {
              const Icon = icons[item.icon];
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onNavigate}
                    title={item.label}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-[13px] transition-colors",
                      collapsible &&
                        "group-data-[sidebar=collapsed]/admin:justify-center group-data-[sidebar=collapsed]/admin:px-0",
                      active
                        ? "bg-sunken text-fg font-medium"
                        : "text-muted hover:bg-sunken/70 hover:text-fg",
                    )}
                  >
                    <Icon className={cn("size-4 shrink-0", active && "text-accent")} aria-hidden />
                    <span className={hideWhenCollapsed}>{item.label}</span>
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

/* ─── Top bar ──────────────────────────────────────────────────────────────── */

export function AdminTopbar({ groups, user }: { groups: AdminNavGroup[]; user: ShellUser }) {
  return (
    <header className="border-hairline bg-surface/85 sticky top-0 z-30 flex h-14 items-center gap-2 border-b px-3 backdrop-blur-md sm:px-5">
      <MobileNav groups={groups} user={user} />
      <button
        type="button"
        onClick={toggleSidebar}
        aria-label="Collapse or expand the sidebar"
        title="Collapse sidebar"
        className="text-muted hover:bg-sunken hover:text-fg hidden size-8 place-items-center rounded-md lg:grid"
      >
        <PanelLeft className="size-4" aria-hidden />
      </button>
      <Logo href="/admin" label="Admin overview" className="lg:hidden" wordmark={false} />

      <div className="hidden flex-1 md:flex md:pl-2">
        <CommandMenu groups={groups} trigger="bar" />
      </div>

      <div className="ml-auto flex items-center gap-1.5">
        <div className="md:hidden">
          <CommandMenu groups={groups} trigger="icon" />
        </div>
        <Link
          href="/"
          target="_blank"
          className="text-muted hover:bg-sunken hover:text-fg hidden h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] sm:inline-flex"
        >
          View store <ExternalLink className="size-3.5" aria-hidden />
        </Link>
        <ThemeSwitcher className="hidden sm:inline-flex" />
        <UserMenu user={user} />
      </div>
    </header>
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <span
      className="bg-fg text-surface grid size-7 shrink-0 place-items-center rounded-full text-xs font-semibold"
      aria-hidden
    >
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

function UserMenu({ user }: { user: ShellUser }) {
  return (
    <Menu
      label="Your account"
      trigger={
        <span className="hover:bg-sunken flex h-9 items-center gap-2 rounded-lg pr-2 pl-1">
          <Avatar name={user.name} />
          <span className="text-fg hidden max-w-[120px] truncate text-[13px] font-medium lg:inline">
            {user.name.split(" ")[0]}
          </span>
        </span>
      }
    >
      <div className="px-2.5 pt-2 pb-2.5">
        <p className="text-fg truncate text-[13px] font-medium">{user.name}</p>
        <p className="text-muted truncate text-xs">
          {user.role === "owner" ? "Owner" : "Staff"} · {user.email}
        </p>
      </div>
      <MenuSeparator />
      <Link href="/admin/account" role="menuitem" tabIndex={-1} className={menuItemClass}>
        <UserRound aria-hidden /> Account and password
      </Link>
      <Link href="/" target="_blank" role="menuitem" tabIndex={-1} className={cn(menuItemClass, "sm:hidden")}>
        <ExternalLink aria-hidden /> View store
      </Link>
      <div className="px-2.5 py-2 sm:hidden">
        <ThemeSwitcher />
      </div>
      <MenuSeparator />
      <form action={signOut}>
        <button type="submit" role="menuitem" tabIndex={-1} className={menuItemClass}>
          <LogOut aria-hidden /> Sign out
        </button>
      </form>
    </Menu>
  );
}

/* ─── Phones and tablets ───────────────────────────────────────────────────── */

function MobileNav({ groups, user }: { groups: AdminNavGroup[]; user: ShellUser }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDialogElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Close when a link changes the page.
  const [seenPath, setSeenPath] = useState(pathname);
  if (seenPath !== pathname) {
    setSeenPath(pathname);
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-fg hover:bg-sunken grid size-9 place-items-center rounded-md lg:hidden"
        aria-label="Open admin menu"
      >
        <MenuIcon className="size-5" aria-hidden />
      </button>
      <dialog
        ref={ref}
        onClose={() => setOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(false);
        }}
        aria-label="Admin menu"
        className="border-hairline bg-surface text-fg fixed inset-y-0 right-auto left-0 m-0 h-dvh max-h-none w-[85vw] max-w-[288px] border-r p-0 backdrop:bg-black/40 open:animate-[drawer-in-left_220ms_ease-out]"
      >
        <div className="flex h-full flex-col">
          <div className="border-hairline flex h-14 items-center justify-between border-b px-4">
            <Logo href="/admin" label="Admin overview" />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-muted hover:bg-sunken grid size-9 place-items-center rounded-md"
              aria-label="Close menu"
            >
              <X className="size-5" aria-hidden />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-2.5 py-5">
            <AdminNav groups={groups} onNavigate={() => setOpen(false)} />
          </div>
          <div className="border-hairline flex items-center gap-2.5 border-t p-4">
            <Avatar name={user.name} />
            <div className="min-w-0">
              <p className="truncate text-[13px] font-medium">{user.name}</p>
              <p className="text-muted truncate text-xs">{user.role === "owner" ? "Owner" : "Staff"}</p>
            </div>
          </div>
        </div>
      </dialog>
    </>
  );
}
