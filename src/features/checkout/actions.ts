"use server";

import { hasSupabaseEnv } from "@/lib/supabase/env";
import { normalizeNigerianPhone } from "@/lib/phone";
import { checkoutSchema, orderItemsSchema, type CheckoutValues } from "./schema";
import { orderPath } from "./order-link";

export type PlaceOrderResult =
  | { ok: true; path: string }
  | {
      ok: false;
      message: string;
      field?: keyof CheckoutValues;
      /** Cart item id the problem is about (sold out, not enough stock). */
      itemId?: string;
      code?: "ITEM_UNAVAILABLE" | "INSUFFICIENT_STOCK";
    };

const fieldErrors: Record<string, { field: keyof CheckoutValues; message: string }> = {
  INVALID_NAME: { field: "name", message: "Enter your full name." },
  INVALID_PHONE: { field: "phone", message: "Enter a Nigerian mobile number, e.g. 0803 123 4567." },
  INVALID_EMAIL: { field: "email", message: "Enter a valid email, or leave it empty." },
  INVALID_ADDRESS: { field: "address", message: "Enter your street address." },
  INVALID_CITY: { field: "city", message: "Enter your city or town." },
  INVALID_STATE: { field: "state", message: "Choose your state." },
  INVALID_NOTES: { field: "notes", message: "Keep notes under 500 characters." },
};

const GENERIC = "We couldn't save your order. Please try again, or message us on WhatsApp.";

/**
 * Saves the order through create_order (which sets every price from the database) and returns
 * the private order page path. The browser then opens WhatsApp from that page.
 */
export async function placeOrder(
  values: unknown,
  items: unknown,
  honeypot: unknown,
): Promise<PlaceOrderResult> {
  // Bots fill every field. Pretend it worked so they don't retry.
  if (typeof honeypot === "string" && honeypot.trim() !== "") return { ok: true, path: "/" };

  const details = checkoutSchema.safeParse(values);
  if (!details.success) {
    const issue = details.error.issues[0];
    return { ok: false, message: issue?.message ?? GENERIC, field: issue?.path[0] as keyof CheckoutValues };
  }
  const lines = orderItemsSchema.safeParse(items);
  if (!lines.success) {
    return { ok: false, message: "Something in your cart isn't right. Refresh the page and try again." };
  }

  if (!hasSupabaseEnv() || !process.env.SUPABASE_SECRET_KEY) {
    return { ok: false, message: "Ordering isn't switched on yet. Please message us on WhatsApp to order." };
  }

  const d = details.data;
  const { createAdminClient } = await import("@/lib/supabase/admin");
  const { data, error } = await createAdminClient().rpc("create_order", {
    payload: {
      customer: {
        name: d.name,
        phone: normalizeNigerianPhone(d.phone),
        email: d.email || null,
        address: d.address,
        city: d.city,
        state: d.state,
        notes: d.notes || null,
      },
      items: lines.data,
    },
  });

  if (error) {
    const code = error.message;
    if (code in fieldErrors) return { ok: false, ...fieldErrors[code] };
    switch (code) {
      case "ITEM_UNAVAILABLE":
        return {
          ok: false,
          code,
          itemId: error.details ?? undefined,
          message:
            "Sorry, something in your cart has just sold out, so we've taken it out. Please check your cart.",
        };
      case "INSUFFICIENT_STOCK":
        return {
          ok: false,
          code,
          itemId: error.details ?? undefined,
          message: "We don't have that many of one item. Lower the quantity and try again.",
        };
      case "INVALID_QUANTITY":
        return { ok: false, message: "You can order up to 10 of each item." };
      case "INVALID_ITEMS":
        return { ok: false, message: "Something in your cart isn't right. Refresh the page and try again." };
      case "RATE_LIMITED":
        return {
          ok: false,
          message: "You've placed several orders in the last hour. Message us on WhatsApp and we'll help.",
        };
      default:
        console.error("create_order failed", error);
        return { ok: false, message: GENERIC };
    }
  }

  const reference = (data as { reference?: string } | null)?.reference;
  if (!reference) return { ok: false, message: GENERIC };
  return { ok: true, path: orderPath(reference) };
}
