import { describe, expect, it } from "vitest";
import { buildReport, orderProfit, periodBuckets, type ReportOrder } from "@/features/admin/report";

// Thu 10 Dec 2026, 15:00 in Lagos.
const NOW = Date.parse("2026-12-10T14:00:00Z");

const item = (
  name: string,
  quantity: number,
  unitPrice: number,
  unitCost: number | null,
  category = "Workspace",
) => ({
  name,
  productId: name.toLowerCase().replace(/\W+/g, "-"),
  category,
  quantity,
  unitPrice,
  unitCost,
});

// Five orders, worked out by hand (₦):
// A: 2 × stand (15,000, cost 11,000) + fee 3,500 = 33,500 paid. Costs 22,000 + pack 500 + delivery 2,500 → profit 8,500.
// B: headset 25,000 (cost 18,000) + hub 19,500 (cost 14,000) + fee 2,000 = 46,500. Costs 32,000 + 300 + 1,800 → 12,400.
// C: setup 49,500 (cost 41,000) + fee 0 = 49,500. Costs 41,000, nothing else → 8,500.
// D: 3 × cable 3,000 (cost 1,200) + fee 1,500 = 10,500. Costs 3,600 + 200 + 1,500 → 5,200.
// E: UPS 29,000, cost not entered + fee 2,500 = 31,500 → revenue counts, profit flagged as missing.
const orders: ReportOrder[] = [
  {
    id: "a",
    reference: "JC-2026-0001",
    paidAt: "2026-12-10T09:00:00Z",
    total: 33500,
    packagingCost: 500,
    deliveryCost: 2500,
    items: [item("Stand", 2, 15000, 11000)],
  },
  {
    id: "b",
    reference: "JC-2026-0002",
    paidAt: "2026-12-09T22:30:00Z",
    total: 46500,
    packagingCost: 300,
    deliveryCost: 1800,
    items: [item("Headset", 1, 25000, 18000, "Audio"), item("Hub", 1, 19500, 14000, "Connectivity")],
  },
  {
    id: "c",
    reference: "JC-2026-0003",
    paidAt: "2026-12-01T08:00:00Z",
    total: 49500,
    packagingCost: 0,
    deliveryCost: 0,
    items: [{ ...item("Starter Desk", 1, 49500, 41000, "Setups"), productId: null }],
  },
  {
    id: "d",
    reference: "JC-2026-0004",
    paidAt: "2026-11-20T12:00:00Z",
    total: 10500,
    packagingCost: 200,
    deliveryCost: 1500,
    items: [item("Cable", 3, 3000, 1200, "Connectivity")],
  },
  {
    id: "e",
    reference: "JC-2026-0005",
    paidAt: "2026-12-05T12:00:00Z",
    total: 31500,
    packagingCost: 0,
    deliveryCost: 0,
    items: [item("UPS", 1, 29000, null, "Power")],
  },
];

describe("profit", () => {
  it("matches the hand calculation for each order", () => {
    expect(orders.map((o) => orderProfit(o).profit)).toEqual([8500, 12400, 8500, 5200, 31500]);
    expect(orders.map((o) => orderProfit(o).complete)).toEqual([true, true, true, true, false]);
  });

  it("adds up a period and flags orders without costs", () => {
    const r = buildReport(orders, "30d", NOW);
    expect(r.totals.revenue).toBe(33500 + 46500 + 49500 + 10500 + 31500);
    expect(r.totals.orders).toBe(5);
    expect(r.totals.averageOrder).toBe(34300);
    expect(r.totals.profit).toBe(8500 + 12400 + 8500 + 5200);
    expect(r.totals.costedOrders).toBe(4);
    expect(r.totals.margin).toBeCloseTo(34600 / 140000);
    expect(r.missingCosts.map((m) => m.reference)).toEqual(["JC-2026-0005"]);
  });

  it("puts each order on its Lagos day", () => {
    const r = buildReport(orders, "30d", NOW);
    const day = (label: string) => r.rows.find((x) => x.label === label)!;
    // 22:30 UTC on the 9th is 23:30 in Lagos: still the 9th.
    expect(day("9 Dec").revenue).toBe(46500);
    expect(day("10 Dec").profit).toBe(8500);
    expect(r.rows).toHaveLength(30);
    expect(r.rows.at(-1)!.label).toBe("10 Dec");
  });

  it("groups by week (Monday start) and month", () => {
    const weeks = buildReport(orders, "12w", NOW);
    expect(weeks.rows.at(-1)!.label).toBe("7 Dec");
    expect(weeks.rows.at(-1)!.revenue).toBe(33500 + 46500);
    const months = buildReport(orders, "12m", NOW);
    expect(months.rows.at(-1)!.revenue).toBe(33500 + 46500 + 49500 + 31500);
    expect(months.rows.at(-2)!.revenue).toBe(10500);
    expect(months.rows).toHaveLength(12);
  });

  it("ranks top products and categories by sales", () => {
    const r = buildReport(orders, "12m", NOW);
    expect(r.topProducts[0]).toEqual({ name: "Starter Desk", quantity: 1, revenue: 49500 });
    expect(r.topCategories.map((c) => c.name)).toEqual([
      "Setups",
      "Workspace",
      "Power",
      "Connectivity",
      "Audio",
    ]);
    expect(r.topCategories.find((c) => c.name === "Connectivity")).toEqual({
      name: "Connectivity",
      quantity: 4,
      revenue: 28500,
    });
  });

  it("leaves out orders before the period", () => {
    expect(buildReport(orders, "30d", NOW).totals.orders).toBe(5);
    expect(periodBuckets("30d", NOW).from).toBe(Date.parse("2026-11-10T23:00:00Z"));
    const r = buildReport(orders, "30d", Date.parse("2026-12-25T12:00:00Z"));
    expect(r.totals.orders).toBe(4); // D (20 Nov) is now outside the last 30 days
  });
});
