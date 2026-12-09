import { CheckCircle2, MapPin, PackageSearch } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { BrandIcon } from "@/components/store/brand-icon";
import { AutoOpenWhatsApp } from "@/components/store/open-whatsapp";
import { getCustomerOrder } from "@/features/checkout/order";
import { formatNaira } from "@/lib/money";

export const metadata: Metadata = { title: "Your order", robots: { index: false, follow: false } };

const nextSteps = [
  { title: "Send the message", text: "Tap Send in WhatsApp so the order reaches us." },
  { title: "We confirm", text: "We check stock and reply with the delivery fee and total." },
  { title: "Pay by transfer", text: "Use your order number as the narration. No card needed." },
  { title: "Checked and delivered", text: "We test your items, pack them and send them out." },
];

export default function OrderPage(props: PageProps<"/order/[reference]">) {
  return (
    <div className="bg-offwhite">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <Suspense fallback={<div className="rounded-card h-96 animate-pulse bg-white" aria-busy="true" />}>
          <OrderDetails params={props.params} searchParams={props.searchParams} />
        </Suspense>
      </div>
    </div>
  );
}

async function OrderDetails({
  params,
  searchParams,
}: Pick<PageProps<"/order/[reference]">, "params" | "searchParams">) {
  const { reference } = await params;
  const { k } = await searchParams;
  const order = await getCustomerOrder(reference, k);

  if (!order) {
    return (
      <div className="rounded-card border-line border bg-white p-8 text-center sm:p-12">
        <span className="bg-stage text-slate mx-auto grid size-16 place-items-center rounded-full">
          <PackageSearch className="size-7" aria-hidden />
        </span>
        <h1 className="font-display text-navy mt-6 text-2xl font-extrabold tracking-tight uppercase">
          We can&apos;t show this order
        </h1>
        <p className="text-slate mx-auto mt-2 max-w-md text-sm">
          This link isn&apos;t complete. To check an order, use your order number and the WhatsApp number you
          ordered with.
        </p>
        <Link
          href={`/track${/^JC-/.test(reference) ? `?ref=${reference}` : ""}`}
          className="rounded-control bg-navy hover:bg-blue mt-7 inline-flex h-12 items-center px-7 text-xs font-bold tracking-[0.06em] text-white uppercase"
        >
          Track an order
        </Link>
      </div>
    );
  }

  const openHref = `/order/${order.reference}/whatsapp?k=${k}`;

  return (
    <div className="space-y-6">
      <section className="rounded-card border-line border bg-white p-6 text-center sm:p-10">
        <CheckCircle2 className="text-ok mx-auto size-12" aria-hidden />
        <p className="text-slate mt-4 text-sm">Thanks, {order.firstName}. Your order is saved.</p>
        <h1 className="font-display text-navy mt-1 text-3xl font-extrabold tracking-tight uppercase sm:text-4xl">
          {order.reference}
        </h1>
        <p className="text-ink mx-auto mt-3 max-w-md">
          Last step: send it to us on WhatsApp. We&apos;ll reply with the delivery fee and bank details.
        </p>

        {order.whatsappUrl ? (
          <div className="mt-7 space-y-3">
            {!order.whatsappOpened && <AutoOpenWhatsApp href={openHref} />}
            {/* A plain link (not next/link) so it is never prefetched. */}
            <a
              href={openHref}
              className="rounded-control inline-flex h-13 w-full max-w-sm items-center justify-center gap-2.5 bg-[#1fa855] text-sm font-bold tracking-[0.04em] text-white uppercase transition-colors hover:bg-[#178a45]"
            >
              <BrandIcon brand="whatsapp" className="size-5" />
              Open WhatsApp
            </a>
          </div>
        ) : (
          <p className="rounded-control text-ink mx-auto mt-7 max-w-md bg-amber-50 px-4 py-3 text-sm">
            Our WhatsApp line isn&apos;t set up on the site yet. We&apos;ve got your order and will message
            you on the number you gave.
          </p>
        )}
      </section>

      <section className="rounded-card border-line border bg-white p-6 sm:p-8">
        <h2 className="text-navy text-sm font-extrabold tracking-[0.06em] uppercase">Order summary</h2>
        <ul className="divide-line mt-4 divide-y">
          {order.items.map((item) => (
            <li key={item.name} className="flex justify-between gap-4 py-3 text-sm">
              <div>
                <p className="font-semibold">
                  {item.name} <span className="text-slate font-normal">× {item.quantity}</span>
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
              <p className="font-semibold whitespace-nowrap">{formatNaira(item.lineTotal)}</p>
            </li>
          ))}
        </ul>
        <dl className="border-line mt-2 space-y-2 border-t pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate">Items</dt>
            <dd className="font-semibold">{formatNaira(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate">Delivery</dt>
            <dd className="text-slate">Confirmed on WhatsApp</dd>
          </div>
        </dl>
        <p className="text-slate mt-4 flex items-center gap-2 text-sm">
          <MapPin className="size-4 shrink-0" aria-hidden />
          Delivering to {order.city}, {order.state}
        </p>
      </section>

      <section className="rounded-card border-line border bg-white p-6 sm:p-8">
        <h2 className="text-navy text-sm font-extrabold tracking-[0.06em] uppercase">What happens next</h2>
        <ol className="mt-5 grid gap-5 sm:grid-cols-2">
          {nextSteps.map((step, i) => (
            <li key={step.title} className="flex gap-3">
              <span className="bg-navy grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold text-white">
                {i + 1}
              </span>
              <div>
                <p className="text-sm font-semibold">{step.title}</p>
                <p className="text-slate text-sm">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="text-slate mt-6 text-sm">
          Check progress any time on{" "}
          <Link href={`/track?ref=${order.reference}`} className="text-blue font-semibold hover:underline">
            Track order
          </Link>{" "}
          with your order number and WhatsApp number.
        </p>
      </section>
    </div>
  );
}
