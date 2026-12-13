import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowRight, BadgeCheck, Landmark, MessageCircle, Truck } from "lucide-react";
import { Tabs } from "@/components/ui/tabs";
import { Breadcrumbs } from "@/components/store/page-intro";
import { AvailabilityMeter } from "@/components/store/availability";
import { Markdown } from "@/components/store/markdown";
import { ProductCard } from "@/components/store/product-card";
import { ProductGallery } from "@/components/store/product-gallery";
import { ProductPurchase } from "@/components/store/product-purchase";
import { getProductBySlug, getProductSlugs, getRelatedProducts } from "@/features/catalog/queries";
import { formatNaira } from "@/lib/money";
import { siteConfig } from "@/lib/site";

export async function generateStaticParams() {
  const slugs = await getProductSlugs();
  // Cache Components needs at least one param; a placeholder simply 404s.
  return (slugs.length ? slugs : ["__placeholder__"]).map((slug) => ({ slug }));
}

export async function generateMetadata(props: PageProps<"/product/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  return {
    title: product.seoTitle || product.name,
    description:
      product.seoDescription || product.shortDescription || `${product.name} from ${siteConfig.name}.`,
    alternates: { canonical: `/product/${product.slug}` },
  };
}

const promises = [
  { icon: BadgeCheck, text: "Checked and tested before it ships" },
  { icon: Truck, text: "Delivery fee confirmed for your address before you pay" },
  { icon: Landmark, text: "Pay by bank transfer once we confirm. No card needed" },
  { icon: MessageCircle, text: "Questions? Ask us on WhatsApp before you order" },
];

export default function ProductPage(props: PageProps<"/product/[slug]">) {
  // Products added after a deploy aren't prerendered: stream them in behind a skeleton.
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <Product params={props.params} />
    </Suspense>
  );
}

function ProductSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-28 sm:px-6 md:pt-8" aria-hidden>
      <div className="bg-sunken h-3 w-56 animate-pulse rounded" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        <div className="bg-subtle aspect-square animate-pulse rounded-3xl" />
        <div className="space-y-4 lg:pt-4">
          <div className="bg-sunken h-10 w-3/4 animate-pulse rounded" />
          <div className="bg-sunken h-5 w-1/2 animate-pulse rounded" />
          <div className="bg-sunken h-9 w-40 animate-pulse rounded" />
          <div className="bg-stage mt-8 h-12 w-full animate-pulse rounded-[8px]" />
        </div>
      </div>
    </div>
  );
}

