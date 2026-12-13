import { ArrowRight, Info, Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { formatWhen, OrderFlag, OrderStatusBadge, statusTones } from "@/components/admin/order-badges";
import { PageHeader } from "@/components/admin/page-header";
import { SalesChart } from "@/components/admin/sales-chart";
import { ButtonLink } from "@/components/ui/button";
import { Card, Metric } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/feedback";
import { Price } from "@/components/ui/price";
import { Table } from "@/components/ui/table";
import { listOrders, orderStatusCounts, type OrderListRow } from "@/features/admin/orders";
import { requestTime } from "@/features/admin/orders-time";
import {
  buildReport,
  monthAndDayStart,
  orderProfit,
  PAID_STATUSES,
  periodBuckets,
} from "@/features/admin/report";
import { estimateMissingCosts, loadPaidOrders, ordersSince } from "@/features/admin/reports";
import { adminStatusLabels, ALL_STATUSES } from "@/features/orders/status";
import { requireAdmin } from "@/lib/auth";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Overview" };

const DAY = 86_400_000;
const paidStatuses = new Set<string>(PAID_STATUSES);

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
      <div className="bg-sunken h-7 w-56 animate-pulse rounded-md" />
      <div className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-card bg-sunken h-[108px] animate-pulse" />
        ))}
      </div>
      <div className="rounded-card bg-sunken mt-5 h-80 animate-pulse" />
    </div>
  );
}

function greeting(now: number) {
  const hour = Number(
    new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Africa/Lagos" }).format(
      now,
    ),
  );
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

/** Change vs the same days of last month; null when there's nothing to compare with. */
function change(now: number, then: number) {
  return then > 0 ? (now - then) / then : null;
}

