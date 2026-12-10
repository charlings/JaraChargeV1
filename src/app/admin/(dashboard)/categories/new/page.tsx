import type { Metadata } from "next";
import { Suspense } from "react";
import { CategoryForm } from "@/components/admin/category-form";
import { PageHeader } from "@/components/admin/page-header";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "New category" };

export default function NewCategoryPage() {
  return (
    <>
      <PageHeader title="New category" />
      <div className="mt-8">
        <Suspense>
          <OwnerOnly />
        </Suspense>
      </div>
    </>
  );
}

async function OwnerOnly() {
  await requireOwner();
  return <CategoryForm category={null} />;
}
