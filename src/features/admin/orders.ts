import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { OrderStatus } from "@/features/orders/status";
import { lagosMidnight } from "./orders-time";

/* Admin order reads. Session client, so RLS applies: cost rows never reach staff. */

export type OrderListRow = {
  id: string;
  reference: string;
  customer_name: string;
  customer_phone: string;
  city: string;
  state: string;
  status: OrderStatus;
  total_ngn: number;
  delivery_fee_ngn: number | null;
  created_at: string;
  whatsapp_opened_at: string | null;
  flags: ("whatsapp_not_opened" | "pending_long" | "unpaid_long")[];
};

export type OrderFilters = { status?: string; q?: string; period?: string };

const HOUR = 3_600_000;

export async function orderStatusCounts(): Promise<Record<string, number>> {
  const db = await createClient();
  const { data } = await db.from("orders").select("status");
  const counts: Record<string, number> = {};
  for (const r of (data ?? []) as { status: string }[]) counts[r.status] = (counts[r.status] ?? 0) + 1;
  return counts;
}

export async function listOrders(filters: OrderFilters, now = Date.now()): Promise<OrderListRow[]> {
  const db = await createClient();
  let query = db
    .from("orders")
    .select(
      "id, reference, customer_name, customer_phone, city, state, status, total_ngn, delivery_fee_ngn, created_at, whatsapp_opened_at, events:order_events(to_status, created_at)",
    )
    .order("created_at", { ascending: false })
    .limit(200);

  if (filters.status) query = query.eq("status", filters.status);
  const q = filters.q
    ?.trim()
    .replace(/[,()%*\\]/g, " ")
    .trim();
  if (q) {
    const digits = q.replace(/\D/g, "");
    // Phones are stored as 234…; "0803 123 4567" should still match.
    const phone = digits.startsWith("0") ? `234${digits.slice(1)}` : digits;
    const parts = [`reference.ilike.*${q}*`, `customer_name.ilike.*${q}*`];
    if (phone.length >= 4) parts.push(`customer_phone.ilike.*${phone}*`);
    query = query.or(parts.join(","));
  }
  const days = { today: 0, "7d": 7, "30d": 30 }[filters.period ?? ""];
  if (days !== undefined) {
    query = query.gte("created_at", new Date(lagosMidnight(now) - days * 24 * HOUR).toISOString());
  }

  const { data, error } = await query;
  if (error) throw new Error(`orders: ${error.message}`);
  type Row = Omit<OrderListRow, "flags"> & { events: { to_status: OrderStatus; created_at: string }[] };
  return (data as unknown as Row[]).map(({ events, ...o }) => {
    const flags: OrderListRow["flags"] = [];
    const age = now - Date.parse(o.created_at);
    if (o.status === "pending_confirmation" && !o.whatsapp_opened_at) flags.push("whatsapp_not_opened");
    if (o.status === "pending_confirmation" && age > 2 * HOUR) flags.push("pending_long");
    if (o.status === "awaiting_payment") {
      const since = events
        .filter((e) => e.to_status === "awaiting_payment")
        .map((e) => Date.parse(e.created_at))
        .sort((a, b) => b - a)[0];
      if (since && now - since > 24 * HOUR) flags.push("unpaid_long");
    }
    return { ...o, flags };
  });
}

export type OrderDetail = {
  id: string;
  reference: string;
  customer_id: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  address: string;
  city: string;
  state: string;
  notes: string | null;
  status: OrderStatus;
  subtotal_ngn: number;
  delivery_fee_ngn: number | null;
  total_ngn: number;
  payment_reference: string | null;
  paid_at: string | null;
  inspection: Record<string, boolean>;
  cancel_reason: string | null;
  whatsapp_opened_at: string | null;
  created_at: string;
  items: {
    id: string;
    item_type: "product" | "bundle";
    product_id: string | null;
    bundle_id: string | null;
    name: string;
    sku: string | null;
    unit_price_ngn: number;
    quantity: number;
    line_total_ngn: number;
    components: { name: string; quantity: number }[] | null;
    created_at: string;
  }[];
  events: {
    id: number;
    from_status: OrderStatus | null;
    to_status: OrderStatus;
    note: string | null;
    actor_id: string | null;
    created_at: string;
  }[];
};

export async function getOrder(id: string): Promise<OrderDetail | null> {
  const db = await createClient();
  const { data } = await db
    .from("orders")
    .select(
      "id, reference, customer_id, customer_name, customer_phone, customer_email, address, city, state, notes, status, subtotal_ngn, delivery_fee_ngn, total_ngn, payment_reference, paid_at, inspection, cancel_reason, whatsapp_opened_at, created_at, items:order_items(id, item_type, product_id, bundle_id, name, sku, unit_price_ngn, quantity, line_total_ngn, components, created_at), events:order_events(id, from_status, to_status, note, actor_id, created_at)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  const o = data as unknown as OrderDetail;
  return {
    ...o,
    items: [...o.items].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id)),
    events: [...o.events].sort((a, b) => a.id - b.id),
  };
}

export async function adminNames(): Promise<Record<string, string>> {
  const db = await createClient();
  const { data } = await db.rpc("admin_directory");
  const out: Record<string, string> = {};
  for (const r of (data ?? []) as { id: string; full_name: string }[]) out[r.id] = r.full_name;
  return out;
}

