import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CategoryForm } from "@/components/admin/category-form";
import { PageHeader } from "@/components/admin/page-header";
import { getCategory, listCategories } from "@/features/admin/queries";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "Edit category" };

export default function EditCategoryPage({ params }: PageProps<"/admin/categories/[id]">) {
  return (
    <Suspense fallback={<PageHeader title="Edit category" />}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: Pick<PageProps<"/admin/categories/[id]">, "params">) {
  await requireOwner();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [category, all] = await Promise.all([getCategory(id), listCategories()]);
  if (!category) notFound();
  const productCount = all.find((c) => c.id === id)?.productCount ?? 0;
  return (
    <>
      <PageHeader
        title={category.name}
        description={`${productCount} product${productCount === 1 ? "" : "s"}`}
      />
      <div className="mt-8">
        <CategoryForm category={category} productCount={productCount} />
      </div>
    </>
  );
}
