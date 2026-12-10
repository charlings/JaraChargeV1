import { ChevronLeft, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { formatWhen, OrderStatusBadge } from "@/components/admin/order-badges";
import {
  DeliveryFee,
  InspectionChecklist,
  NextStep,
  NotesCard,
  OrderCosts,
} from "@/components/admin/order-panels";
import { PageHeader } from "@/components/admin/page-header";
import { Card } from "@/components/admin/ui";
import { adminNames, getOrder, getOrderCosts, storeSettings } from "@/features/admin/orders";
import { adminStatusLabels, INSPECTION_CHECKS } from "@/features/orders/status";
import { requireAdmin } from "@/lib/auth";
import { formatNaira } from "@/lib/money";
import { formatPhoneLocal } from "@/lib/phone";
import { siteConfig } from "@/lib/site";
import { buildPaymentDetailsMessage, buildStatusMessage, waLink } from "@/lib/whatsapp";

export const metadata: Metadata = { title: "Order" };

export default function OrderPage({ params }: PageProps<"/admin/orders/[id]">) {
  return (
    <Suspense fallback={<PageHeader title="Order" />}>
      <Order params={params} />
    </Suspense>
  );
}

async function Order({ params }: Pick<PageProps<"/admin/orders/[id]">, "params">) {
  const admin = await requireAdmin();
  const owner = admin.role === "owner";
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [order, names, settings] = await Promise.all([getOrder(id), adminNames(), storeSettings()]);
  if (!order) notFound();
  const costs = owner ? await getOrderCosts(order) : null;

  const firstName = order.customer_name.trim().split(/\s+/)[0];
  const trackUrl = `${siteConfig.url}/track?ref=${order.reference}`;
  const bankReady = Boolean(settings.bank_name && settings.account_name && settings.account_number);
  const paymentLink =
    order.delivery_fee_ngn !== null && bankReady
      ? waLink(
          order.customer_phone,
          buildPaymentDetailsMessage({
            reference: order.reference,
            customerName: order.customer_name,
            subtotal: order.subtotal_ngn,
            deliveryFee: order.delivery_fee_ngn,
            bankName: settings.bank_name!,
            accountName: settings.account_name!,
            accountNumber: settings.account_number!,
            storeName: settings.store_name ?? undefined,
          }),
        )
      : null;
  const paymentBlocker =
    order.delivery_fee_ngn === null
      ? "Add and save the delivery fee first."
      : !bankReady
        ? "Add your bank details in Settings first."
        : null;
  const message = (kind: "paid" | "shipped" | "delivered") =>
    waLink(
      order.customer_phone,
      buildStatusMessage(kind, {
        customerName: order.customer_name,
        reference: order.reference,
        trackUrl,
        storeName: settings.store_name ?? undefined,
      }),
    );
  const inspectionDone = INSPECTION_CHECKS.filter((c) => order.inspection?.[c.key]).length;
  const feeEditable = order.status === "pending_confirmation" || order.status === "awaiting_payment";
  const inspectionEditable = order.status === "paid" || order.status === "processing";
  const showInspection =
    !["pending_confirmation", "awaiting_payment"].includes(order.status) || inspectionDone > 0;

  return (
    <>
      <Link
        href="/admin/orders"
        className="text-slate hover:text-ink mb-3 inline-flex items-center gap-1 text-sm"
      >
        <ChevronLeft className="size-4" aria-hidden /> Orders
      </Link>
      <PageHeader
        title={order.reference}
        description={`Placed ${formatWhen(order.created_at)}${order.status === "pending_confirmation" && !order.whatsapp_opened_at ? " · WhatsApp not opened yet" : ""}`}
        actions={<OrderStatusBadge status={order.status} />}
      />

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
        <div className="min-w-0 space-y-6">
          <NextStep
            orderId={order.id}
            status={order.status}
            cancelReason={order.cancel_reason}
            paymentLink={paymentLink}
            paymentBlocker={paymentBlocker}
            messages={{ paid: message("paid"), shipped: message("shipped"), delivered: message("delivered") }}
            inspectionDone={inspectionDone}
          />

          <Card title="Items">
            <ul className="divide-line divide-y">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 py-3 first:pt-0">
                  <div className="min-w-0">
                    <p className="font-semibold">
                      {item.name} <span className="text-slate font-normal">× {item.quantity}</span>
                    </p>
                    <p className="text-slate text-xs">
                      {item.sku ?? (item.item_type === "bundle" ? "Combo" : "")} ·{" "}
                      {formatNaira(item.unit_price_ngn)} each
                    </p>
                    {item.components && (
                      <p className="text-slate mt-0.5 text-xs">
                        Includes{" "}
                        {item.components
                          .map((c) => `${c.name}${c.quantity > 1 ? ` × ${c.quantity}` : ""}`)
                          .join(", ")}
                      </p>
                    )}
                  </div>
                  <p className="font-semibold whitespace-nowrap tabular-nums">
                    {formatNaira(item.line_total_ngn)}
                  </p>
                </li>
              ))}
            </ul>
            <dl className="border-line mt-2 space-y-2 border-t pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate">Items</dt>
                <dd className="tabular-nums">{formatNaira(order.subtotal_ngn)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-slate">Delivery fee</dt>
                <dd>
                  <DeliveryFee orderId={order.id} value={order.delivery_fee_ngn} editable={feeEditable} />
                </dd>
              </div>
              <div className="flex justify-between pt-1 text-base">
                <dt className="font-bold">Total</dt>
                <dd className="font-extrabold tabular-nums">
                  {formatNaira(order.total_ngn)}
                  {order.delivery_fee_ngn === null && (
                    <span className="text-slate ml-1 text-xs font-normal">+ delivery</span>
                  )}
                </dd>
              </div>
            </dl>
          </Card>

          {showInspection && (
            <InspectionChecklist
              // Remount when the saved checks change, so the boxes match the database.
              key={JSON.stringify(order.inspection ?? {})}
              orderId={order.id}
              value={order.inspection ?? {}}
              editable={inspectionEditable}
            />
          )}

          <Card title="Timeline">
            <ol className="space-y-4">
              {order.events.map((e) => (
                <li key={e.id} className="flex gap-3 text-sm">
                  <span className="bg-navy mt-1.5 size-2 shrink-0 rounded-full" aria-hidden />
                  <div>
                    <p className="font-semibold">
                      {e.from_status ? adminStatusLabels[e.to_status] : "Order placed"}
                      <span className="text-slate font-normal">
                        {" "}
                        · {formatWhen(e.created_at)} ·{" "}
                        {e.actor_id ? (names[e.actor_id] ?? "Admin") : e.from_status ? "System" : "Customer"}
                      </span>
                    </p>
                    {e.note && <p className="text-slate">{e.note}</p>}
                  </div>
                </li>
              ))}
            </ol>
          </Card>

          <NotesCard kind="order" id={order.id} value={order.notes} />
        </div>

        <div className="space-y-6">
          <Card title="Customer">
            <div className="space-y-3 text-sm">
              <p className="font-semibold">
                <Link href={`/admin/customers/${order.customer_id}`} className="hover:underline">
                  {order.customer_name}
                </Link>
              </p>
              <p className="text-slate flex items-center gap-2">
                <Phone className="size-4" aria-hidden /> {formatPhoneLocal(order.customer_phone)}
              </p>
              {order.customer_email && <p className="text-slate">{order.customer_email}</p>}
              <p className="text-slate flex gap-2">
                <MapPin className="mt-0.5 size-4 shrink-0" aria-hidden />
                <span>
                  {order.address}
                  <br />
                  {order.city}, {order.state}
                </span>
              </p>
              <a
                href={waLink(
                  order.customer_phone,
                  `Hi ${firstName}, it's JaraCharge about your order ${order.reference}.`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-control border-line hover:bg-offwhite inline-flex h-10 w-full items-center justify-center gap-2 border bg-white text-sm font-semibold"
              >
                <MessageCircle className="size-4" aria-hidden /> Message customer
              </a>
            </div>
          </Card>

          {(order.payment_reference || order.paid_at) && (
            <Card title="Payment">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-slate">Transfer reference</dt>
                  <dd className="font-mono text-xs break-all">{order.payment_reference ?? "—"}</dd>
                </div>
                {order.paid_at && (
                  <div className="flex justify-between">
                    <dt className="text-slate">Marked paid</dt>
                    <dd>{formatWhen(order.paid_at)}</dd>
                  </div>
                )}
              </dl>
            </Card>
          )}

          {costs && (
            <OrderCosts
              orderId={order.id}
              revenue={order.total_ngn}
              lines={order.items.map((item, i) => ({
                ...costs.lines[i],
                name: item.name,
                quantity: item.quantity,
              }))}
              packaging={costs.packaging}
              delivery={costs.delivery}
              notes={costs.notes}
              suppliers={costs.suppliers}
            />
          )}
        </div>
      </div>
    </>
  );
}
