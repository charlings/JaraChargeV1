import type { Metadata } from "next";
import { Suspense } from "react";
import { ComingSoon, PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage() {
  return (
    <>
      <PageHeader title="Products" description="Everything in the catalogue, published or not." />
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
        "Add, edit, duplicate and archive products",
        "Photos with drag-to-reorder, alt text and a main image",
        "Price, compare-at price, availability, lead time and specs",
      ]}
    />
  );
}
