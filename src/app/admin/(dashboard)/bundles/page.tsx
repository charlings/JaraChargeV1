import type { Metadata } from "next";
import { Suspense } from "react";
import { ComingSoon, PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Combos" };

export default function BundlesPage() {
  return (
    <>
      <PageHeader title="Combos" description="Fixed sets sold together at a lower price." />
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
        "Pick products and quantities, set the combo price",
        "Background photo and description for the home page carousel",
        "The saving against buying each item",
      ]}
    />
  );
}