async function Overview() {
  const admin = await requireAdmin();
  const now = requestTime();
  const { month, day, previousMonth } = monthAndDayStart(now);
  const elapsed = now - month;
  const since = Math.min(previousMonth, now - 90 * DAY);
  const owner = admin.role === "owner";

  const [recent, counts, orders, paidOrders] = await Promise.all([
    ordersSince(since),
    orderStatusCounts(),
    listOrders({}, now),
    loadPaidOrders(periodBuckets("30d", now).from),
  ]);

  const live = recent.filter((o) => o.status !== "cancelled");
  const created = (from: number, to: number) =>
    live.filter((o) => Date.parse(o.created_at) >= from && Date.parse(o.created_at) < to);
  const paidBetween = (from: number, to: number) =>
    recent.filter(
      (o) =>
        paidStatuses.has(o.status) &&
        o.paid_at &&
        Date.parse(o.paid_at) >= from &&
        Date.parse(o.paid_at) < to,
    );
  const sum = (rows: { total_ngn: number }[]) => rows.reduce((n, o) => n + o.total_ngn, 0);

  const placed = created(month, now + 1);
  const placedBefore = created(previousMonth, previousMonth + elapsed);
  const paid = paidBetween(month, now + 1);
  const paidBefore = paidBetween(previousMonth, previousMonth + elapsed);
  const waiting = orders.filter((o) => reasonFor(o));
  const report = buildReport(paidOrders, "30d", now);

  return (
    <>
      <PageHeader
        title={`${greeting(now)}, ${admin.name.split(/[\s@]/)[0]}`}
        description="Here's where the store stands today."
        actions={
          <>
            <ButtonLink href="/admin/orders" variant="secondary">
              All orders
            </ButtonLink>
            <ButtonLink href="/admin/products/new">
              <Plus aria-hidden /> New product
            </ButtonLink>
          </>
        }
      />

      <dl className="mt-7 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric
          label="Orders today"
          value={String(created(day, now + 1).length)}
          note={`${placed.length} this month`}
        />
        <Metric
          label="Orders this month"
          value={String(placed.length)}
          delta={change(placed.length, placedBefore.length)}
          note="vs the same days last month"
        />
        <Metric
          label="Paid this month"
          value={<Price amount={sum(paid)} />}
          delta={change(sum(paid), sum(paidBefore))}
          note={paid.length === 1 ? "1 paid order" : `${paid.length} paid orders`}
        />
        {owner ? (
          <Suspense fallback={<Metric label="Profit this month" value="…" note="Working it out" />}>
            <ProfitMetric month={month} />
          </Suspense>
        ) : (
          <Metric
            label="Waiting on you"
            value={String(waiting.length)}
            note="To confirm, chase, buy or ship"
          />
        )}
      </dl>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <Card
          title="Sales, last 30 days"
          description={
            owner
              ? "Paid orders by the day they were paid, and profit where costs are in."
              : "Paid orders by the day they were paid."
          }
          actions={
            owner && (
              <Link
                href="/admin/reports"
                className="text-muted hover:text-fg inline-flex items-center gap-1 text-[13px] font-medium"
              >
                Reports <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            )
          }
        >
          <SalesChart data={report.rows} showProfit={owner} height={260} />
        </Card>

        <Card title="Orders by status" bodyClassName="p-0">
          <StatusBreakdown counts={counts} />
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <NeedsYou orders={orders} />
        <Card title="Where orders go" description="Last 90 days, by state.">
          <StateBars rows={live.filter((o) => Date.parse(o.created_at) >= now - 90 * DAY)} />
        </Card>
      </div>

      <section aria-labelledby="recent-heading" className="mt-5">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 id="recent-heading" className="text-fg text-sm font-semibold">
            Latest orders
          </h2>
          <Link
            href="/admin/orders"
            className="text-muted hover:text-fg inline-flex items-center gap-1 text-[13px] font-medium"
          >
            All orders <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </div>
        {orders.length === 0 ? (
          <EmptyState title="No orders yet" text="Orders show up here as soon as a customer checks out." />
        ) : (
          <Table minWidth={640}>
            <thead>
              <tr>
                <th>Order</th>
                <th>Customer</th>
                <th>Status</th>
                <th>Placed</th>
                <th className="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.slice(0, 6).map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="num text-fg hover:text-accent font-medium"
                    >
                      {o.reference}
                    </Link>
                  </td>
                  <td className="text-fg">{o.customer_name}</td>
                  <td>
                    <OrderStatusBadge status={o.status} />
                  </td>
                  <td className="text-muted whitespace-nowrap">{formatWhen(o.created_at)}</td>
                  <td className="text-right">
                    <Price amount={o.total_ngn} className="text-fg" />
                  </td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </section>
    </>
  );
}

async function ProfitMetric({ month }: { month: number }) {
  const saved = await loadPaidOrders(month);
  const { orders, estimated } = await estimateMissingCosts(saved);
  const results = orders.map(orderProfit);
  const profit = results.filter((r) => r.complete).reduce((n, r) => n + r.profit, 0);
  const unknown = results.filter((r) => !r.complete).length;

  return (
    <Metric
      label="Profit this month"
      value={<Price amount={profit} />}
      note={
        estimated || unknown ? (
          <span className="inline-flex items-start gap-1">
            <Info className="mt-px size-3.5 shrink-0" aria-hidden />
            <span>
              {estimated > 0 &&
                `Estimate: ${estimated} item cost${estimated === 1 ? "" : "s"} from supplier prices. `}
              {unknown > 0 && `${unknown} order${unknown === 1 ? "" : "s"} left out, no costs. `}
              <Link href="/admin/reports" className="text-fg font-medium underline-offset-2 hover:underline">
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

/* ─── Status and state breakdowns ──────────────────────────────────────────── */

const dotColor: Record<string, string> = {
  amber: "bg-amber-500",
  blue: "bg-sky-500",
  green: "bg-emerald-500",
  violet: "bg-violet-500",
  red: "bg-red-500",
  neutral: "bg-muted/50",
  accent: "bg-accent",
};

function StatusBreakdown({ counts }: { counts: Record<string, number> }) {
  const max = Math.max(1, ...ALL_STATUSES.map((s) => counts[s] ?? 0));
  return (
    <ul className="divide-hairline divide-y">
      {ALL_STATUSES.map((s) => {
        const n = counts[s] ?? 0;
        return (
          <li key={s}>
            <Link
              href={`/admin/orders?status=${s}`}
              className="hover:bg-subtle flex items-center gap-3 px-5 py-2.5 text-[13px]"
            >
              <span className={cn("size-1.5 shrink-0 rounded-full", dotColor[statusTones[s]])} aria-hidden />
              <span className="text-fg/90 w-36 shrink-0 truncate">{adminStatusLabels[s]}</span>
              <span className="bg-sunken h-1 flex-1 overflow-hidden rounded-full" aria-hidden>
                <span
                  className="bg-hairline-strong block h-full rounded-full"
                  style={{ width: `${(n / max) * 100}%` }}
                />
              </span>
              <span className={cn("num w-8 text-right", n ? "text-fg" : "text-muted")}>{n}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function StateBars({ rows }: { rows: { state: string }[] }) {
  if (rows.length === 0) {
    return <p className="text-muted py-6 text-center text-[13px]">No orders in the last 90 days.</p>;
  }
  const counts = new Map<string, number>();
  for (const r of rows) counts.set(r.state || "Unknown", (counts.get(r.state || "Unknown") ?? 0) + 1);
  const sorted = [...counts].sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, 6);
  const other = sorted.slice(6).reduce((n, [, c]) => n + c, 0);
  const list: [string, number][] = other ? [...top, ["Other states", other]] : top;
  const max = Math.max(...list.map(([, c]) => c));
  return (
    <ul className="space-y-3">
      {list.map(([state, n]) => (
        <li key={state}>
          <div className="flex items-baseline justify-between text-[13px]">
            <span className="text-fg/90">{state}</span>
            <span className="num text-muted">
              {n} <span className="text-muted/70">· {Math.round((n / rows.length) * 100)}%</span>
            </span>
          </div>
          <div className="bg-sunken mt-1.5 h-1.5 overflow-hidden rounded-full" aria-hidden>
            <div className="bg-fg/80 h-full rounded-full" style={{ width: `${(n / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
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
      description={list.length ? "Most urgent first." : undefined}
      bodyClassName={list.length ? "p-0" : undefined}
    >
      {list.length === 0 ? (
        <p className="text-muted py-6 text-center text-[13px]">Nothing waiting. New orders show up here.</p>
      ) : (
        <ul className="divide-hairline divide-y">
          {list.slice(0, 7).map(({ o, reason }) => (
            <li key={o.id}>
              <Link
                href={`/admin/orders/${o.id}`}
                className="hover:bg-subtle flex flex-wrap items-center gap-x-4 gap-y-1.5 px-5 py-3"
              >
                <span className="min-w-0 basis-full sm:flex-1 sm:basis-0">
                  <span className="text-fg block truncate text-[13px] font-medium">
                    <span className="num">{o.reference}</span>
                    <span className="text-muted font-normal"> · {o.customer_name}</span>
                  </span>
                  <span className="text-muted block text-[13px]">{reason}</span>
                </span>
                <span className="flex flex-wrap items-center gap-2">
                  {o.flags
                    .filter((f) => f !== "whatsapp_not_opened" || o.status === "pending_confirmation")
                    .map((f) => (
                      <OrderFlag key={f} flag={f} />
                    ))}
                  {o.flags.length === 0 && <OrderStatusBadge status={o.status} />}
                  <span className="text-muted text-xs whitespace-nowrap">{formatWhen(o.created_at)}</span>
                </span>
              </Link>
            </li>
          ))}
          {list.length > 7 && (
            <li className="text-muted px-5 py-3 text-[13px]">
              And {list.length - 7} more in{" "}
              <Link href="/admin/orders" className="text-fg font-medium hover:underline">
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
