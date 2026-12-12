import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { Badge, ButtonLink, EmptyState, StatusBadge, Table } from "@/components/admin/ui";
import { listBundles } from "@/features/admin/queries";
import { resolveImageUrl } from "@/features/catalog/types";
import { requireAdmin } from "@/lib/auth";
import { formatNaira } from "@/lib/money";

export const metadata: Metadata = { title: "Combos" };

export default function BundlesPage() {
  return (
    <Suspense fallback={<PageHeader title="Combos" />}>
      <Bundles />
    </Suspense>
  );
}

async function Bundles() {
  const admin = await requireAdmin();
  const owner = admin.role === "owner";
  const bundles = await listBundles();

  return (
    <>
      <PageHeader
        title="Combos"
        description="Sets sold together at a lower price. Published combos show in the home page carousel."
        actions={
          owner && (
            <ButtonLink href="/admin/bundles/new">
              <Plus className="size-4" aria-hidden /> New combo
            </ButtonLink>
          )
        }
      />
      <div className="mt-8">
        {bundles.length === 0 ? (
          <EmptyState
            title="No combos yet"
            text="Group products people buy together, like a full desk setup or backup power."
          />
        ) : (
          <Table>
            <thead>
              <tr>
                <th>Combo</th>
                <th>Products</th>
                <th className="text-right">Price</th>
                <th className="text-right">Saving</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {bundles.map((b) => {
                const total = b.items.reduce((s, i) => s + (i.product?.price_ngn ?? 0) * i.quantity, 0);
                const saving = total - b.price_ngn;
                const blocked = b.items.some((i) => !i.product || i.product.availability === "out_of_stock");
                const url = resolveImageUrl(b.image_path);
                return (
                  <tr key={b.id}>
                    <td>
                      <Link
                        href={owner ? `/admin/bundles/${b.id}` : "#"}
                        className="group flex items-center gap-3"
                      >
                        <span className="bg-stage relative h-11 w-20 shrink-0 overflow-hidden rounded-lg">
                          {url && <Image src={url} alt="" fill sizes="80px" className="object-cover" />}
                        </span>
                        <span className="font-semibold group-hover:underline">{b.name}</span>
                      </Link>
                    </td>
                    <td className="text-slate">
                      {b.items.length} products
                      {blocked && (
                        <span className="ml-2">
                          <Badge tone="red">Item out of stock</Badge>
                        </span>
                      )}
                    </td>
                    <td className="text-right font-semibold tabular-nums">{formatNaira(b.price_ngn)}</td>
                    <td
                      className={
                        saving > 0
                          ? "text-ok text-right tabular-nums"
                          : "text-right text-red-600 tabular-nums dark:text-red-400"
                      }
                    >
                      {formatNaira(saving)}
                    </td>
                    <td>
                      <StatusBadge value={b.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </Table>
        )}
      </div>
    </>
  );
}
