import type { Metadata } from "next";
import { Suspense } from "react";
import { ComingSoon, PageHeader } from "@/components/admin/page-header";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" description="Store details customers see. Owner only." />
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
      items={[
        "WhatsApp number, bank details and announcement bar",
        "Policy pages, social links and admin users",
      ]}
    />
  );
}
