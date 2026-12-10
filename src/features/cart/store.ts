"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * Cart lives in the browser (localStorage). Prices here are only what was shown when the
 * item was added; the server re-prices everything at checkout (create_order).
 */

import { MAX_LINE_QUANTITY, type CartCheckResult } from "./shared";
import { trackShop } from "@/lib/analytics";

export { MAX_LINE_QUANTITY, type CartCheckResult };

export type CartItemType = "product" | "bundle";

export type CartLine = {
  key: string; // `${type}:${id}`
  type: CartItemType;
  id: string;
  slug: string;
  name: string;
  imageUrl: string | null;
  unitPrice: number; // whole naira, as displayed when added
  quantity: number;
  maxQuantity: number; // stock count for tracked items, otherwise MAX_LINE_QUANTITY
};

type AddInput = Omit<CartLine, "key" | "quantity" | "maxQuantity"> & {
  quantity?: number;
  maxQuantity?: number;
};

type CartState = {
  lines: CartLine[];
  add: (item: AddInput) => void;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  /** Apply the server's current prices and availability (see checkCart). */
  sync: (results: CartCheckResult[]) => void;
};

const clamp = (n: number, max: number) => Math.max(1, Math.min(Math.floor(n), max));

export const cartKey = (type: CartItemType, id: string) => `${type}:${id}`;

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      lines: [],
      add: (item) => {
        trackShop({ name: "Add to cart", props: { type: item.type, price: item.unitPrice } });
        set((state) => {
          const key = cartKey(item.type, item.id);
          const max = Math.min(item.maxQuantity ?? MAX_LINE_QUANTITY, MAX_LINE_QUANTITY);
          const existing = state.lines.find((l) => l.key === key);
          if (existing) {
            return {
              lines: state.lines.map((l) =>
                l.key === key
                  ? {
                      ...l,
                      ...item,
                      key,
                      maxQuantity: max,
                      quantity: clamp(l.quantity + (item.quantity ?? 1), max),
                    }
                  : l,
              ),
            };
          }
          return {
            lines: [
              ...state.lines,
              { ...item, key, maxQuantity: max, quantity: clamp(item.quantity ?? 1, max) },
            ],
          };
        });
      },
      setQuantity: (key, quantity) =>
        set((state) => ({
          lines: state.lines.map((l) =>
            l.key === key ? { ...l, quantity: clamp(quantity, l.maxQuantity) } : l,
          ),
        })),
      remove: (key) => set((state) => ({ lines: state.lines.filter((l) => l.key !== key) })),
      clear: () => set({ lines: [] }),
      sync: (results) =>
        set((state) => ({
          lines: state.lines.flatMap((l) => {
            const r = results.find((x) => x.key === l.key);
            if (!r) return [l];
            if (!r.available) return [];
            const max = Math.min(r.maxQuantity, MAX_LINE_QUANTITY);
            return [
              { ...l, name: r.name, unitPrice: r.price, maxQuantity: max, quantity: clamp(l.quantity, max) },
            ];
          }),
        })),
    }),
    {
      name: "jaracharge-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ lines: state.lines }),
    },
  ),
);

export const selectCount = (s: CartState) => s.lines.reduce((n, l) => n + l.quantity, 0);
export const selectSubtotal = (s: CartState) => s.lines.reduce((n, l) => n + l.unitPrice * l.quantity, 0);

/* ─── Drawer + order note (UI state) ──────────────────────────────────────── */

type CartUIState = {
  drawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
};

/** Whether the slide-in cart is open. Not persisted. */
export const useCartUI = create<CartUIState>()((set) => ({
  drawerOpen: false,
  openDrawer: () => set({ drawerOpen: true }),
  closeDrawer: () => set({ drawerOpen: false }),
}));

type NoteState = { note: string; setNote: (note: string) => void };

/** Order note typed in the cart; sent with the order at checkout. */
export const useOrderNote = create<NoteState>()(
  persist((set) => ({ note: "", setNote: (note) => set({ note: note.slice(0, 500) }) }), {
    name: "jaracharge-order-note",
    storage: createJSONStorage(() => localStorage),
  }),
);
