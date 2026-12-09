import type { Metadata } from "next";
import { Suspense } from "react";
import { ComingSoon, PageHeader } from "@/components/admin/page-header";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <>
      <PageHeader title="Categories" description="The six launch categories and their order on the store." />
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
      items={["Rename, reorder and hide categories", "Category image and intro text"]}
    />
  );
}
