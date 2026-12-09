import type { Metadata } from "next";
import { Suspense } from "react";
import { TrackForm } from "@/components/store/track-form";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Check where your JaraCharge order is with your order number and WhatsApp number.",
};

export default function TrackPage() {
  return (
    <div className="bg-offwhite">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="font-display text-navy text-2xl font-extrabold tracking-tight uppercase sm:text-3xl">
          Track your order
        </h1>
        <p className="text-slate mt-2 text-sm">See where your order is, from confirmation to your door.</p>
        <div className="mt-8">
          <Suspense fallback={<div className="rounded-card h-48 animate-pulse bg-white" aria-busy="true" />}>
            <TrackForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
