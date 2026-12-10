import type { Metadata } from "next";
import { Suspense } from "react";
import { ImportWizard } from "@/components/admin/import-wizard";
import { PageHeader } from "@/components/admin/page-header";
import { loadImportContext } from "@/features/admin/csv-server";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "Import" };

export default function ImportPage() {
  return (
    <>
      <PageHeader
        title="Import"
        description="Add or update many products from a spreadsheet. You'll see every change before anything is saved."
      />
      <div className="mt-8 max-w-4xl">
        <Suspense fallback={<div className="rounded-card bg-line/40 h-64 animate-pulse" />}>
          <Wizard />
        </Suspense>
      </div>
    </>
  );
}

async function Wizard() {
  await requireOwner();
  return <ImportWizard ctx={await loadImportContext(true)} />;
}
