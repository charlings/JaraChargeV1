import { ArrowRight, FileUp, Package, ShoppingBag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ComingSoon, PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Overview" };

const shortcuts = [
  { href: "/admin/orders", label: "Orders", note: "Confirm, take payment, ship", icon: ShoppingBag },
  { href: "/admin/products", label: "Products", note: "Add and edit the catalogue", icon: Package },
  { href: "/admin/import", label: "Import", note: "Load products from a CSV", icon: FileUp },
];

export default function OverviewPage() {
  return (
    <>
      <Suspense fallback={<PageHeader title="Overview" description="Here's where the store stands today." />}>
        <Greeting />
      </Suspense>

      <ul className="mt-8 grid gap-4 sm:grid-cols-3">
        {shortcuts.map(({ href, label, note, icon: Icon }) => (
          <li key={href}>
            <Link
              href={href}
              className="border-line rounded-card group hover:border-navy flex h-full items-start gap-4 border bg-white p-5 transition-colors"
            >
              <span className="bg-stage text-navy grid size-10 shrink-0 place-items-center rounded-full">
                <Icon className="size-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between font-semibold">
                  {label}
                  <ArrowRight
                    className="text-slate size-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden
                  />
                </span>
                <span className="text-slate mt-1 block text-sm">{note}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <ComingSoon
        milestone="M7"
        items={[
          "Today's and this month's orders, and paid revenue",
          "Orders waiting on you: unconfirmed after 2 hours, unpaid after 24 hours",
          "Orders by status, and estimated profit for the owner",
        ]}
      />
    </>
  );
}

async function Greeting() {
  const admin = await requireAdmin();
  const firstName = admin.name.split(/[\s@]/)[0];
  return <PageHeader title={`Welcome, ${firstName}`} description="Here's where the store stands today." />;
}
