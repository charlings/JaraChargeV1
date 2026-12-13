import { Download, Plus, ImageOff } from "lucide-react";
import type { Metadata } from "next";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ListFilters } from "@/components/admin/list-filters";
import { PageHeader } from "@/components/admin/page-header";
import { ProductRowActions } from "@/components/admin/product-row-actions";
import {
  availabilityLabels,
  AvailabilityBadge,
  Badge,
  buttonClass,
  ButtonLink,
  EmptyState,
  StatusBadge,
  Table,
} from "@/components/admin/ui";
import { listCategories, listProducts } from "@/features/admin/queries";
import { resolveImageUrl } from "@/features/catalog/types";
import { requireAdmin } from "@/lib/auth";
import { formatNaira } from "@/lib/money";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage({ searchParams }: PageProps<"/admin/products">) {
  return (
    <Suspense fallback={<PageHeader title="Products" />}>
      <Products searchParams={searchParams} />
    </Suspense>
  );
}

async function Products({ searchParams }: Pick<PageProps<"/admin/products">, "searchParams">) {
  const admin = await requireAdmin();
  const owner = admin.role === "owner";
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const filters = {
    q: one(sp.q),
    category: one(sp.category),
    status: one(sp.status),
    availability: one(sp.availability),
  };
  const [categories, products] = await Promise.all([listCategories(), listProducts(filters)]);
  const filtered = Object.values(filters).some(Boolean);

  return (
    <>
      <PageHeader
        title="Products"
        description={
          owner
            ? "Everything in the catalogue. Archived products are hidden unless you filter for them."
            : "Staff can change stock in Inventory."
        }
        actions={
          <div className="flex flex-wrap gap-2">
            {/* A plain link: the CSV is a file download, not a page. */}
            <a href="/admin/products/export.csv" className={buttonClass("secondary")}>
              <Download className="size-4" aria-hidden /> Export CSV
            </a>
            {owner ? (
              <ButtonLink href="/admin/products/new">
                <Plus className="size-4" aria-hidden /> New product
              </ButtonLink>
            ) : (
              <ButtonLink href="/admin/inventory" variant="secondary">
                Go to Inventory
              </ButtonLink>
            )}
          </div>
        }
      />
      <div className="mt-8 space-y-4">
        <ListFilters
          placeholder="Search name, SKU or brand"
          selects={[
            {
              name: "category",
              label: "All categories",
              options: categories.map((c) => ({ value: c.id, label: c.name })),
            },
            {
              name: "status",
              label: "Active products",
              options: [
                { value: "published", label: "Published" },
                { value: "draft", label: "Drafts" },
                { value: "archived", label: "Archived" },
              ],
            },
            {
              name: "availability",
              label: "Any availability",
              options: Object.entries(availabilityLabels).map(([value, label]) => ({ value, label })),
            },
          ]}
        />
        {products.length === 0 ? (
          <EmptyState
            title={filtered ? "No products match" : "No products yet"}
            text={
              filtered
                ? "Try another search or clear the filters."
                : "Add your first product, or import a CSV."
            }
            action={
              owner && !filtered ? <ButtonLink href="/admin/products/new">New product</ButtonLink> : undefined
            }
          />
        ) : (
          <>
            <p className="text-muted text-sm">
              {products.length} product{products.length === 1 ? "" : "s"}
            </p>
            <Table>
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th className="text-right">Price</th>
                  <th>Availability</th>
                  <th>Status</th>
                  {owner && <th className="sr-only">Actions</th>}
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const url = resolveImageUrl(p.image);
                  const href = owner
                    ? `/admin/products/${p.id}`
                    : `/admin/inventory?q=${encodeURIComponent(p.sku)}`;
                  return (
                    <tr key={p.id}>
                      <td>
                        <Link href={href} className="group flex items-center gap-3">
                          <span
                            className={cn(
                              "border-hairline relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-lg border",
                              url ? "bg-white" : "bg-sunken text-muted",
                            )}
                          >
                            {!url && <ImageOff className="size-4" aria-hidden />}
                            {url && (
                              <Image
                                src={url}
                                alt=""
                                fill
                                sizes="48px"
                                className="object-contain p-1 mix-blend-multiply"
                              />
                            )}
                          </span>
                          <span className="min-w-0">
                            <span className="block max-w-xs truncate font-medium group-hover:underline">
                              {p.name}
                            </span>
                            <span className="text-muted num text-xs">{p.sku}</span>
                            {p.is_featured && (
                              <span className="ml-2">
                                <Badge tone="neutral">Featured</Badge>
                              </span>
                            )}
                          </span>
                        </Link>
                      </td>
                      <td className="text-muted">{p.category?.name ?? "—"}</td>
                      <td className="num text-right font-medium">{formatNaira(p.price_ngn)}</td>
                      <td>
                        <AvailabilityBadge value={p.availability} />
                        {p.availability === "on_order" && p.lead_time_days !== null && (
                          <span className="text-muted num ml-1.5 text-xs">{p.lead_time_days}d</span>
                        )}
                      </td>
                      <td>
                        <StatusBadge value={p.status} />
                      </td>
                      {owner && (
                        <td>
                          <ProductRowActions id={p.id} name={p.name} status={p.status} />
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          </>
        )}
      </div>
    </>
  );
}
