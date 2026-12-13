import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { ProductForm } from "@/components/admin/product-form";
import { ProductPhotos } from "@/components/admin/product-photos";
import { ProductSuppliers } from "@/components/admin/product-suppliers";
import { StatusBadge } from "@/components/admin/ui";
import { getProduct, getProductSuppliers, listCategories, listSuppliers } from "@/features/admin/queries";
import { resolveImageUrl } from "@/features/catalog/types";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "Edit product" };

export default function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  return (
    <Suspense fallback={<PageHeader title="Edit product" />}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: Pick<PageProps<"/admin/products/[id]">, "params">) {
  await requireOwner();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [product, categories, costs, suppliers] = await Promise.all([
    getProduct(id),
    listCategories(),
    getProductSuppliers(id),
    listSuppliers(),
  ]);
  if (!product) notFound();

  return (
    <>
      <Link
        href="/admin/products"
        className="text-muted hover:text-fg mb-3 inline-flex items-center gap-1 text-sm"
      >
        <ChevronLeft className="size-4" aria-hidden /> Products
      </Link>
      <PageHeader
        title={product.name}
        description={<span className="num">{product.sku}</span>}
        actions={<StatusBadge value={product.status} />}
      />
      <div className="mt-8">
        <ProductForm
          key={product.id}
          product={product}
          categories={categories.map((c) => ({ id: c.id, name: c.name }))}
          photos={
            <ProductPhotos
              productId={product.id}
              productName={product.name}
              photos={product.images.map((i) => ({
                id: i.id,
                url: resolveImageUrl(i.storage_path) ?? "",
                alt: i.alt,
                is_primary: i.is_primary,
              }))}
            />
          }
          suppliers={
            <ProductSuppliers
              productId={product.id}
              price={product.price_ngn}
              rows={costs}
              supplierOptions={suppliers.filter((s) => s.is_active).map((s) => ({ id: s.id, name: s.name }))}
            />
          }
        />
      </div>
    </>
  );
}
