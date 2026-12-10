import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { formatWhen } from "@/components/admin/order-badges";
import { PageHeader } from "@/components/admin/page-header";
import { Badge, Table } from "@/components/admin/ui";
import { listPages } from "@/features/admin/settings";
import { pageAddress } from "@/features/catalog/pages";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "Pages" };

export default function PagesPage() {
  return (
    <>
      <PageHeader
        title="Pages"
        description="Policies and other pages on the store, written in Markdown. Owner only."
      />
      <Suspense fallback={<div className="rounded-card bg-offwhite mt-8 h-64 animate-pulse" aria-hidden />}>
        <Body />
      </Suspense>
    </>
  );
}

async function Body() {
  await requireOwner();
  const pages = await listPages();
  return (
    <Table className="mt-8">
      <thead>
        <tr>
          <th>Page</th>
          <th>Address</th>
          <th>Last edited</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {pages.map((p) => (
          <tr key={p.slug}>
            <td>
              <Link href={`/admin/pages/${p.slug}`} className="hover:text-blue font-semibold">
                {p.title}
              </Link>
            </td>
            <td className="text-slate">{pageAddress(p.slug)}</td>
            <td className="text-slate">{formatWhen(p.updated_at)}</td>
            <td className="text-right">
              {/^draft\b/i.test(p.body.trim()) && <Badge tone="amber">Still a draft</Badge>}
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
