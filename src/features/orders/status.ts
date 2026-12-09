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
