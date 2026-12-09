import type { Metadata } from "next";
import { Suspense } from "react";
import { ComingSoon, PageHeader } from "@/components/admin/page-header";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "Reports" };

export default function ReportsPage() {
  return (
    <>
      <PageHeader title="Reports" description="Sales and profit over time. Owner only." />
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
      milestone="M7"
      items={["Sales and profit by day, week or month", "Top products and categories, average order value"]}
    />
  );
}
