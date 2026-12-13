import type { Metadata } from "next";
import { CartView } from "@/components/store/cart-view";

export const metadata: Metadata = { title: "Your cart", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
      <h1 className="text-fg text-[2rem] leading-[1.1] font-semibold tracking-[-0.035em] sm:text-[2.5rem]">
        Your cart
      </h1>
      <div className="mt-8">
        <CartView />
      </div>
    </div>
  );
}
