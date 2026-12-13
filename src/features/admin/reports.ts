import "server-only";
import { createClient } from "@/lib/supabase/server";
import { PAID_STATUSES, type ReportOrder } from "./report";

/* Reads for the overview and reports. Session client: cost rows only ever reach the owner. */

type One<T> = T | T[] | null;
const one = <T>(x: One<T>): T | null => (Array.isArray(x) ? (x[0] ?? null) : x);

type Row = {
  id: string;
  reference: string;
  paid_at: string;
  total_ngn: number;
  order_costs: One<{ packaging_cost_ngn: number; delivery_cost_ngn: number }>;
  order_items: {
    name: string;
    product_id: string | null;
    bundle_id: string | null;
    quantity: number;
    unit_price_ngn: number;
    order_item_costs: One<{ unit_cost_ngn: number }>;
    products: One<{ categories: One<{ name: string }> }>;
  }[];
};

/** Paid-or-later orders marked paid at or after `from`, with their costs (owner only). */
export async function loadPaidOrders(from: number): Promise<ReportOrder[]> {
  const db = await createClient();
  const { data, error } = await db
    .from("orders")
    .select(
      "id, reference, paid_at, total_ngn, order_costs(packaging_cost_ngn, delivery_cost_ngn), order_items(name, product_id, bundle_id, quantity, unit_price_ngn, order_item_costs(unit_cost_ngn), products(categories(name)))",
    )
    .in("status", [...PAID_STATUSES])
    .gte("paid_at", new Date(from).toISOString())
    .order("paid_at")
    .limit(10000)
    .overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error(`report: ${error.message}`);

  return data.map((o) => {
    const costs = one(o.order_costs);
    return {
      id: o.id,
      reference: o.reference,
      paidAt: o.paid_at,
      total: o.total_ngn,
      packagingCost: costs?.packaging_cost_ngn ?? 0,
      deliveryCost: costs?.delivery_cost_ngn ?? 0,
      items: o.order_items.map((i) => ({
        name: i.name,
        productId: i.product_id ?? (i.bundle_id ? `bundle:${i.bundle_id}` : null),
        category: i.bundle_id ? "Setups" : (one(one(i.products)?.categories ?? null)?.name ?? "Other"),
        quantity: i.quantity,
        unitPrice: i.unit_price_ngn,
        unitCost: one(i.order_item_costs)?.unit_cost_ngn ?? null,
      })),
    };
  });
}

/**
 * Fills in missing line costs from each product's preferred supplier (a setup costs the sum of
 * its items), so the overview can show an estimated profit before every cost is entered.
 * Returns how many lines were estimated.
 */
export async function estimateMissingCosts(
  orders: ReportOrder[],
): Promise<{ orders: ReportOrder[]; estimated: number }> {
  const missing = orders.flatMap((o) => o.items).filter((i) => i.unitCost === null && i.productId);
  if (!missing.length) return { orders, estimated: 0 };

  const db = await createClient();
  const bundleIds = [
    ...new Set(missing.map((i) => i.productId!).filter((id) => id.startsWith("bundle:"))),
  ].map((id) => id.slice(7));
  const { data: parts } = bundleIds.length
    ? await db.from("bundle_items").select("bundle_id, product_id, quantity").in("bundle_id", bundleIds)
    : { data: [] as { bundle_id: string; product_id: string; quantity: number }[] };
  const productIds = [
    ...new Set([
      ...missing.map((i) => i.productId!).filter((id) => !id.startsWith("bundle:")),
      ...(parts ?? []).map((p) => p.product_id),
    ]),
  ];
  const { data: quotes } = productIds.length
    ? await db
        .from("product_suppliers")
        .select("product_id, cost_ngn, is_preferred")
        .in("product_id", productIds)
    : { data: [] as { product_id: string; cost_ngn: number; is_preferred: boolean }[] };

  const cost = new Map<string, number>();
  for (const q of quotes ?? []) {
    if (q.is_preferred || !cost.has(q.product_id)) cost.set(q.product_id, q.cost_ngn);
  }
  const unitCost = (productId: string): number | null => {
    if (!productId.startsWith("bundle:")) return cost.get(productId) ?? null;
    const items = (parts ?? []).filter((p) => p.bundle_id === productId.slice(7));
    if (!items.length || items.some((p) => !cost.has(p.product_id))) return null;
    return items.reduce((n, p) => n + cost.get(p.product_id)! * p.quantity, 0);
  };

  let estimated = 0;
  const filled = orders.map((o) => ({
    ...o,
    items: o.items.map((i) => {
      if (i.unitCost !== null || !i.productId) return i;
      const c = unitCost(i.productId);
      if (c !== null) estimated += 1;
      return { ...i, unitCost: c };
    }),
  }));
  return { orders: filled, estimated };
}

/** Orders placed or paid since `from`, for counts and revenue (any admin). */
export async function ordersSince(from: number) {
  const db = await createClient();
  const iso = new Date(from).toISOString();
  const { data, error } = await db
    .from("orders")
    .select("status, state, created_at, paid_at, total_ngn")
    .or(`created_at.gte.${iso},paid_at.gte.${iso}`)
    .limit(10000);
  if (error) throw new Error(`overview: ${error.message}`);
  return data as {
    status: string;
    state: string;
    created_at: string;
    paid_at: string | null;
    total_ngn: number;
  }[];
}
