import { formatNairaPlain } from "./money";
import { formatPhoneLocal } from "./phone";

/**
 * WhatsApp Click-to-Chat. Free, no API: we build a link, the person taps Send.
 * Spec: specs/00-overview.md → "WhatsApp checkout".
 */

const MAX_ITEM_NAME = 60;

export function waLink(phone: string, text: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

function trimName(name: string): string {
  const clean = name.replace(/\s+/g, " ").trim();
  return clean.length > MAX_ITEM_NAME ? `${clean.slice(0, MAX_ITEM_NAME - 1)}…` : clean;
}

export type OrderMessageInput = {
  reference: string;
  customerName: string;
  customerPhone: string; // stored format, 234…
  address: string;
  city: string;
  state: string;
  notes?: string | null;
  items: {
    name: string;
    quantity: number;
    lineTotal: number;
    /** What a combo contains, listed under it. */
    components?: { name: string; quantity: number }[] | null;
  }[];
  subtotal: number;
  trackUrl: string;
  /** From Settings; defaults to JaraCharge. */
  storeName?: string;
};

/** Customer → JaraCharge: the prefilled order message. */
export function buildOrderMessage(o: OrderMessageInput): string {
  const lines = [
    `Hello ${o.storeName || "JaraCharge"}, I'd like to place an order.`,
    "",
    `Order: ${o.reference}`,
    `Name: ${o.customerName}`,
    `Phone: ${formatPhoneLocal(o.customerPhone)}`,
    `Deliver to: ${o.address}, ${o.city}, ${o.state}`,
  ];
  if (o.notes?.trim()) lines.push(`Notes: ${o.notes.trim()}`);
  lines.push("", "Items:");
  o.items.forEach((item, i) => {
    lines.push(`${i + 1}. ${trimName(item.name)} x${item.quantity} - ${formatNairaPlain(item.lineTotal)}`);
    for (const part of item.components ?? []) {
      lines.push(`   - ${trimName(part.name)} x${part.quantity}`);
    }
  });
  lines.push(
    "",
    `Subtotal: ${formatNairaPlain(o.subtotal)}`,
    "Delivery: to be confirmed",
    "",
    `Track: ${o.trackUrl}`,
    "Please confirm availability and send payment details.",
  );
  return lines.join("\n");
}

export type PaymentDetailsInput = {
  reference: string;
  customerName: string;
  subtotal: number;
  deliveryFee: number;
  deliveryLabel?: string;
  bankName: string;
  accountName: string;
  accountNumber: string;
  storeName?: string;
};

/** JaraCharge → customer: sent from the admin when the order moves to "Awaiting payment". */
export function buildPaymentDetailsMessage(p: PaymentDetailsInput): string {
  const firstName = p.customerName.trim().split(/\s+/)[0] ?? p.customerName;
  const delivery = p.deliveryLabel ? `Delivery (${p.deliveryLabel})` : "Delivery";
  return [
    `Hi ${firstName}, thanks for your ${p.storeName || "JaraCharge"} order ${p.reference}.`,
    "",
    `Items: ${formatNairaPlain(p.subtotal)}`,
    `${delivery}: ${formatNairaPlain(p.deliveryFee)}`,
    `Total to pay: ${formatNairaPlain(p.subtotal + p.deliveryFee)}`,
    "",
    `Bank: ${p.bankName}`,
    `Account name: ${p.accountName}`,
    `Account number: ${p.accountNumber}`,
    `Please use ${p.reference} as the transfer narration.`,
    "",
    "We'll confirm once the payment reflects and start processing.",
    "We only ever send bank details from this number.",
  ].join("\n");
}

export type StatusMessageKind = "paid" | "shipped" | "delivered";

/** One-tap updates the admin sends from an order. Short, plain, no ₦ sign (see formatNairaPlain). */
export function buildStatusMessage(
  kind: StatusMessageKind,
  o: { customerName: string; reference: string; trackUrl: string; storeName?: string },
): string {
  const firstName = o.customerName.trim().split(/\s+/)[0] ?? o.customerName;
  const lines: Record<StatusMessageKind, string[]> = {
    paid: [
      `Hi ${firstName}, we've received your payment for ${o.reference}. Thank you!`,
      "We're getting your items now and will test each one before it's packed.",
      `Track it here: ${o.trackUrl}`,
    ],
    shipped: [
      `Hi ${firstName}, your order ${o.reference} is on its way.`,
      "Everything was checked and tested before packing.",
      `Track it here: ${o.trackUrl}`,
    ],
    delivered: [
      `Hi ${firstName}, your order ${o.reference} has been delivered.`,
      `Thanks for shopping with ${o.storeName || "JaraCharge"}. If anything isn't right, reply here and we'll sort it out.`,
    ],
  };
  return lines[kind].join("\n");
}
