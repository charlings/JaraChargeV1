import { track } from "@vercel/analytics";

/**
 * Shop events for Vercel Analytics (custom events need a Pro plan; elsewhere they do nothing).
 * Never send names, phone numbers or addresses: amounts and counts only.
 */
export type ShopEvent =
  | { name: "Add to cart"; props: { type: "product" | "bundle"; price: number } }
  | { name: "Checkout started"; props: { items: number; value: number } }
  | { name: "Order placed"; props: { items: number; value: number } };

export function trackShop(event: ShopEvent) {
  try {
    track(event.name, event.props);
  } catch {
    // Analytics must never break the shop.
  }
}
