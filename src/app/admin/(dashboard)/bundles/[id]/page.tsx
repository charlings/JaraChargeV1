import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BundleForm } from "@/components/admin/bundle-form";
import { PageHeader } from "@/components/admin/page-header";
import { StatusBadge } from "@/components/admin/ui";
import { getBundle, productOptions } from "@/features/admin/queries";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "Edit combo" };

export default function EditBundlePage({ params }: PageProps<"/admin/bundles/[id]">) {
  return (
    <Suspense fallback={<PageHeader title="Edit combo" />}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: Pick<PageProps<"/admin/bundles/[id]">, "params">) {
  await requireOwner();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [bundle, products] = await Promise.all([getBundle(id), productOptions()]);
  if (!bundle) notFound();
  return (
    <>
      <PageHeader title={bundle.name} actions={<StatusBadge value={bundle.status} />} />
      <div className="mt-8">
        <BundleForm key={bundle.id} bundle={bundle} products={products} />
      </div>
    </>
  );
}
