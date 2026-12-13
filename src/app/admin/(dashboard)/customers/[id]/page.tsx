import { ChevronLeft, MessageCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatWhen, OrderStatusBadge } from "@/components/admin/order-badges";
import { NotesCard } from "@/components/admin/order-panels";
import { PageHeader } from "@/components/admin/page-header";
import { buttonClass, Card, Table } from "@/components/admin/ui";
import { getCustomer } from "@/features/admin/orders";
import { requireAdmin } from "@/lib/auth";
import { formatNaira } from "@/lib/money";
import { formatPhoneLocal } from "@/lib/phone";
import { waLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Customer" };

export default function CustomerPage({ params }: PageProps<"/admin/customers/[id]">) {
  return (
    <Suspense fallback={<PageHeader title="Customer" />}>
      <Customer params={params} />
    </Suspense>
  );
}

async function Customer({ params }: Pick<PageProps<"/admin/customers/[id]">, "params">) {
  await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const c = await getCustomer(id);
  if (!c) notFound();
  const firstName = c.name.trim().split(/\s+/)[0];

  return (
    <>
      <Link
        href="/admin/customers"
        className="text-muted hover:text-fg mb-3 inline-flex items-center gap-1 text-sm"
      >
        <ChevronLeft className="size-4" aria-hidden /> Customers
      </Link>
      <PageHeader
        title={c.name}
        description={
          <>
            <span className="num">{formatPhoneLocal(c.phone)}</span> · {c.orders.length} order
            {c.orders.length === 1 ? "" : "s"} · <span className="num">{formatNaira(c.spent)}</span> spent
          </>
        }
        actions={
          <a
            href={waLink(c.phone, `Hi ${firstName}, it's JaraCharge.`)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass("secondary", "md")}
          >
            <MessageCircle className="size-4" aria-hidden /> Message on WhatsApp
          </a>
        }
      />
      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
        <Card title="Orders">
          <Table className="border-0">
            <thead>
              <tr>
                <th>Order</th>
                <th>Delivered to</th>
                <th className="text-right">Total</th>
                <th>Status</th>
                <th>Placed</th>
              </tr>
            </thead>
            <tbody>
              {c.orders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <Link href={`/admin/orders/${o.id}`} className="num font-medium hover:underline">
                      {o.reference}
                    </Link>
                  </td>
                  <td className="text-muted">
                    {o.city}, {o.state}
                  </td>
                  <td className="num text-right">{formatNaira(o.total_ngn)}</td>
                  <td>
                    <OrderStatusBadge status={o.status} />
                  </td>
                  <td className="text-muted whitespace-nowrap">{formatWhen(o.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </Table>
        </Card>
        <NotesCard kind="customer" id={c.id} value={c.notes} />
      </div>
    </>
  );
}
