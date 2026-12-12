import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ListFilters } from "@/components/admin/list-filters";
import { formatWhen, OrderFlag, OrderStatusBadge } from "@/components/admin/order-badges";
import { PageHeader } from "@/components/admin/page-header";
import { EmptyState, Table } from "@/components/admin/ui";
import { listOrders, orderStatusCounts } from "@/features/admin/orders";
import { adminStatusLabels, ALL_STATUSES } from "@/features/orders/status";
import { requireAdmin } from "@/lib/auth";
import { formatNaira } from "@/lib/money";
import { formatPhoneLocal } from "@/lib/phone";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Orders" };

export default function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <>
      <PageHeader title="Orders" description="Newest first. Flags show orders that need you." />
      <div className="mt-8">
        <Suspense fallback={<div className="rounded-card bg-line/40 h-64 animate-pulse" />}>
          <Orders searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function Orders({ searchParams }: Pick<PageProps<"/admin/orders">, "searchParams">) {
  await requireAdmin();
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const filters = { status: one(sp.status), q: one(sp.q), period: one(sp.period) };
  const [counts, orders] = await Promise.all([orderStatusCounts(), listOrders(filters)]);
  const total = Object.values(counts).reduce((a, b) => a + b, 0);

  const tabHref = (status: string) => {
    const p = new URLSearchParams();
    if (status) p.set("status", status);
    if (filters.q) p.set("q", filters.q);
    if (filters.period) p.set("period", filters.period);
    return `/admin/orders${p.size ? `?${p}` : ""}`;
  };

  return (
    <div className="space-y-4">
      <nav aria-label="Order status" className="-mx-1 flex gap-1 overflow-x-auto pb-1">
        {[
          { value: "", label: "All", count: total },
          ...ALL_STATUSES.map((s) => ({ value: s, label: adminStatusLabels[s], count: counts[s] ?? 0 })),
        ].map((t) => {
          const active = filters.status === t.value;
          return (
            <Link
              key={t.value || "all"}
              href={tabHref(t.value)}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-control inline-flex h-9 shrink-0 items-center gap-2 px-3 text-sm font-semibold whitespace-nowrap transition-colors",
                active ? "bg-fg text-surface" : "text-slate hover:text-ink hover:bg-surface",
              )}
            >
              {t.label}
              <span
                className={cn(
                  "rounded-full px-1.5 text-xs tabular-nums",
                  active ? "bg-white/20" : "bg-line/60",
                )}
              >
                {t.count}
              </span>
            </Link>
          );
        })}
      </nav>
      <ListFilters
        placeholder="Search order number, name or phone"
        selects={[
          {
            name: "period",
            label: "Any date",
            options: [
              { value: "today", label: "Today" },
              { value: "7d", label: "Last 7 days" },
              { value: "30d", label: "Last 30 days" },
            ],
          },
        ]}
      />
      {orders.length === 0 ? (
        <EmptyState
          title={total === 0 ? "No orders yet" : "No orders match"}
          text={
            total === 0
              ? "Orders placed on the store show up here straight away."
              : "Try another tab, search or date."
          }
        />
      ) : (
        <Table>
          <thead>
            <tr>
              <th>Order</th>
              <th>Customer</th>
              <th className="text-right">Total</th>
              <th>Status</th>
              <th>Placed</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id}>
                <td>
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="font-semibold whitespace-nowrap hover:underline"
                  >
                    {o.reference}
                  </Link>
                  {o.flags.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {o.flags.map((f) => (
                        <OrderFlag key={f} flag={f} />
                      ))}
                    </div>
                  )}
                </td>
                <td>
                  <p className="font-medium">{o.customer_name}</p>
                  <p className="text-slate text-xs">
                    {formatPhoneLocal(o.customer_phone)} · {o.city}, {o.state}
                  </p>
                </td>
                <td className="text-right tabular-nums">
                  <span className="font-semibold">{formatNaira(o.total_ngn)}</span>
                  {o.delivery_fee_ngn === null && <p className="text-slate text-xs">+ delivery</p>}
                </td>
                <td>
                  <OrderStatusBadge status={o.status} />
                </td>
                <td className="text-slate whitespace-nowrap">{formatWhen(o.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </div>
  );
}
