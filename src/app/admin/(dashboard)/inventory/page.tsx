import type { Metadata } from "next";
import { Suspense } from "react";
import { ComingSoon, PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Inventory" };

export default function InventoryPage() {
  return (
    <>
      <PageHeader title="Inventory" description="Availability and stock for every product in one table." />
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
      milestone="M2"
      items={[
        "Inline edits for availability, stock count and lead time",
        "Change availability for many products at once",
      ]}
    />
  );
}
