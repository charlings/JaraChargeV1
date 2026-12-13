import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { AlertTriangle } from "lucide-react";
import { formatWhen } from "@/components/admin/order-badges";
import { PageHeader } from "@/components/admin/page-header";
import { SalesChart } from "@/components/admin/sales-chart";
import { Card, Table } from "@/components/admin/ui";
import { Metric } from "@/components/ui/card";
import { buildReport, parsePeriod, PERIODS, periodBuckets, type Period } from "@/features/admin/report";
import { requestTime } from "@/features/admin/orders-time";
import { loadPaidOrders } from "@/features/admin/reports";
import { requireOwner } from "@/lib/auth";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Reports" };

export default function ReportsPage(props: PageProps<"/admin/reports">) {
  return (
    <>
      <PageHeader
        title="Reports"
        description="Sales and profit from paid orders, by the day they were paid. Owner only."
      />
      <Suspense fallback={<div className="rounded-card bg-subtle mt-8 h-96 animate-pulse" aria-hidden />}>
        <Body searchParams={props.searchParams} />
      </Suspense>
    </>
  );
}

async function Body({ searchParams }: { searchParams: PageProps<"/admin/reports">["searchParams"] }) {
  await requireOwner();
  const period = parsePeriod((await searchParams).period);
  const now = requestTime();
  const report = buildReport(await loadPaidOrders(periodBuckets(period, now).from), period, now);
  const { totals } = report;
  const unit = PERIODS.find((p) => p.value === period)!.bucket;

  return (
    <>
      <PeriodTabs current={period} />

      <dl className="mt-6 grid grid-cols-2 gap-3 xl:grid-cols-4">
        <Metric
          label="Sales"
          value={formatNaira(totals.revenue)}
          note="What customers paid, delivery included"
        />
        <Metric label="Paid orders" value={String(totals.orders)} />
        <Metric label="Average order" value={formatNaira(totals.averageOrder)} />
        <Metric
          label="Profit"
          value={formatNaira(totals.profit)}
          note={
            totals.orders === 0
              ? "No paid orders yet"
              : `${totals.margin === null ? "No" : `${Math.round(totals.margin * 100)}%`} margin on ${totals.costedOrders} of ${totals.orders} orders with costs`
          }
        />
      </dl>

      <Card title={`Sales and profit by ${unit}`} className="mt-6">
        <SalesChart data={report.rows} />
        <details className="mt-4">
          <summary className="text-muted hover:text-fg w-fit cursor-pointer text-[13px] font-medium">
            Show as a table
          </summary>
          <Table className="mt-3">
            <thead>
              <tr>
                <th>{unit === "week" ? "Week of" : unit === "month" ? "Month" : "Day"}</th>
                <th className="text-right">Orders</th>
                <th className="text-right">Sales</th>
                <th className="text-right">Profit</th>
                <th className="text-right">Without costs</th>
              </tr>
            </thead>
            <tbody>
              {[...report.rows].reverse().map((r) => (
                <tr key={r.start}>
                  <td>{r.label}</td>
                  <td className="num text-right">{r.orders}</td>
                  <td className="num text-right">{formatNaira(r.revenue)}</td>
                  <td className="num text-right">{formatNaira(r.profit)}</td>
                  <td className="num text-right">{r.uncosted || ""}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </details>
        <p className="text-muted mt-4 text-xs">
          Profit = what the customer paid − item costs − packaging − delivery you paid. Orders without item
          costs count in sales but not in profit.
        </p>
      </Card>

      {report.missingCosts.length > 0 && (
        <Card
          className="mt-6"
          title={
            <span className="flex items-center gap-2">
              <AlertTriangle className="size-4 text-amber-600 dark:text-amber-400" aria-hidden />
              {report.missingCosts.length === 1
                ? "1 paid order has no costs"
                : `${report.missingCosts.length} paid orders have no costs`}
            </span>
          }
          description="Add what you paid the supplier on each order so profit is complete."
        >
          <ul className="divide-hairline -my-2 divide-y" id="missing-costs">
            {report.missingCosts.slice(0, 12).map((o) => (
              <li key={o.id}>
                <Link
                  href={`/admin/orders/${o.id}`}
                  className="hover:text-accent flex items-center justify-between gap-4 py-2 text-sm"
                >
                  <span className="num font-medium">{o.reference}</span>
                  <span className="text-muted ml-auto">Paid {formatWhen(o.paidAt)}</span>
                  <span className="num w-24 text-right">{formatNaira(o.total)}</span>
                </Link>
              </li>
            ))}
          </ul>
          {report.missingCosts.length > 12 && (
            <p className="text-muted mt-3 text-sm">And {report.missingCosts.length - 12} more.</p>
          )}
        </Card>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Ranking title="Top products" rows={report.topProducts} empty="No products sold in this period." />
        <Ranking title="Categories" rows={report.topCategories} empty="No sales in this period." />
      </div>
    </>
  );
}

function PeriodTabs({ current }: { current: Period }) {
  return (
    <nav aria-label="Period" className="bg-sunken mt-6 inline-flex rounded-lg p-0.5">
      {PERIODS.map((p) => (
        <Link
          key={p.value}
          href={p.value === "30d" ? "/admin/reports" : `/admin/reports?period=${p.value}`}
          aria-current={p.value === current ? "page" : undefined}
          className={cn(
            "inline-flex h-8 items-center rounded-md px-3 text-[13px] font-medium transition-colors",
            p.value === current
              ? "bg-surface text-fg shadow-[0_1px_2px_rgb(0_0_0/0.08)] dark:bg-white/10"
              : "text-muted hover:text-fg",
          )}
        >
          {p.label}
        </Link>
      ))}
    </nav>
  );
}

function Ranking({
  title,
  rows,
  empty,
}: {
  title: string;
  rows: { name: string; quantity: number; revenue: number }[];
  empty: string;
}) {
  const max = Math.max(1, ...rows.map((r) => r.revenue));
  return (
    <Card title={title}>
      {rows.length === 0 ? (
        <p className="text-muted text-sm">{empty}</p>
      ) : (
        <ol className="space-y-3">
          {rows.map((r) => (
            <li key={r.name}>
              <div className="flex items-baseline justify-between gap-4 text-sm">
                <span className="text-fg min-w-0 truncate font-medium">{r.name}</span>
                <span className="num shrink-0">
                  {formatNaira(r.revenue)}{" "}
                  <span className="text-muted font-sans text-xs">· {r.quantity} sold</span>
                </span>
              </div>
              <div className="bg-sunken mt-1.5 h-1 rounded-full" aria-hidden>
                <div
                  className="bg-accent h-full rounded-full"
                  style={{ width: `${(r.revenue / max) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </Card>
  );
}
