"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { normalizeNigerianPhone } from "@/lib/phone";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import type { OrderStatus } from "./status";

export type TrackedOrder = {
  reference: string;
  status: OrderStatus;
  createdAt: string;
  subtotal: number;
  deliveryFee: number | null;
  total: number | null;
  items: { name: string; quantity: number }[];
  timeline: { status: OrderStatus; at: string }[];
};

export type TrackState =
  { status: "idle" } | { status: "error"; message: string } | { status: "found"; order: TrackedOrder };

const schema = z.object({
  reference: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^JC-\d{4}-\d{4,}$/, "Enter your order number, e.g. JC-2026-0012."),
  phone: z
    .string()
    .refine((v) => normalizeNigerianPhone(v) !== null, "Enter the WhatsApp number you ordered with."),
});

// Best-effort limit per server instance: 10 lookups a minute per IP, so nobody can guess
// order numbers and phone numbers in bulk. (Both must match anyway.)
const hits = new Map<string, { count: number; resetAt: number }>();
function limited(ip: string): boolean {
  const now = Date.now();
  const entry = hits.get(ip);
  if (!entry || entry.resetAt < now) {
    hits.set(ip, { count: 1, resetAt: now + 60_000 });
    if (hits.size > 5000) hits.clear();
    return false;
  }
  entry.count += 1;
  return entry.count > 10;
}

export async function trackOrder(_prev: TrackState, formData: FormData): Promise<TrackState> {
  const parsed = schema.safeParse({
    reference: formData.get("reference"),
    phone: formData.get("phone") ?? "",
  });
  if (!parsed.success)
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Check your details." };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return { status: "error", message: "Too many lookups. Wait a minute and try again." };

  if (!hasSupabaseEnv()) return { status: "error", message: "Order tracking isn't switched on yet." };

  const { data, error } = await createPublicClient().rpc("track_order", {
    p_reference: parsed.data.reference,
    p_phone: normalizeNigerianPhone(parsed.data.phone),
  });
  if (error) return { status: "error", message: "We couldn't check that right now. Please try again." };
  if (!data) {
    return {
      status: "error",
      message: "We couldn't find an order with that number and phone. Check both and try again.",
    };
  }

  const o = data as {
    reference: string;
    status: OrderStatus;
    created_at: string;
    subtotal_ngn: number;
    delivery_fee_ngn: number | null;
    total_ngn: number | null;
    items: { name: string; quantity: number }[] | null;
    timeline: { status: OrderStatus; at: string }[] | null;
  };
  return {
    status: "found",
    order: {
      reference: o.reference,
      status: o.status,
      createdAt: o.created_at,
      subtotal: o.subtotal_ngn,
      deliveryFee: o.delivery_fee_ngn,
      total: o.delivery_fee_ngn === null ? null : o.total_ngn,
      items: o.items ?? [],
      timeline: o.timeline ?? [],
    },
  };
}
