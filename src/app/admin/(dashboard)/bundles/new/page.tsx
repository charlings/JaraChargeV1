import type { Metadata } from "next";
import { Suspense } from "react";
import { BundleForm } from "@/components/admin/bundle-form";
import { PageHeader } from "@/components/admin/page-header";
import { productOptions } from "@/features/admin/queries";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "New combo" };

export default function NewBundlePage() {
  return (
    <>
      <PageHeader title="New combo" />
      <div className="mt-8">
        <Suspense>
          <NewBundle />
        </Suspense>
      </div>
    </>
  );
}

async function NewBundle() {
  await requireOwner();
  return <BundleForm bundle={null} products={await productOptions()} />;
}
