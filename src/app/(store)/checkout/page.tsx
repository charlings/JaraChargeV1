import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CheckoutForm } from "@/components/store/checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <nav aria-label="Breadcrumb" className="text-muted flex items-center gap-1.5 text-xs">
          <Link href="/cart" className="hover:text-fg">
            Cart
          </Link>
          <ChevronRight className="size-3.5" aria-hidden />
          <span className="text-fg font-semibold">Checkout</span>
        </nav>
        <h1 className="text-fg mt-3 text-[2rem] leading-[1.1] font-semibold tracking-[-0.035em] sm:text-[2.5rem]">
          Checkout
        </h1>
        <div className="mt-8">
          <CheckoutForm />
        </div>
      </div>
    </div>
  );
}
