"use client";

import { useSyncExternalStore } from "react";
import { ShoppingBag } from "lucide-react";
import { selectCount, useCart, useCartUI } from "@/features/cart/store";

const subscribe = () => () => {};

/** True only after hydration, so the server HTML (empty cart) never mismatches. */
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export function CartButton() {
  const hydrated = useHydrated();
  const count = useCart(selectCount);
  const openDrawer = useCartUI((s) => s.openDrawer);
  const shown = hydrated ? count : 0;

  return (
    <button
      type="button"
      onClick={openDrawer}
      className="text-fg hover:bg-sunken relative grid size-10 place-items-center rounded-full"
      aria-label={shown ? `Open cart, ${shown} item${shown === 1 ? "" : "s"}` : "Open cart, empty"}
      aria-haspopup="dialog"
    >
      <ShoppingBag className="size-[18px]" aria-hidden />
      {shown > 0 && (
        <span className="bg-accent text-accent-fg num absolute top-0.5 right-0.5 grid min-w-[17px] place-items-center rounded-full px-1 text-[10px] leading-[17px] font-medium ring-2 ring-white">
          {shown > 99 ? "99+" : shown}
        </span>
      )}
    </button>
  );
}