async function Product({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const related = await getRelatedProducts(product.categorySlug, product.id, 4);
  const saving =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? product.compareAtPrice - product.price
      : 0;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.sku,
    description: product.shortDescription ?? undefined,
    brand: product.brand ? { "@type": "Brand", name: product.brand } : undefined,
    image: product.images.map((i) => (i.url.startsWith("/") ? `${siteConfig.url}${i.url}` : i.url)),
    offers: {
      "@type": "Offer",
      priceCurrency: "NGN",
      price: product.price,
      availability:
        product.availability === "out_of_stock"
          ? "https://schema.org/OutOfStock"
          : product.availability === "on_order"
            ? "https://schema.org/PreOrder"
            : "https://schema.org/InStock",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <div className="mx-auto max-w-7xl px-4 pt-6 pb-28 sm:px-6 md:pt-8">
        <Breadcrumbs
          crumbs={[
            { href: "/shop", label: "All products" },
            { href: `/category/${product.categorySlug}`, label: product.categoryName },
            { label: product.name },
          ]}
        />

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
          <ProductGallery images={product.images} name={product.name} />

          <div className="lg:pt-6">
            {product.brand && <p className="text-muted text-sm">{product.brand}</p>}
            <h1 className="text-fg mt-1 text-[1.9rem] leading-[1.1] font-semibold tracking-[-0.03em] text-balance sm:text-[2.6rem]">
              {product.name}
            </h1>
            {product.shortDescription && (
              <p className="text-muted mt-3 text-base leading-relaxed sm:text-[17px]">
                {product.shortDescription}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-baseline gap-x-3 gap-y-2">
              <p className="num text-fg text-[1.75rem] tracking-[-0.03em]">{formatNaira(product.price)}</p>
              {saving > 0 && (
                <>
                  <p className="num text-muted text-base line-through">
                    {formatNaira(product.compareAtPrice!)}
                  </p>
                  <p className="bg-accent-soft text-accent rounded-full px-2.5 py-0.5 text-xs font-medium">
                    You save <span className="num">{formatNaira(saving)}</span>
                  </p>
                </>
              )}
            </div>
            <AvailabilityMeter
              className="mt-3 text-sm"
              availability={product.availability}
              leadTimeDays={product.leadTimeDays}
            />

            <div className="border-hairline mt-7 border-t pt-7">
              <ProductPurchase product={product} />
              <p className="text-muted mt-4 text-sm leading-relaxed">
                Checkout sends your order to us on WhatsApp. We confirm stock and the delivery fee, then you
                pay by transfer.
              </p>
            </div>

            <ul className="border-hairline bg-subtle mt-7 grid gap-px overflow-hidden rounded-2xl border sm:grid-cols-2">
              {promises.map((p) => (
                <li key={p.text} className="bg-surface text-fg/80 flex gap-3 p-4 text-[13px] leading-snug">
                  <p.icon className="text-fg/60 mt-px size-4 shrink-0" strokeWidth={1.6} aria-hidden />
                  {p.text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Tabs
          className="mt-16 lg:mt-20"
          defaultTab={product.description ? "about" : product.specs.length ? "specs" : "delivery"}
          tabs={[
            ...(product.description
              ? [
                  {
                    id: "about",
                    label: "Description",
                    content: <Markdown className="max-w-prose">{product.description}</Markdown>,
                  },
                ]
              : []),
            ...(product.specs.length
              ? [
                  {
                    id: "specs",
                    label: "Specifications",
                    content: (
                      <dl className="border-hairline divide-hairline max-w-3xl divide-y overflow-hidden rounded-2xl border">
                        {product.specs.map((s) => (
                          <div
                            key={s.key}
                            className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-4 py-3 text-sm sm:px-5"
                          >
                            <dt className="text-muted">{s.key}</dt>
                            <dd className="num text-fg">{s.value}</dd>
                          </div>
                        ))}
                        {product.sku && (
                          <div className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-4 py-3 text-sm sm:px-5">
                            <dt className="text-muted">SKU</dt>
                            <dd className="num text-fg">{product.sku}</dd>
                          </div>
                        )}
                      </dl>
                    ),
                  },
                ]
              : []),
            {
              id: "delivery",
              label: "Delivery & returns",
              content: <DeliveryAndReturns />,
            },
          ]}
        />

        {related.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-20 lg:mt-28">
            <h2
              id="related-heading"
              className="text-fg text-2xl font-semibold tracking-[-0.03em] sm:text-[1.75rem]"
            >
              You may also need
            </h2>
            <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

/** Short version of the delivery and returns policies, with links to the full pages. */
function DeliveryAndReturns() {
  const rows = [
    {
      title: "Delivery across Nigeria",
      text: "The fee depends on your address. We confirm it on WhatsApp before you pay, so there are no surprises.",
      href: "/policies/delivery",
      link: "Delivery policy",
    },
    {
      title: "Returns",
      text: "If something arrives wrong or faulty, message us on WhatsApp. The returns policy explains what happens next.",
      href: "/policies/returns",
      link: "Returns and refunds",
    },
    {
      title: "Warranty",
      text: "Cover depends on the product. Read the policy, or ask us on WhatsApp before you order.",
      href: "/policies/warranty",
      link: "Warranty policy",
    },
  ];
  return (
    <ul className="grid max-w-5xl gap-8 sm:grid-cols-3">
      {rows.map((r) => (
        <li key={r.title}>
          <h3 className="text-fg text-sm font-medium">{r.title}</h3>
          <p className="text-muted mt-1.5 text-sm leading-relaxed">{r.text}</p>
          <Link
            href={r.href}
            className="text-fg mt-3 inline-flex items-center gap-1 text-sm underline-offset-4 hover:underline"
          >
            {r.link} <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  );
}
