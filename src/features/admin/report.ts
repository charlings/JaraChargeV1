import { lagosMidnight } from "./orders-time";

/**
 * Sales and profit maths for the overview and reports. Pure functions so the numbers can be
 * checked by hand in tests.
 *
 * Profit for one order = what the customer paid (items + delivery fee)
 *   − Σ(unit cost × quantity) − packaging − delivery you paid.
 * Same sum as the "Costs and profit" panel on an order. An order counts once it's paid
 * (paid, processing, ready for dispatch, shipped, delivered), on the day it was marked paid.
 */

export const PAID_STATUSES = ["paid", "processing", "ready_for_dispatch", "shipped", "delivered"] as const;

const DAY = 86_400_000;
const LAGOS = 3_600_000; // UTC+1, no daylight saving

export type ReportItem = {
  name: string;
  productId: string | null;
  category: string;
  quantity: number;
  unitPrice: number;
  /** Null when the owner hasn't entered what this line cost. */
  unitCost: number | null;
};

export type ReportOrder = {
  id: string;
  reference: string;
  paidAt: string;
  total: number;
  packagingCost: number;
  deliveryCost: number;
  items: ReportItem[];
};

export function orderProfit(o: ReportOrder) {
  const complete = o.items.length > 0 && o.items.every((i) => i.unitCost !== null);
  const itemsCost = o.items.reduce((n, i) => n + (i.unitCost ?? 0) * i.quantity, 0);
  return { complete, itemsCost, profit: o.total - itemsCost - o.packagingCost - o.deliveryCost };
}

/* ─── Periods ──────────────────────────────────────────────────────────────── */

export const PERIODS = [
  { value: "30d", label: "Last 30 days", bucket: "day", count: 30 },
  { value: "12w", label: "Last 12 weeks", bucket: "week", count: 12 },
  { value: "12m", label: "Last 12 months", bucket: "month", count: 12 },
] as const;
export type Period = (typeof PERIODS)[number]["value"];

export function parsePeriod(v: string | string[] | undefined): Period {
  const s = Array.isArray(v) ? v[0] : v;
  return PERIODS.some((p) => p.value === s) ? (s as Period) : "30d";
}

/** Start (UTC ms) of the Lagos day, Monday-week or month that contains `t`. */
function bucketStart(t: number, bucket: "day" | "week" | "month") {
  const day = lagosMidnight(t);
  if (bucket === "day") return day;
  const local = new Date(day + LAGOS); // UTC fields now read as Lagos date
  if (bucket === "week") return day - ((local.getUTCDay() + 6) % 7) * DAY;
  return Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), 1) - LAGOS;
}

function previousStart(start: number, bucket: "day" | "week" | "month") {
  if (bucket === "day") return start - DAY;
  if (bucket === "week") return start - 7 * DAY;
  const local = new Date(start + LAGOS);
  return Date.UTC(local.getUTCFullYear(), local.getUTCMonth() - 1, 1) - LAGOS;
}

const dayLabel = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  timeZone: "Africa/Lagos",
});
const monthLabel = new Intl.DateTimeFormat("en-NG", {
  month: "short",
  year: "2-digit",
  timeZone: "Africa/Lagos",
});

/** The buckets of a period, oldest first, and the moment the period starts. */
export function periodBuckets(period: Period, now: number) {
  const p = PERIODS.find((x) => x.value === period)!;
  const starts = [bucketStart(now, p.bucket)];
  while (starts.length < p.count) starts.unshift(previousStart(starts[0], p.bucket));
  return {
    from: starts[0],
    buckets: starts.map((start) => ({
      start,
      label: p.bucket === "month" ? monthLabel.format(start) : dayLabel.format(start),
    })),
  };
}

/* ─── Report ───────────────────────────────────────────────────────────────── */

export type Report = ReturnType<typeof buildReport>;

export function buildReport(orders: ReportOrder[], period: Period, now: number) {
  const { from, buckets } = periodBuckets(period, now);
  const inRange = orders.filter((o) => {
    const t = Date.parse(o.paidAt);
    return t >= from && t <= now;
  });

  const rows = buckets.map((b) => ({ ...b, revenue: 0, profit: 0, orders: 0, uncosted: 0 }));
  const products = new Map<string, { name: string; quantity: number; revenue: number }>();
  const categories = new Map<string, { name: string; quantity: number; revenue: number }>();
  let revenue = 0;
  let profit = 0;
  let costedRevenue = 0;
  const missingCosts: { id: string; reference: string; total: number; paidAt: string }[] = [];

  for (const o of inRange) {
    const t = Date.parse(o.paidAt);
    let row = rows[0];
    for (const r of rows) if (r.start <= t) row = r;
    const p = orderProfit(o);
    row.orders += 1;
    row.revenue += o.total;
    revenue += o.total;
    if (p.complete) {
      row.profit += p.profit;
      profit += p.profit;
      costedRevenue += o.total;
    } else {
      row.uncosted += 1;
      missingCosts.push({ id: o.id, reference: o.reference, total: o.total, paidAt: o.paidAt });
    }
    for (const i of o.items) {
      const line = i.unitPrice * i.quantity;
      const key = i.productId ?? `name:${i.name}`;
      const prod = products.get(key) ?? { name: i.name, quantity: 0, revenue: 0 };
      prod.quantity += i.quantity;
      prod.revenue += line;
      products.set(key, prod);
      const cat = categories.get(i.category) ?? { name: i.category, quantity: 0, revenue: 0 };
      cat.quantity += i.quantity;
      cat.revenue += line;
      categories.set(i.category, cat);
    }
  }

  const byRevenue = (a: { revenue: number }, b: { revenue: number }) => b.revenue - a.revenue;
  return {
    period,
    rows,
    totals: {
      revenue,
      orders: inRange.length,
      averageOrder: inRange.length ? Math.round(revenue / inRange.length) : 0,
      profit,
      costedOrders: inRange.length - missingCosts.length,
      costedRevenue,
      margin: costedRevenue ? profit / costedRevenue : null,
    },
    missingCosts: missingCosts.sort((a, b) => b.paidAt.localeCompare(a.paidAt)),
    topProducts: [...products.values()].sort(byRevenue).slice(0, 8),
    topCategories: [...categories.values()].sort(byRevenue),
  };
}

/** Start of this Lagos month and day, and of last month, for the overview. */
export function monthAndDayStart(now: number) {
  const month = bucketStart(now, "month");
  return { month, day: lagosMidnight(now), previousMonth: previousStart(month, "month") };
}
