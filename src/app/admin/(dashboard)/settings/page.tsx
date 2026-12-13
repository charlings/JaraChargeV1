import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight, FileText } from "lucide-react";
import { PageHeader } from "@/components/admin/page-header";
import { AdminUsers, StoreSettingsForm } from "@/components/admin/settings-forms";
import { getStoreSettings, listAdmins } from "@/features/admin/settings";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader
        title="Settings"
        description="Store details customers see, and who can use the admin. Owner only."
      />
      <Suspense fallback={<div className="rounded-card bg-subtle mt-8 h-96 animate-pulse" aria-hidden />}>
        <Body />
      </Suspense>
    </>
  );
}

async function Body() {
  const me = await requireOwner();
  const [settings, admins] = await Promise.all([getStoreSettings(), listAdmins()]);
  return (
    <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] xl:items-start">
      <StoreSettingsForm settings={settings} />
      <div className="space-y-6">
        <AdminUsers admins={admins} me={me.id} />
        <Link
          href="/admin/pages"
          className="border-hairline rounded-card hover:border-fg/40 group bg-surface flex items-center gap-4 border p-5"
        >
          <span className="bg-sunken text-fg grid size-10 shrink-0 place-items-center rounded-full">
            <FileText className="size-5" aria-hidden />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-medium">Policy pages</span>
            <span className="text-muted block text-sm">
              Delivery, returns, warranty, terms, privacy, about and FAQ.
            </span>
          </span>
          <ArrowRight
            className="text-muted size-4 transition-transform group-hover:translate-x-0.5"
            aria-hidden
          />
        </Link>
      </div>
    </div>
  );
}
