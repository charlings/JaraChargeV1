import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ListFilters } from "@/components/admin/list-filters";
import { formatWhen } from "@/components/admin/order-badges";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyState, Table } from "@/components/admin/ui";
import { listCustomers } from "@/features/admin/orders";
import { requireAdmin } from "@/lib/auth";
import { formatNaira } from "@/lib/money";
import { formatPhoneLocal } from "@/lib/phone";

export const metadata: Metadata = { title: "Customers" };

export default function CustomersPage({ searchParams }: PageProps<"/admin/customers">) {
  return (
    <>
      <PageHeader
        title="Customers"
        description="Everyone who has ordered, matched by phone number. Spent counts paid orders only."
      />
      <div className="mt-8">
        <Suspense fallback={<div className="rounded-card bg-line/40 h-64 animate-pulse" />}>
          <Customers searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function Customers({ searchParams }: Pick<PageProps<"/admin/customers">, "searchParams">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (Array.isArray(sp.q) ? sp.q[0] : sp.q) ?? "";
  const customers = await listCustomers(q);
  return (
    <div className="space-y-4">
      <ListFilters placeholder="Search name or phone" selects={[]} />
      {customers.length === 0 ? (
        <EmptyState
          title={q ? "No customers match" : "No customers yet"}
          text={q ? "Try another name or number." : "Customers appear here after their first order."}
        />
      ) : (
        <Table>
          <thead>
            <tr>
              <th>Customer</th>
              <th>Phone</th>
              <th className="text-right">Orders</th>
              <th className="text-right">Spent</th>
              <th>Last order</th>
            </tr>
          </thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id}>
                <td>
                  <Link href={`/admin/customers/${c.id}`} className="font-semibold hover:underline">
                    {c.name}
                  </Link>
                  {c.email && <p className="text-slate text-xs">{c.email}</p>}
                </td>
                <td className="whitespace-nowrap">{formatPhoneLocal(c.phone)}</td>
                <td className="text-right tabular-nums">{c.orders}</td>
                <td className="text-right font-semibold tabular-nums">{formatNaira(c.spent)}</td>
                <td className="text-slate whitespace-nowrap">
                  {c.lastOrder ? formatWhen(c.lastOrder) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
