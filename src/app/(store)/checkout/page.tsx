import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { CheckoutForm } from "@/components/store/checkout-form";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

export default function CheckoutPage() {
  return (
    <div className="bg-offwhite">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
        <nav aria-label="Breadcrumb" className="text-slate flex items-center gap-1.5 text-xs">
          <Link href="/cart" className="hover:text-ink">
            Cart
          </Link>
          <ChevronRight className="size-3.5" aria-hidden />
          <span className="text-ink font-semibold">Checkout</span>
        </nav>
        <h1 className="font-display text-navy mt-3 text-2xl font-extrabold tracking-tight uppercase sm:text-3xl">
          Checkout
        </h1>
        <div className="mt-8">
          <CheckoutForm />
        </div>
      </div>
    </div>
  );
}
