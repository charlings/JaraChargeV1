import { Plus } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/admin/page-header";
import { Badge, ButtonLink, EmptyState, Table } from "@/components/admin/ui";
import { listSuppliers } from "@/features/admin/queries";
import { requireOwner } from "@/lib/auth";

export const metadata: Metadata = { title: "Suppliers" };

export default function SuppliersPage() {
  return (
    <>
      <PageHeader
        title="Suppliers"
        description="Who you buy from. Only you can see this page and the costs."
        actions={
          <ButtonLink href="/admin/suppliers/new">
            <Plus className="size-4" aria-hidden /> New supplier
          </ButtonLink>
        }
      />
      <div className="mt-8">
        <Suspense fallback={<div className="rounded-card bg-line/40 h-64 animate-pulse" />}>
          <SupplierTable />
        </Suspense>
      </div>
    </>
  );
}

async function SupplierTable() {
  await requireOwner();
  const suppliers = await listSuppliers();
  if (suppliers.length === 0) {
    return (
      <EmptyState
        title="No suppliers yet"
        text="Add the shops and importers you buy from, then link them to products with their cost."
        action={<ButtonLink href="/admin/suppliers/new">New supplier</ButtonLink>}
      />
    );
  }
  return (
    <Table>
      <thead>
        <tr>
          <th>Supplier</th>
          <th>Contact</th>
          <th>Products</th>
          <th>Score</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {suppliers.map((s) => (
          <tr key={s.id}>
            <td>
              <Link href={`/admin/suppliers/${s.id}`} className="font-semibold hover:underline">
                {s.name}
              </Link>
              {s.location && <p className="text-slate text-xs">{s.location}</p>}
            </td>
            <td className="text-slate">
              {s.contact_name ?? "—"}
              {s.whatsapp && <p className="text-xs">{s.whatsapp}</p>}
            </td>
            <td className="tabular-nums">{s.productCount}</td>
            <td className="tabular-nums">{s.score ?? "—"}</td>
            <td>{s.is_active ? <Badge tone="green">Active</Badge> : <Badge>Inactive</Badge>}</td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
