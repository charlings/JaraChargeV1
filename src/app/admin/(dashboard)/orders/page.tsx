import type { Metadata } from "next";
import { Suspense } from "react";
import { ComingSoon, PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Orders" };

export default function OrdersPage() {
  return (
    <>
      <PageHeader title="Orders" description="Every order from the store, newest first." />
      <Suspense>
        <Body />
      </Suspense>
    </>
  );
}

async function Body() {
  await requireAdmin();
  return (
    <ComingSoon
      milestone="M6"
      items={[
        "Status tabs: pending, awaiting payment, paid, processing, ready, shipped",
        "Order page with delivery fee, Send payment details and the inspection checklist",
        "One-tap WhatsApp updates to the customer",
      ]}
    />
  );
}
