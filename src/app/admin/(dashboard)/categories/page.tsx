import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { CategoryReorder } from "@/components/admin/reorder-buttons";
import { Badge, ButtonLink, EmptyState, Table } from "@/components/admin/ui";
import { listCategories } from "@/features/admin/queries";
import { resolveImageUrl } from "@/features/catalog/types";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "Categories" };

export default function CategoriesPage() {
  return (
    <>
      <PageHeader
        title="Categories"
        description="The order here is the order on the store."
        actions={
          <ButtonLink href="/admin/categories/new">
            <Plus className="size-4" aria-hidden /> New category
          </ButtonLink>
        }
      />
      <div className="mt-8">
        <Suspense fallback={<div className="rounded-card bg-line/40 h-64 animate-pulse" />}>
          <CategoryTable />
        </Suspense>
      </div>
    </>
  );
}

async function CategoryTable() {
  await requireOwner();
  const categories = await listCategories();
  if (categories.length === 0) {
    return <EmptyState title="No categories yet" text="Add the categories customers will browse by." />;
  }
  return (
    <Table>
      <thead>
        <tr>
          <th className="w-24">Order</th>
          <th>Category</th>
          <th>Products</th>
          <th>Store</th>
        </tr>
      </thead>
      <tbody>
        {categories.map((c, i) => {
          const url = resolveImageUrl(c.image_path);
          return (
            <tr key={c.id}>
              <td>
                <CategoryReorder id={c.id} name={c.name} first={i === 0} last={i === categories.length - 1} />
              </td>
              <td>
                <Link href={`/admin/categories/${c.id}`} className="group flex items-center gap-3">
                  <span className="bg-stage relative size-11 shrink-0 overflow-hidden rounded-lg">
                    {url && <Image src={url} alt="" fill sizes="44px" className="object-cover" />}
                  </span>
                  <span>
                    <span className="block font-semibold group-hover:underline">{c.name}</span>
                    <span className="text-slate text-xs">/{c.slug}</span>
                  </span>
                </Link>
              </td>
              <td className="tabular-nums">{c.productCount}</td>
              <td>{c.is_active ? <Badge tone="green">Showing</Badge> : <Badge>Hidden</Badge>}</td>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
}
