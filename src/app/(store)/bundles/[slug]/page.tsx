import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BadgeCheck, Info } from "lucide-react";
import { AddToCartButton } from "@/components/store/add-to-cart-button";
import { AvailabilityMeter } from "@/components/store/availability";
import { bundleSaving, bundleUnavailable } from "@/components/store/bundle-card";
import { PageIntro } from "@/components/store/page-intro";
import { getBundle, getBundles } from "@/features/catalog/queries";
import { formatNaira } from "@/lib/money";

export async function generateStaticParams() {
  const bundles = await getBundles();
  return (bundles.length ? bundles.map((b) => b.slug) : ["__placeholder__"]).map((slug) => ({ slug }));
}

export async function generateMetadata(props: PageProps<"/bundles/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const bundle = await getBundle(slug);
  if (!bundle) return { title: "Setup not found" };
  return {
    title: bundle.name,
    description: bundle.description,
    alternates: { canonical: `/bundles/${bundle.slug}` },
    openGraph: { images: bundle.imageUrl ? [bundle.imageUrl] : undefined },
  };
}

export default function BundlePage(props: PageProps<"/bundles/[slug]">) {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-20 sm:px-6 md:pt-8">
      <Suspense fallback={<div className="bg-stage h-[480px] animate-pulse rounded-[18px]" aria-hidden />}>
        <Bundle params={props.params} />
      </Suspense>
    </div>
  );
}

async function Bundle({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const bundle = await getBundle(slug);
  if (!bundle) notFound();
  const saving = bundleSaving(bundle);
  const unavailable = bundleUnavailable(bundle);
  const onOrder = bundle.items.some((i) => i.availability === "on_order");

  return (
    <>
      <PageIntro
        crumbs={[{ href: "/", label: "Home" }, { href: "/bundles", label: "Setups" }, { label: bundle.name }]}
        title={bundle.name}
      />

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
        <div className="bg-night relative aspect-[4/3] overflow-hidden rounded-[18px]">
          {bundle.imageUrl && (
            <Image
              src={bundle.imageUrl}
              alt=""
              fill
              preload
              fetchPriority="high"
              sizes="(min-width: 1024px) 680px, 100vw"
              className="object-cover"
            />
          )}
        </div>

        <div>
          <p className="text-ink/85 text-base leading-relaxed">{bundle.description}</p>
          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <p className="text-navy text-3xl font-bold">{formatNaira(bundle.price)}</p>
            {saving > 0 && (
              <>
                <p className="text-slate text-lg line-through">{formatNaira(bundle.itemsTotal)}</p>
                <p className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-600">
                  You save {formatNaira(saving)}
                </p>
              </>
            )}
          </div>

          <AddToCartButton
            variant="full"
            label={unavailable ? "Out of stock" : "Add setup to cart"}
            disabled={unavailable}
            className="mt-6 h-12 w-full sm:w-auto sm:px-10"
            type="bundle"
            id={bundle.id}
            slug={bundle.slug}
            name={bundle.name}
            imageUrl={bundle.items[0]?.imageUrl ?? null}
            price={bundle.price}
          />

          {(unavailable || onOrder) && (
            <p className="text-ink/85 bg-stage mt-4 flex gap-2.5 rounded-[10px] px-4 py-3 text-sm">
              <Info className="text-blue mt-0.5 size-4 shrink-0" aria-hidden />
              {unavailable
                ? "One of the items is out of stock right now. Ask us on WhatsApp and we'll tell you when it's back."
                : "Some items ship on order. We confirm the delivery date on WhatsApp before you pay."}
            </p>
          )}

          <p className="text-ink/85 mt-6 flex gap-2.5 text-sm">
            <BadgeCheck className="text-blue mt-0.5 size-5 shrink-0" strokeWidth={1.8} aria-hidden />
            Every item is checked and tested before the setup ships.
          </p>
        </div>
      </div>

      <section aria-labelledby="inside-heading" className="border-line mt-14 border-t pt-10">
        <h2 id="inside-heading" className="text-navy text-lg font-extrabold tracking-[0.02em] uppercase">
          What&apos;s inside
        </h2>
        <ul className="divide-line border-line mt-6 divide-y border-y">
          {bundle.items.map((i) => (
            <li key={i.slug} className="flex items-center gap-4 py-4">
              <Link href={`/product/${i.slug}`} className="bg-stage relative size-20 shrink-0 rounded-[12px]">
                {i.imageUrl && (
                  <Image
                    src={i.imageUrl}
                    alt=""
                    fill
                    sizes="80px"
                    className="object-contain p-2 mix-blend-multiply"
                  />
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/product/${i.slug}`} className="text-ink hover:text-blue font-semibold">
                  {i.name}
                </Link>
                {i.quantity > 1 && <span className="text-slate"> × {i.quantity}</span>}
                <AvailabilityMeter
                  className="mt-1.5 flex"
                  availability={i.availability}
                  leadTimeDays={null}
                />
              </div>
              <p className="text-ink text-sm font-semibold whitespace-nowrap">
                {formatNaira(i.price * i.quantity)}
              </p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 ml-auto max-w-xs space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate">Bought separately</dt>
            <dd className="text-slate">{formatNaira(bundle.itemsTotal)}</dd>
          </div>
          <div className="text-navy flex justify-between text-base font-bold">
            <dt>Setup price</dt>
            <dd>{formatNaira(bundle.price)}</dd>
          </div>
        </dl>
      </section>
    </>
  );
}
