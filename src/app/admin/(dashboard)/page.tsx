import { ArrowRight, Info } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { formatWhen, OrderFlag, OrderStatusBadge } from "@/components/admin/order-badges";
import { PageHeader } from "@/components/admin/page-header";
import { Card } from "@/components/admin/ui";
import { listOrders, orderStatusCounts, type OrderListRow } from "@/features/admin/orders";
import { requestTime } from "@/features/admin/orders-time";
import { monthAndDayStart, orderProfit, PAID_STATUSES } from "@/features/admin/report";
import { estimateMissingCosts, loadPaidOrders, ordersSince } from "@/features/admin/reports";
import { adminStatusLabels, ALL_STATUSES } from "@/features/orders/status";
import { requireAdmin } from "@/lib/auth";
import { formatNaira } from "@/lib/money";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <Suspense fallback={<OverviewSkeleton />}>
      <Overview />
    </Suspense>
  );
}

function OverviewSkeleton() {
  return (
    <div aria-hidden>
      <PageHeader title="Overview" description="Here's where the store stands today." />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-card bg-offwhite h-[116px] animate-pulse" />
        ))}
      </div>
    </div>
  );
}

const paid = new Set<string>(PAID_STATUSES);

async function Overview() {
  const admin = await requireAdmin();
  const now = requestTime();
  const { month, day } = monthAndDayStart(now);
  const [recent, counts, orders] = await Promise.all([
    ordersSince(month),
    orderStatusCounts(),
    listOrders({}, now),
  ]);

  const placed = recent.filter((o) => o.status !== "cancelled" && Date.parse(o.created_at) >= month);
  const today = placed.filter((o) => Date.parse(o.created_at) >= day).length;
  const paidThisMonth = recent.filter(
    (o) => paid.has(o.status) && o.paid_at && Date.parse(o.paid_at) >= month,
  );
  const revenue = paidThisMonth.reduce((n, o) => n + o.total_ngn, 0);
  const firstName = admin.name.split(/[\s@]/)[0];

  return (
    <>
      <PageHeader title={`Welcome, ${firstName}`} description="Here's where the store stands today." />

      <dl className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Orders today" value={String(today)} note={`${placed.length} this month`} />
        <Stat
          label="Waiting on you"
          value={String(orders.filter((o) => reasonFor(o)).length)}
          note="Orders to confirm, chase, buy or ship"
        />
        <Stat
          label="Paid this month"
          value={formatNaira(revenue)}
          note={paidThisMonth.length === 1 ? "1 paid order" : `${paidThisMonth.length} paid orders`}
        />
        {admin.role === "owner" ? (
          <Suspense fallback={<Stat label="Profit this month" value="…" note="Working it out" />}>
            <ProfitStat month={month} />
          </Suspense>
        ) : (
          <Stat
            label="Delivered this month"
            value={String(paidThisMonth.filter((o) => o.status === "delivered").length)}
          />
        )}
      </dl>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <NeedsYou orders={orders} />
        <Card title="Orders by status">
          <ul className="-my-2">
            {ALL_STATUSES.map((s) => (
              <li key={s}>
                <Link
                  href={`/admin/orders?status=${s}`}
                  className="hover:text-blue flex items-center justify-between py-2 text-sm"
                >
                  <span className="text-ink/85">{adminStatusLabels[s]}</span>
                  <span className="font-semibold tabular-nums">{counts[s] ?? 0}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {admin.role === "owner" && (
        <p className="text-slate mt-6 text-sm">
          Sales and profit over time are in{" "}
          <Link href="/admin/reports" className="text-blue font-semibold hover:underline">
            Reports
          </Link>
          .
        </p>
      )}
    </>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note?: React.ReactNode }) {
  return (
    <div className="border-line rounded-card border bg-white px-5 py-4">
      <dt className="text-slate text-sm">{label}</dt>
      <dd className="text-ink mt-1 text-2xl font-bold tabular-nums">{value}</dd>
      {note && <dd className="text-slate mt-1 text-xs">{note}</dd>}
    </div>
  );
}

async function ProfitStat({ month }: { month: number }) {
  const saved = await loadPaidOrders(month);
  const { orders, estimated } = await estimateMissingCosts(saved);
  const results = orders.map(orderProfit);
  const profit = results.filter((r) => r.complete).reduce((n, r) => n + r.profit, 0);
  const unknown = results.filter((r) => !r.complete).length;

  return (
    <Stat
      label="Profit this month"
      value={formatNaira(profit)}
      note={
        estimated || unknown ? (
          <span className="inline-flex items-start gap-1">
            <Info className="mt-px size-3.5 shrink-0" aria-hidden />
            <span>
              {estimated > 0 &&
                `Estimate: ${estimated} item cost${estimated === 1 ? "" : "s"} from supplier prices. `}
              {unknown > 0 && `${unknown} order${unknown === 1 ? "" : "s"} left out, no costs. `}
              <Link href="/admin/reports" className="text-blue font-semibold hover:underline">
                Add costs
              </Link>
            </span>
          </span>
        ) : (
          "From the costs you've entered"
        )
      }
    />
  );
}

/* ─── Orders waiting on someone ────────────────────────────────────────────── */

function reasonFor(o: OrderListRow): string | null {
  if (o.flags.includes("pending_long")) return "Not confirmed after 2 hours";
  if (o.status === "pending_confirmation") return "New order to confirm";
  if (o.flags.includes("unpaid_long")) return "Unpaid after 24 hours. Follow up";
  if (o.status === "paid") return "Paid. Buy from the supplier and start processing";
  if (o.status === "ready_for_dispatch") return "Ready to ship";
  return null;
}

const urgency = (o: OrderListRow) =>
  o.flags.includes("pending_long") || o.flags.includes("unpaid_long") ? 0 : o.status === "paid" ? 1 : 2;

function NeedsYou({ orders }: { orders: OrderListRow[] }) {
  const list = orders
    .map((o) => ({ o, reason: reasonFor(o) }))
    .filter((x): x is { o: OrderListRow; reason: string } => x.reason !== null)
    .sort((a, b) => urgency(a.o) - urgency(b.o) || a.o.created_at.localeCompare(b.o.created_at));

  return (
    <Card
      title="Needs you"
      description="Oldest and most urgent first."
      actions={
        <Link href="/admin/orders" className="text-blue inline-flex items-center gap-1 text-sm font-semibold">
          All orders <ArrowRight className="size-4" aria-hidden />
        </Link>
      }
    >
      {list.length === 0 ? (
        <p className="text-slate py-6 text-center text-sm">Nothing waiting. New orders show up here.</p>
      ) : (
        <ul className="divide-line -my-3 divide-y">
          {list.slice(0, 8).map(({ o, reason }) => (
            <li key={o.id}>
              <Link
                href={`/admin/orders/${o.id}`}
                className="group flex flex-wrap items-center gap-x-4 gap-y-1 py-3"
              >
                <span className="min-w-0 flex-1">
                  <span className="text-ink group-hover:text-blue block text-sm font-semibold">
                    {o.reference} · {o.customer_name}
                  </span>
                  <span className="text-slate block text-sm">{reason}</span>
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  {o.flags
                    .filter((f) => f !== "whatsapp_not_opened" || o.status === "pending_confirmation")
                    .map((f) => (
                      <OrderFlag key={f} flag={f} />
                    ))}
                  {o.flags.length === 0 && <OrderStatusBadge status={o.status} />}
                  <span className="text-slate text-xs whitespace-nowrap">{formatWhen(o.created_at)}</span>
                </span>
              </Link>
            </li>
          ))}
          {list.length > 8 && (
            <li className="text-slate py-3 text-sm">
              And {list.length - 8} more in{" "}
              <Link href="/admin/orders" className="text-blue font-semibold hover:underline">
                Orders
              </Link>
              .
            </li>
          )}
        </ul>
      )}
    </Card>
  );
}
