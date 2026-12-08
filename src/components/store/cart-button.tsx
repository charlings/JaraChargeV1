"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { ShoppingBag } from "lucide-react";
import { selectCount, useCart } from "@/features/cart/store";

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
  const shown = hydrated ? count : 0;

  return (
    <Link
      href="/cart"
      className="rounded-control text-ink hover:bg-offwhite relative grid size-10 place-items-center"
      aria-label={shown ? `Cart, ${shown} item${shown === 1 ? "" : "s"}` : "Cart, empty"}
    >
      <ShoppingBag className="size-5" aria-hidden />
      {shown > 0 && (
        <span className="bg-blue absolute -top-0.5 -right-0.5 grid min-w-5 place-items-center rounded-full px-1 text-[11px] leading-5 font-bold text-white">
          {shown > 99 ? "99+" : shown}
        </span>
      )}
    </Link>
  );
}
