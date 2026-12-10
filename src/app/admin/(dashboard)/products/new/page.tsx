import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import { listCategories } from "@/features/admin/queries";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "New product" };

export default function NewProductPage() {
  return (
    <>
      <PageHeader title="New product" />
      <div className="mt-8">
        <Suspense>
          <NewProduct />
        </Suspense>
      </div>
    </>
  );
}

async function NewProduct() {
  await requireOwner();
  const categories = await listCategories();
  return <ProductForm product={null} categories={categories.map((c) => ({ id: c.id, name: c.name }))} />;
}
