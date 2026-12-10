"use server";

import { z } from "zod";
import { requireAdmin, requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isValidInspection, orderErrorMessage, type OrderStatus } from "@/features/orders/status";
import { parseNaira } from "../slug";
import { fromDb, type ActionResult } from "../action-result";

const id = z.uuid();
const STATUSES = [
  "pending_confirmation",
  "awaiting_payment",
  "paid",
  "processing",
  "ready_for_dispatch",
  "shipped",
  "delivered",
  "cancelled",
] as const;

type DbError = { code?: string; message?: string; details?: string | null };

function orderError(error: DbError, what: string): { ok: false; message: string } {
  if (error.code === "P0001" || error.code === "42501") {
    return { ok: false, message: orderErrorMessage(error.message ?? "", error.details) };
  }
  return fromDb(error, what);
}

const successMessages: Record<OrderStatus, string> = {
  pending_confirmation: "Moved back to pending.",
  awaiting_payment: "Marked as awaiting payment.",
  paid: "Marked as paid.",
  processing: "Marked as processing.",
  ready_for_dispatch: "Ready for dispatch.",
  shipped: "Marked as shipped.",
  delivered: "Marked as delivered.",
  cancelled: "Order cancelled.",
};

/** Every status change goes through set_order_status, which checks the rules and logs who did it. */
export async function changeOrderStatus(
  orderId: string,
  to: string,
  extra: { note?: string; paymentReference?: string } = {},
): Promise<ActionResult> {
  await requireAdmin();
  if (!id.safeParse(orderId).success) return { ok: false, message: "That order doesn't exist." };
  const target = z.enum(STATUSES).safeParse(to);
  if (!target.success) return { ok: false, message: "Unknown status." };

  const db = await createClient();
  const { error } = await db.rpc("set_order_status", {
    p_order_id: orderId,
    p_to: target.data,
    p_note: extra.note?.trim().slice(0, 500) || null,
    p_payment_reference: extra.paymentReference?.trim().slice(0, 100) || null,
  });
  if (error) return orderError(error, "the order");
  return { ok: true, message: successMessages[target.data] };
}

export async function saveDeliveryFee(orderId: string, value: string): Promise<ActionResult> {
  await requireAdmin();
  if (!id.safeParse(orderId).success) return { ok: false, message: "That order doesn't exist." };
  const fee = parseNaira(value);
  if (fee === null || Number.isNaN(fee))
    return { ok: false, message: "Enter the delivery fee in whole naira, e.g. 3500." };
  if (fee > 500_000) return { ok: false, message: "That delivery fee looks too high." };
  const db = await createClient();
  const { error } = await db.from("orders").update({ delivery_fee_ngn: fee }).eq("id", orderId);
  if (error) return orderError(error, "the delivery fee");
  return { ok: true, message: "Delivery fee saved." };
}

export async function saveInspection(orderId: string, checks: unknown): Promise<ActionResult> {
  await requireAdmin();
  if (!id.safeParse(orderId).success) return { ok: false, message: "That order doesn't exist." };
  if (!isValidInspection(checks)) return { ok: false, message: "Unknown checklist item." };
  const db = await createClient();
  const { error } = await db.from("orders").update({ inspection: checks }).eq("id", orderId);
  if (error) return orderError(error, "the checklist");
  return { ok: true };
}

export async function saveOrderNotes(orderId: string, notes: string): Promise<ActionResult> {
  await requireAdmin();
  if (!id.safeParse(orderId).success) return { ok: false, message: "That order doesn't exist." };
  const db = await createClient();
  const { error } = await db
    .from("orders")
    .update({ notes: notes.trim().slice(0, 2000) || null })
    .eq("id", orderId);
  if (error) return orderError(error, "the notes");
  return { ok: true, message: "Notes saved." };
}

export async function saveCustomerNotes(customerId: string, notes: string): Promise<ActionResult> {
  await requireAdmin();
  if (!id.safeParse(customerId).success) return { ok: false, message: "That customer doesn't exist." };
  const db = await createClient();
  const { error } = await db
    .from("customers")
    .update({ notes: notes.trim().slice(0, 2000) || null })
    .eq("id", customerId);
  if (error) return fromDb(error, "the notes");
  return { ok: true, message: "Notes saved." };
}

const costsSchema = z.object({
  lines: z
    .array(
      z.object({
        order_item_id: z.uuid(),
        unit_cost_ngn: z.string(),
        supplier_id: z.union([z.uuid(), z.literal("")]),
      }),
    )
    .max(60),
  packaging: z.string(),
  delivery: z.string(),
  notes: z.string().max(1000),
});

/** Owner only. What the order actually cost, for profit. Empty line costs are left unsaved. */
export async function saveOrderCosts(orderId: string, input: unknown): Promise<ActionResult> {
  await requireOwner();
  if (!id.safeParse(orderId).success) return { ok: false, message: "That order doesn't exist." };
  const parsed = costsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "Check the costs." };

  const amount = (v: string, label: string) => {
    const n = parseNaira(v);
    if (n === null) return 0;
    if (Number.isNaN(n)) throw new Error(`Enter the ${label} in whole naira.`);
    return n;
  };
  let packaging: number;
  let delivery: number;
  const lines: { order_item_id: string; unit_cost_ngn: number; supplier_id: string | null }[] = [];
  try {
    packaging = amount(parsed.data.packaging, "packaging cost");
    delivery = amount(parsed.data.delivery, "delivery cost");
    for (const l of parsed.data.lines) {
      const cost = parseNaira(l.unit_cost_ngn);
      if (cost === null) continue;
      if (Number.isNaN(cost)) throw new Error("Enter each item cost in whole naira.");
      lines.push({ order_item_id: l.order_item_id, unit_cost_ngn: cost, supplier_id: l.supplier_id || null });
    }
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "Check the costs." };
  }

  const db = await createClient();
  // Only items that belong to this order.
  const { data: items } = await db.from("order_items").select("id").eq("order_id", orderId);
  const own = new Set(((items ?? []) as { id: string }[]).map((i) => i.id));
  const valid = lines.filter((l) => own.has(l.order_item_id));

  const { error } = await db.from("order_costs").upsert(
    {
      order_id: orderId,
      packaging_cost_ngn: packaging,
      delivery_cost_ngn: delivery,
      notes: parsed.data.notes.trim() || null,
    },
    { onConflict: "order_id" },
  );
  if (error) return fromDb(error, "the costs");
  if (valid.length) {
    const { error: e2 } = await db.from("order_item_costs").upsert(valid, { onConflict: "order_item_id" });
    if (e2) return fromDb(e2, "the item costs");
  }
  return { ok: true, message: "Costs saved." };
}
