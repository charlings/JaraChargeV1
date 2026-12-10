export type OrderStatus =
  | "pending_confirmation"
  | "awaiting_payment"
  | "paid"
  | "processing"
  | "ready_for_dispatch"
  | "shipped"
  | "delivered"
  | "cancelled";

/** The normal path an order takes, in order. Cancelled sits outside it. */
export const ORDER_FLOW: Exclude<OrderStatus, "cancelled">[] = [
  "pending_confirmation",
  "awaiting_payment",
  "paid",
  "processing",
  "ready_for_dispatch",
  "shipped",
  "delivered",
];

/** How each status reads to a customer. */
export const customerStatus: Record<OrderStatus, { label: string; text: string }> = {
  pending_confirmation: { label: "Order received", text: "We're checking stock and your delivery fee." },
  awaiting_payment: { label: "Awaiting payment", text: "We've sent the total and bank details on WhatsApp." },
  paid: { label: "Payment confirmed", text: "Your transfer has reached us." },
  processing: { label: "Being prepared", text: "We're getting your items and testing them." },
  ready_for_dispatch: { label: "Packed", text: "Checked, packed and ready to send." },
  shipped: { label: "On the way", text: "Your order is with the rider or courier." },
  delivered: { label: "Delivered", text: "Enjoy your new setup." },
  cancelled: {
    label: "Cancelled",
    text: "This order was cancelled. Message us on WhatsApp with any questions.",
  },
};

/** How each status reads in the admin. */
export const adminStatusLabels: Record<OrderStatus, string> = {
  pending_confirmation: "Pending confirmation",
  awaiting_payment: "Awaiting payment",
  paid: "Paid",
  processing: "Processing",
  ready_for_dispatch: "Ready for dispatch",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const ALL_STATUSES = [...ORDER_FLOW, "cancelled"] as OrderStatus[];

/** The 9 checks done before an order can be packed. Keys match inspection_keys() in the database. */
export const INSPECTION_CHECKS = [
  { key: "supplier_confirmed", label: "Supplier confirmed stock and price" },
  { key: "correct_model", label: "Correct model and specs" },
  { key: "no_damage", label: "No damage, seals intact" },
  { key: "tested", label: "Powered on and tested" },
  { key: "accessories_complete", label: "All cables and accessories in the box" },
  { key: "photographed", label: "Photographed for the customer" },
  { key: "payment_confirmed", label: "Payment seen in the bank account" },
  { key: "delivery_verified", label: "Delivery address and phone confirmed" },
  { key: "packaged_labelled", label: "Packed and labelled with the order number" },
] as const;

export type InspectionKey = (typeof INSPECTION_CHECKS)[number]["key"];

/** Some or all of the 9 checks, each true or false, and nothing else. */
export function isValidInspection(value: unknown): value is Partial<Record<InspectionKey, boolean>> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const keys = INSPECTION_CHECKS.map((c) => c.key as string);
  return Object.entries(value).every(([k, v]) => keys.includes(k) && typeof v === "boolean");
}

/** Plain words for every reason the database can refuse an order change. */
export function orderErrorMessage(code: string, detail?: string | null): string {
  switch (code) {
    case "DELIVERY_FEE_REQUIRED":
      return "Add and save the delivery fee first.";
    case "PAYMENT_REFERENCE_REQUIRED":
      return "Add the transfer reference from your bank app.";
    case "INSPECTION_INCOMPLETE":
      return "Tick all 9 inspection checks first.";
    case "CANCEL_REASON_REQUIRED":
      return "Say why the order is being cancelled.";
    case "ORDER_NOT_FOUND":
      return "That order doesn't exist.";
    case "ORDER_LOCKED":
      return "Delivered and cancelled orders can't change, except their notes.";
    case "NOT_AUTHORIZED":
      return "Your account can't change orders.";
    case "TRANSITION_NOT_ALLOWED": {
      const [from, to] = (detail ?? "").split(" -> ") as [OrderStatus, OrderStatus];
      if (adminStatusLabels[from] && adminStatusLabels[to]) {
        return `An order that is ${adminStatusLabels[from].toLowerCase()} can't be marked ${adminStatusLabels[to].toLowerCase()}.`;
      }
      return "That step isn't allowed from the order's current status.";
    }
    case "FIELD_NOT_EDITABLE":
      if (detail === "delivery_fee_ngn") return "The delivery fee can't change once the order is paid.";
      if (detail === "inspection")
        return "The checklist can only change while the order is paid or being prepared.";
      if (detail === "address") return "The address can't change once the order has shipped.";
      return "That can't be changed on this order.";
    default:
      return "Couldn't update the order. Please try again.";
  }
}
