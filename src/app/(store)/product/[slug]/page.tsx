import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BadgeCheck, ChevronRight, Landmark, MessageCircle, Truck } from "lucide-react";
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
    openGraph: { images: product.imageUrl ? [product.imageUrl] : undefined },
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
      <div className="bg-stage h-3 w-56 animate-pulse rounded" />
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
        <div className="bg-stage aspect-square animate-pulse rounded-[18px]" />
        <div className="space-y-4 lg:pt-4">
          <div className="bg-stage h-10 w-3/4 animate-pulse rounded" />
          <div className="bg-stage h-5 w-1/2 animate-pulse rounded" />
          <div className="bg-stage h-9 w-40 animate-pulse rounded" />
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
        <nav aria-label="Breadcrumb">
          <ol className="text-slate flex flex-wrap items-center gap-1.5 text-xs">
            <li>
              <Link href="/shop" className="hover:text-ink">
                All products
              </Link>
            </li>
            <ChevronRight className="size-3" aria-hidden />
            <li>
              <Link href={`/category/${product.categorySlug}`} className="hover:text-ink">
                {product.categoryName}
              </Link>
            </li>
            <ChevronRight className="size-3" aria-hidden />
            <li className="text-ink font-semibold" aria-current="page">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-14">
          <ProductGallery images={product.images} name={product.name} />

          <div className="lg:pt-4">
            {product.brand && (
              <p className="text-slate text-xs font-bold tracking-[0.1em] uppercase">{product.brand}</p>
            )}
            <h1 className="text-navy mt-1 text-3xl leading-tight font-extrabold tracking-[-0.01em] sm:text-4xl">
              {product.name}
            </h1>
            {product.shortDescription && (
              <p className="text-slate mt-3 text-base">{product.shortDescription}</p>
            )}

            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <p className="text-navy text-3xl font-bold">{formatNaira(product.price)}</p>
              {saving > 0 && (
                <>
                  <p className="text-slate text-lg line-through">{formatNaira(product.compareAtPrice!)}</p>
                  <p className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-600">
                    You save {formatNaira(saving)}
                  </p>
                </>
              )}
            </div>
            <AvailabilityMeter
              className="mt-3 text-sm"
              availability={product.availability}
              leadTimeDays={product.leadTimeDays}
            />

            <div className="border-line mt-8 border-t pt-6">
              <ProductPurchase product={product} />
              <p className="text-slate mt-4 text-sm">
                Checkout sends your order to us on WhatsApp. We confirm stock and the delivery fee, then you
                pay by transfer.
              </p>
            </div>

            <ul className="border-line mt-8 grid gap-4 border-t pt-6 sm:grid-cols-2">
              {promises.map((p) => (
                <li key={p.text} className="text-ink/85 flex gap-3 text-sm">
                  <p.icon className="text-blue mt-0.5 size-5 shrink-0" strokeWidth={1.8} aria-hidden />
                  {p.text}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {(product.specs.length > 0 || product.description) && (
          <div className="border-line mt-14 grid gap-10 border-t pt-10 lg:grid-cols-2 lg:gap-14">
            {product.specs.length > 0 && (
              <section aria-labelledby="specs-heading">
                <h2
                  id="specs-heading"
                  className="text-navy text-lg font-extrabold tracking-[0.02em] uppercase"
                >
                  Specifications
                </h2>
                <dl className="divide-line rounded-card border-line mt-4 divide-y overflow-hidden border">
                  {product.specs.map((s, i) => (
                    <div
                      key={s.key}
                      className={`grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-4 py-3 text-sm ${i % 2 ? "" : "bg-stage/60"}`}
                    >
                      <dt className="text-slate">{s.key}</dt>
                      <dd className="text-ink font-medium">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}
            {product.description && (
              <section aria-labelledby="about-heading">
                <h2
                  id="about-heading"
                  className="text-navy text-lg font-extrabold tracking-[0.02em] uppercase"
                >
                  About this product
                </h2>
                <Markdown className="mt-4 max-w-prose">{product.description}</Markdown>
              </section>
            )}
          </div>
        )}

        {related.length > 0 && (
          <section aria-labelledby="related-heading" className="border-line mt-14 border-t pt-10">
            <h2 id="related-heading" className="text-navy text-lg font-extrabold tracking-[0.02em] uppercase">
              You may also need
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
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
