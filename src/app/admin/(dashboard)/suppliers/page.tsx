import type { Metadata } from "next";
import { Suspense } from "react";
import { ComingSoon, PageHeader } from "@/components/admin/page-header";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "Suppliers" };

export default function SuppliersPage() {
  return (
    <>
      <PageHeader title="Suppliers" description="Who you buy from and what they charge. Owner only." />
      <Suspense>
        <Body />
      </Suspense>
    </>
  );
}

async function Body() {
  await requireOwner();
  return (
    <ComingSoon
      milestone="M2"
      items={[
        "Contacts, location, notes and a score out of 100",
        "Cost per product per supplier, with the preferred supplier marked",
      ]}
    />
  );
}
