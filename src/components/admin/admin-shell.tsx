import type { ReactNode } from "react";
import { Logo } from "@/components/store/logo";
import { navForRole } from "@/features/admin/nav";
import { requireAdmin } from "@/lib/auth";
import { AdminNav, AdminTopbar } from "./admin-nav";

/**
 * Sidebar (collapsible to icons) and a slim top bar with search, theme and account.
 * Phones get the same menu in a drawer. Checks the admin session first.
 */
export async function AdminShell({ children }: { children: ReactNode }) {
  const admin = await requireAdmin();
  const groups = navForRole(admin.role);
  const user = { name: admin.name, email: admin.email, role: admin.role };

  return (
    <div className="flex min-h-dvh flex-1">
      <aside className="border-hairline bg-surface sticky top-0 hidden h-dvh w-(--sidebar-width) shrink-0 flex-col overflow-hidden border-r transition-[width] duration-200 lg:flex">
        <div className="border-hairline flex h-14 shrink-0 items-center border-b px-4 group-data-[sidebar=collapsed]/admin:justify-center group-data-[sidebar=collapsed]/admin:px-0">
          <Logo
            href="/admin"
            label="Admin overview"
            className="group-data-[sidebar=collapsed]/admin:[&>span+span]:hidden"
          />
        </div>
        <div className="flex-1 overflow-y-auto px-2.5 py-5">
          <AdminNav groups={groups} collapsible />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <AdminTopbar groups={groups} user={user} />
        <main id="main" className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-7 sm:px-8 lg:py-9">
          {children}
        </main>
      </div>
    </div>
  );
}

export function AdminShellSkeleton() {
  return (
    <div className="flex min-h-dvh flex-1" aria-busy="true">
      <div className="border-hairline bg-surface hidden w-(--sidebar-width) shrink-0 border-r lg:block" />
      <div className="flex-1">
        <div className="border-hairline bg-surface h-14 border-b" />
      </div>
    </div>
  );
}
