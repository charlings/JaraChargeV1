/** Cart facts shared by the browser store and server actions. */

export const MAX_LINE_QUANTITY = 10;

/** What the server says about one cart line right now. */
export type CartCheckResult =
  | { key: string; available: true; name: string; price: number; maxQuantity: number }
  | { key: string; available: false };
