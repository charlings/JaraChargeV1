import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { SupplierForm } from "@/components/admin/supplier-form";
import { Badge, Card, Table } from "@/components/admin/ui";
import { getSupplier } from "@/features/admin/queries";
import { marginPercent } from "@/features/admin/slug";
import { requireOwner } from "@/lib/auth";
import { formatNaira } from "@/lib/money";

export const metadata: Metadata = { title: "Supplier" };

export default function SupplierPage({ params }: PageProps<"/admin/suppliers/[id]">) {
  return (
    <Suspense fallback={<PageHeader title="Supplier" />}>
      <Supplier params={params} />
    </Suspense>
  );
}

async function Supplier({ params }: Pick<PageProps<"/admin/suppliers/[id]">, "params">) {
  await requireOwner();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const supplier = await getSupplier(id);
  if (!supplier) notFound();
  const { product_suppliers: links, ...details } = supplier;

  return (
    <>
      <PageHeader title={supplier.name} description={supplier.location ?? undefined} />
      <div className="mt-8 space-y-8">
        <SupplierForm supplier={details} />
        <Card title="Products from this supplier" description="Add costs from a product's page.">
          {links.length === 0 ? (
            <p className="text-slate text-sm">None yet.</p>
          ) : (
            <Table className="border-0">
              <thead>
                <tr>
                  <th>Product</th>
                  <th className="text-right">Cost</th>
                  <th className="text-right">Price</th>
                  <th>Margin</th>
                  <th>Quoted</th>
                </tr>
              </thead>
              <tbody>
                {links.map((l) => {
                  const m = l.product ? marginPercent(l.product.price_ngn, l.cost_ngn) : null;
                  return (
                    <tr key={l.product?.id}>
                      <td>
                        {l.product ? (
                          <Link
                            href={`/admin/products/${l.product.id}`}
                            className="font-semibold hover:underline"
                          >
                            {l.product.name}
                          </Link>
                        ) : (
                          "—"
                        )}
                        {l.is_preferred && (
                          <span className="ml-2">
                            <Badge tone="blue">Preferred</Badge>
                          </span>
                        )}
                      </td>
                      <td className="text-right tabular-nums">{formatNaira(l.cost_ngn)}</td>
                      <td className="text-right tabular-nums">
                        {l.product ? formatNaira(l.product.price_ngn) : "—"}
                      </td>
                      <td>
                        {m === null ? (
                          "—"
                        ) : (
                          <Badge tone={m < 10 ? "red" : m < 15 ? "amber" : "green"}>{m}%</Badge>
                        )}
                      </td>
                      <td className="text-slate">{l.last_quoted_at ?? "—"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </Table>
          )}
        </Card>
      </div>
    </>
  );
}
