import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackForm } from "@/components/store/track-form";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Check where your JaraCharge order is with your order number and WhatsApp number.",
};

export default function TrackPage() {
  return (
    <div>
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="text-fg text-[2rem] leading-[1.1] font-semibold tracking-[-0.035em] sm:text-[2.5rem]">
          Track your order
        </h1>
        <p className="text-muted mt-2 text-sm">See where your order is, from confirmation to your door.</p>
        <div className="mt-8">
          <Suspense fallback={<div className="h-48 animate-pulse rounded-2xl bg-white" aria-busy="true" />}>
            <TrackForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