/** Bank details and the store number, for the payment message. Admins can read settings. */
export async function storeSettings() {
  const db = await createClient();
  const { data } = await db
    .from("settings")
    .select("store_name, whatsapp_number, bank_name, account_name, account_number, delivery_note")
    .maybeSingle();
  return (data ?? {}) as {
    store_name?: string | null;
    whatsapp_number?: string | null;
    bank_name?: string | null;
    account_name?: string | null;
    account_number?: string | null;
    delivery_note?: string | null;
  };
}

/** Owner only: what the order cost, with supplier suggestions for lines that have no cost yet. */
export async function getOrderCosts(order: OrderDetail) {
  const db = await createClient();
  const productIds = order.items.map((i) => i.product_id).filter((x): x is string => Boolean(x));
  const [{ data: costs }, { data: itemCosts }, { data: suggestions }, { data: suppliers }] =
    await Promise.all([
      db
        .from("order_costs")
        .select("packaging_cost_ngn, delivery_cost_ngn, notes")
        .eq("order_id", order.id)
        .maybeSingle(),
      db
        .from("order_item_costs")
        .select("order_item_id, unit_cost_ngn, supplier_id")
        .in(
          "order_item_id",
          order.items.map((i) => i.id),
        ),
      productIds.length
        ? db
            .from("product_suppliers")
            .select("product_id, supplier_id, cost_ngn, is_preferred")
            .in("product_id", productIds)
        : Promise.resolve({ data: [] }),
      db.from("suppliers").select("id, name").order("name"),
    ]);
  type Suggestion = { product_id: string; supplier_id: string; cost_ngn: number; is_preferred: boolean };
  const suggest = (productId: string | null) => {
    const list = ((suggestions ?? []) as Suggestion[]).filter((s) => s.product_id === productId);
    return list.find((s) => s.is_preferred) ?? list[0] ?? null;
  };
  return {
    packaging: (costs as { packaging_cost_ngn: number } | null)?.packaging_cost_ngn ?? 0,
    delivery: (costs as { delivery_cost_ngn: number } | null)?.delivery_cost_ngn ?? 0,
    notes: (costs as { notes: string | null } | null)?.notes ?? "",
    saved: Boolean(costs),
    suppliers: (suppliers ?? []) as { id: string; name: string }[],
    lines: order.items.map((item) => {
      const saved = (
        (itemCosts ?? []) as { order_item_id: string; unit_cost_ngn: number; supplier_id: string | null }[]
      ).find((c) => c.order_item_id === item.id);
      const s = suggest(item.product_id);
      return {
        order_item_id: item.id,
        unit_cost_ngn: saved?.unit_cost_ngn ?? null,
        supplier_id: saved?.supplier_id ?? null,
        suggestion: s ? { supplier_id: s.supplier_id, cost_ngn: s.cost_ngn } : null,
      };
    }),
  };
}

export type CustomerRow = {
  id: string;
  name: string;
  phone: string;
  email: string | null;
  notes: string | null;
  orders: number;
  spent: number;
  lastOrder: string | null;
};

const SPENT_STATUSES = ["paid", "processing", "ready_for_dispatch", "shipped", "delivered"];

export async function listCustomers(q?: string): Promise<CustomerRow[]> {
  const db = await createClient();
  let query = db
    .from("customers")
    .select("id, name, phone, email, notes, orders(status, total_ngn, created_at)")
    .order("created_at", { ascending: false })
    .limit(300);
  const text = q
    ?.trim()
    .replace(/[,()%*\\]/g, " ")
    .trim();
  if (text) {
    const digits = text.replace(/\D/g, "");
    const phone = digits.startsWith("0") ? `234${digits.slice(1)}` : digits;
    const parts = [`name.ilike.*${text}*`];
    if (phone.length >= 4) parts.push(`phone.ilike.*${phone}*`);
    query = query.or(parts.join(","));
  }
  const { data, error } = await query;
  if (error) throw new Error(`customers: ${error.message}`);
  type Row = Omit<CustomerRow, "orders" | "spent" | "lastOrder"> & {
    orders: { status: string; total_ngn: number; created_at: string }[];
  };
  return (data as unknown as Row[])
    .map(({ orders, ...c }) => ({
      ...c,
      orders: orders.length,
      spent: orders.filter((o) => SPENT_STATUSES.includes(o.status)).reduce((s, o) => s + o.total_ngn, 0),
      lastOrder:
        orders
          .map((o) => o.created_at)
          .sort()
          .at(-1) ?? null,
    }))
    .sort((a, b) => (b.lastOrder ?? "").localeCompare(a.lastOrder ?? ""));
}

export async function getCustomer(id: string) {
  const db = await createClient();
  const { data } = await db
    .from("customers")
    .select(
      "id, name, phone, email, notes, created_at, orders(id, reference, status, total_ngn, created_at, city, state)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  const c = data as unknown as {
    id: string;
    name: string;
    phone: string;
    email: string | null;
    notes: string | null;
    created_at: string;
    orders: {
      id: string;
      reference: string;
      status: OrderStatus;
      total_ngn: number;
      created_at: string;
      city: string;
      state: string;
    }[];
  };
  const orders = [...c.orders].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return {
    ...c,
    orders,
    spent: orders.filter((o) => SPENT_STATUSES.includes(o.status)).reduce((s, o) => s + o.total_ngn, 0),
  };
}
