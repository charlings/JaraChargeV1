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
import { buttonClass, Card } from "@/components/admin/ui";
import { cn } from "@/lib/utils";
import { adminNames, getOrder, getOrderCosts, storeSettings } from "@/features/admin/orders";
import { adminStatusLabels, INSPECTION_CHECKS, ORDER_FLOW, type OrderStatus } from "@/features/orders/status";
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
        className="text-muted hover:text-fg mb-3 inline-flex items-center gap-1 text-sm"
      >
        <ChevronLeft className="size-4" aria-hidden /> Orders
      </Link>
      <PageHeader
        title={<span className="num tracking-[-0.03em]">{order.reference}</span>}
        description={`Placed ${formatWhen(order.created_at)}${order.status === "pending_confirmation" && !order.whatsapp_opened_at ? " · WhatsApp not opened yet" : ""}`}
        actions={<OrderStatusBadge status={order.status} />}
      />

      {order.status !== "cancelled" && <Progress status={order.status} />}

      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_360px] xl:items-start">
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
            <ul className="divide-hairline divide-y">
              {order.items.map((item) => (
                <li key={item.id} className="flex justify-between gap-4 py-3 first:pt-0">
                  <div className="min-w-0">
                    <p className="font-medium">
                      {item.name} <span className="text-muted num font-normal">× {item.quantity}</span>
                    </p>
                    <p className="text-muted mt-0.5 text-xs">
                      <span className="num">{item.sku ?? (item.item_type === "bundle" ? "Combo" : "")}</span>{" "}
                      · <span className="num">{formatNaira(item.unit_price_ngn)}</span> each
                    </p>
                    {item.components && (
                      <p className="text-muted mt-0.5 text-xs">
                        Includes{" "}
                        {item.components
                          .map((c) => `${c.name}${c.quantity > 1 ? ` × ${c.quantity}` : ""}`)
                          .join(", ")}
                      </p>
                    )}
                  </div>
                  <p className="num font-medium whitespace-nowrap">{formatNaira(item.line_total_ngn)}</p>
                </li>
              ))}
            </ul>
            <dl className="border-hairline mt-2 space-y-2 border-t pt-4 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Items</dt>
                <dd className="num">{formatNaira(order.subtotal_ngn)}</dd>
              </div>
              <div className="flex items-center justify-between gap-4">
                <dt className="text-muted">Delivery fee</dt>
                <dd>
                  <DeliveryFee orderId={order.id} value={order.delivery_fee_ngn} editable={feeEditable} />
                </dd>
              </div>
              <div className="flex justify-between pt-1 text-base">
                <dt className="font-semibold">Total</dt>
                <dd className="num font-medium">
                  {formatNaira(order.total_ngn)}
                  {order.delivery_fee_ngn === null && (
                    <span className="text-muted ml-1 font-sans text-xs font-normal">+ delivery</span>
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
            <ol>
              {order.events.map((e, i) => (
                <li key={e.id} className="relative flex gap-3 pb-5 text-sm last:pb-0">
                  {i < order.events.length - 1 && (
                    <span className="bg-hairline absolute top-4 bottom-0 left-[3.5px] w-px" aria-hidden />
                  )}
                  <span
                    className={cn(
                      "ring-surface relative mt-1.5 size-2 shrink-0 rounded-full ring-4",
                      i === order.events.length - 1 ? "bg-accent" : "bg-fg/35",
                    )}
                    aria-hidden
                  />
                  <div>
                    <p className="font-medium">
                      {e.from_status ? adminStatusLabels[e.to_status] : "Order placed"}
                      <span className="text-muted font-normal">
                        {" "}
                        · {formatWhen(e.created_at)} ·{" "}
                        {e.actor_id ? (names[e.actor_id] ?? "Admin") : e.from_status ? "System" : "Customer"}
                      </span>
                    </p>
                    {e.note && <p className="text-muted">{e.note}</p>}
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
              <p className="font-medium">
                <Link href={`/admin/customers/${order.customer_id}`} className="hover:underline">
                  {order.customer_name}
                </Link>
              </p>
              <p className="text-muted flex items-center gap-2">
                <Phone className="size-4" aria-hidden />{" "}
                <span className="num">{formatPhoneLocal(order.customer_phone)}</span>
              </p>
              {order.customer_email && <p className="text-muted">{order.customer_email}</p>}
              <p className="text-muted flex gap-2">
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
                className={buttonClass("secondary", "md", "w-full")}
              >
                <MessageCircle className="size-4" aria-hidden /> Message customer
              </a>
            </div>
          </Card>

          {(order.payment_reference || order.paid_at) && (
            <Card title="Payment">
              <dl className="space-y-1.5 text-sm">
                <div className="flex justify-between gap-3">
                  <dt className="text-muted">Transfer reference</dt>
                  <dd className="num text-xs break-all">{order.payment_reference ?? "—"}</dd>
                </div>
                {order.paid_at && (
                  <div className="flex justify-between">
                    <dt className="text-muted">Marked paid</dt>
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

const STEPS: readonly OrderStatus[] = ORDER_FLOW;

/** Where the order sits on its way from placed to delivered. */
function Progress({ status }: { status: OrderStatus }) {
  const at = STEPS.indexOf(status);
  return (
    <div className="mt-6">
      <p className="text-muted mb-2 text-xs sm:hidden">
        Step <span className="num">{at + 1}</span> of <span className="num">{STEPS.length}</span>
      </p>
      <ol
        aria-label="Order progress"
        className="grid gap-1.5"
        style={{ gridTemplateColumns: `repeat(${STEPS.length}, minmax(0, 1fr))` }}
      >
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === at ? "step" : undefined} className="min-w-0">
            <span
              className={cn(
                "block h-1 rounded-full",
                i < at ? "bg-fg/70" : i === at ? "bg-accent" : "bg-sunken",
              )}
              aria-hidden
            />
            <span
              className={cn(
                "mt-2 hidden truncate text-xs sm:block",
                i === at ? "text-fg font-medium" : i < at ? "text-muted" : "text-muted/70",
              )}
            >
              {adminStatusLabels[s]}
            </span>
            <span className="sr-only sm:hidden">{adminStatusLabels[s]}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
