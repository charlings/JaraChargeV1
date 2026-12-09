import { ExternalLink } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/store/logo";
import { navForRole } from "@/features/admin/nav";
import { requireAdmin, type AdminUser } from "@/lib/auth";
import { AdminNav, MobileAdminNav } from "./admin-nav";
import { SignOutButton } from "./sign-out-button";

function AdminLogo() {
  return (
    <span className="flex items-center gap-2">
      <Logo href="/admin" label="Admin overview" className="text-lg" />
      <span className="bg-navy/8 text-navy rounded-full px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase">
        Admin
      </span>
    </span>
  );
}

function UserCard({ admin }: { admin: AdminUser }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <span
          className="bg-blue/10 text-blue grid size-9 shrink-0 place-items-center rounded-full text-sm font-bold"
          aria-hidden
        >
          {admin.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{admin.name}</p>
          <p className="text-slate truncate text-xs">
            {admin.role === "owner" ? "Owner" : "Staff"} · {admin.email}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <Link
          href="/"
          target="_blank"
          className="text-slate hover:text-ink inline-flex h-9 items-center gap-1.5 text-sm font-medium"
        >
          View store <ExternalLink className="size-3.5" aria-hidden />
        </Link>
        <SignOutButton />
      </div>
    </div>
  );
}

/** Sidebar on desktop, top bar with a drawer menu on phones. Checks the admin session first. */
export async function AdminShell({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  const groups = navForRole(admin.role);

  return (
    <div className="flex min-h-dvh flex-1">
      <aside className="border-line sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r bg-white lg:flex">
        <div className="border-line flex h-16 items-center border-b px-6">
          <AdminLogo />
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-6">
          <AdminNav groups={groups} />
        </div>
        <div className="border-line border-t p-4">
          <UserCard admin={admin} />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="border-line sticky top-0 z-30 flex h-14 items-center justify-between border-b bg-white px-4 lg:hidden">
          <AdminLogo />
          <MobileAdminNav groups={groups} footer={<UserCard admin={admin} />} />
        </header>
        <main id="main" className="flex-1 px-5 py-8 sm:px-8 lg:px-10 lg:py-10">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminShellSkeleton() {
  return (
    <div className="flex min-h-dvh flex-1" aria-busy="true">
      <div className="border-line hidden w-64 shrink-0 border-r bg-white lg:block" />
      <div className="flex-1">
        <div className="border-line h-14 border-b bg-white lg:hidden" />
      </div>
    </div>
  );
}
