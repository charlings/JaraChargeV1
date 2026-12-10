import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { SupplierForm } from "@/components/admin/supplier-form";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "New supplier" };

export default function NewSupplierPage() {
  return (
    <>
      <PageHeader title="New supplier" />
      <div className="mt-8">
        <Suspense>
          <OwnerOnly />
        </Suspense>
      </div>
    </>
  );
}

async function OwnerOnly() {
  await requireOwner();
  return <SupplierForm supplier={null} />;
}
