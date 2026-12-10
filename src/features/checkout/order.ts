import "server-only";
import { siteConfig } from "@/lib/site";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { buildOrderMessage, waLink } from "@/lib/whatsapp";
import { isValidOrderKey, REFERENCE_PATTERN } from "./order-link";

export type CustomerOrder = {
  reference: string;
  firstName: string;
  city: string;
  state: string;
  status: string;
  subtotal: number;
  whatsappOpened: boolean;
  items: {
    name: string;
    quantity: number;
    lineTotal: number;
    components: { name: string; quantity: number }[] | null;
  }[];
  /** wa.me link with the order typed out, or null if the store's WhatsApp number isn't set yet. */
  whatsappUrl: string | null;
};

type OrderRow = {
  reference: string;
  customer_name: string;
  customer_phone: string;
  address: string;
  city: string;
  state: string;
  notes: string | null;
  subtotal_ngn: number;
  status: string;
  whatsapp_opened_at: string | null;
  order_items: {
    name: string;
    quantity: number;
    line_total_ngn: number;
    components: { name: string; quantity: number }[] | null;
    created_at: string;
  }[];
};

/**
 * The order as its customer may see it. Needs the signed key from the order link: references
 * are sequential, so a reference alone is never enough to see someone's details.
 */
export async function getCustomerOrder(reference: string, key: unknown): Promise<CustomerOrder | null> {
  if (!REFERENCE_PATTERN.test(reference) || !hasSupabaseEnv() || !process.env.SUPABASE_SECRET_KEY)
    return null;
  if (!isValidOrderKey(reference, key)) return null;

  const { createAdminClient } = await import("@/lib/supabase/admin");
  const db = createAdminClient();

  const [{ data: order }, { data: settings }] = await Promise.all([
    db
      .from("orders")
      .select(
        "reference, customer_name, customer_phone, address, city, state, notes, subtotal_ngn, status, whatsapp_opened_at, order_items(name, quantity, line_total_ngn, components, created_at)",
      )
      .eq("reference", reference)
      .maybeSingle()
      .overrideTypes<OrderRow, { merge: false }>(),
    db.rpc("public_settings"),
  ]);
  if (!order) return null;

  const items = [...order.order_items]
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map((i) => ({
      name: i.name,
      quantity: i.quantity,
      lineTotal: i.line_total_ngn,
      components: i.components,
    }));

  const store = settings as { whatsapp_number?: string | null; store_name?: string | null } | null;
  const storeNumber = store?.whatsapp_number ?? null;
  const message = buildOrderMessage({
    reference: order.reference,
    customerName: order.customer_name,
    customerPhone: order.customer_phone,
    address: order.address,
    city: order.city,
    state: order.state,
    notes: order.notes,
    items,
    subtotal: order.subtotal_ngn,
    trackUrl: `${siteConfig.url}/track?ref=${order.reference}`,
    storeName: store?.store_name ?? undefined,
  });

  return {
    reference: order.reference,
    firstName: order.customer_name.trim().split(/\s+/)[0] ?? order.customer_name,
    city: order.city,
    state: order.state,
    status: order.status,
    subtotal: order.subtotal_ngn,
    whatsappOpened: Boolean(order.whatsapp_opened_at),
    items,
    whatsappUrl: storeNumber ? waLink(storeNumber, message) : null,
  };
}

/** Records that the customer was sent to WhatsApp (shown in the admin). */
export async function markWhatsAppOpened(reference: string): Promise<void> {
  const { createAdminClient } = await import("@/lib/supabase/admin");
  await createAdminClient().rpc("mark_whatsapp_opened", { p_reference: reference });
}
