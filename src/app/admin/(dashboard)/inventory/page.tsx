import type { Metadata } from "next";
import { Suspense } from "react";
import { InventoryTable } from "@/components/admin/inventory-table";
import { ListFilters } from "@/components/admin/list-filters";
import { PageHeader } from "@/components/admin/page-header";
import { availabilityLabels, EmptyState } from "@/components/admin/ui";
import { listCategories, listProducts } from "@/features/admin/queries";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = { title: "Inventory" };

export default function InventoryPage({ searchParams }: PageProps<"/admin/inventory">) {
  return (
    <>
      <PageHeader
        title="Inventory"
        description="Availability, stock and lead time for every active product. Changes show on the store within a minute."
      />
      <div className="mt-8">
        <Suspense fallback={<div className="rounded-card bg-line/40 h-64 animate-pulse" />}>
          <Inventory searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function Inventory({ searchParams }: Pick<PageProps<"/admin/inventory">, "searchParams">) {
  await requireAdmin();
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const filters = { q: one(sp.q), category: one(sp.category), availability: one(sp.availability) };
  const [categories, products] = await Promise.all([listCategories(), listProducts(filters)]);

  return (
    <div className="space-y-4">
      <ListFilters
        placeholder="Search name, SKU or brand"
        selects={[
          {
            name: "category",
            label: "All categories",
            options: categories.map((c) => ({ value: c.id, label: c.name })),
          },
          {
            name: "availability",
            label: "Any availability",
            options: Object.entries(availabilityLabels).map(([value, label]) => ({ value, label })),
          },
        ]}
      />
      {products.length === 0 ? (
        <EmptyState title="No products match" text="Try another search or clear the filters." />
      ) : (
        <InventoryTable
          rows={products.map((p) => ({
            id: p.id,
            name: p.name,
            sku: p.sku,
            categoryName: p.category?.name ?? "",
            availability: p.availability,
            stock_qty: p.stock_qty,
            lead_time_days: p.lead_time_days,
          }))}
        />
      )}
    </div>
  );
}
