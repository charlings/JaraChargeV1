import Image from "next/image";
import Link from "next/link";
import { BadgeCheck, Landmark, MessageCircle, Truck } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { AddToCartButton } from "@/components/store/add-to-cart-button";
import { AvailabilityMeter } from "@/components/store/availability";
import { ProductCard } from "@/components/store/product-card";
import { photos } from "@/features/catalog/photos";
import { getBundles, getCategories, getFeaturedProducts } from "@/features/catalog/queries";
import type { BundleSummary, ProductSummary } from "@/features/catalog/types";
import { formatNaira } from "@/lib/money";

export default async function HomePage() {
  const [categories, featured, bundles] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
    getBundles(),
  ]);
  const spotlight = featured[0];

  return (
    <>
      <Hero spotlight={spotlight} />
      <TrustStrip />

      {/* Categories */}
      <section aria-labelledby="categories-heading" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 md:pt-24">
        <SectionHeading
          id="categories-heading"
          title="Shop by category"
          href="/shop"
          linkLabel="All products"
        />
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {categories.map((c, i) => (
            <li key={c.slug}>
              <Link
                href={`/category/${c.slug}`}
                className="group rounded-card bg-navy relative block aspect-[4/3] overflow-hidden"
              >
                {c.imageUrl && (
                  <Image
                    src={c.imageUrl}
                    alt=""
                    fill
                    priority={i < 3}
                    sizes="(min-width: 1024px) 400px, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                )}
                <span className="from-navy-950/85 via-navy-950/20 absolute inset-0 bg-gradient-to-t to-transparent" />
                <span className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                  <span className="font-display block text-base font-bold text-white sm:text-xl">
                    {c.name}
                  </span>
                  <span className="mt-1 hidden text-sm text-white/75 sm:block">{c.blurb}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* Featured products */}
      <section aria-labelledby="featured-heading" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 md:pt-24">
        <SectionHeading
          id="featured-heading"
          title="Picked for remote work"
          intro="Gear people ask for most when they start a remote job."
          href="/shop"
          linkLabel="See everything"
        />
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <PromoPair />

      {/* Bundles */}
      {bundles.length > 0 && (
        <section aria-labelledby="bundles-heading" className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 md:pt-24">
          <SectionHeading
            id="bundles-heading"
            title="Ready-made setups"
            intro="Everything for one kind of workday, priced together. Swap items on WhatsApp if you need to."
            href="/bundles"
            linkLabel="All setups"
          />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {bundles.map((b) => (
              <BundleCard key={b.id} bundle={b} />
            ))}
          </div>
        </section>
      )}

      <HowOrderingWorks />
      <HelpBand />
    </>
  );
}

function Hero({ spotlight }: { spotlight?: ProductSummary }) {
  return (
    <section className="bg-navy-950 relative isolate overflow-hidden text-white">
      <div
        aria-hidden
        className="bg-blue/20 absolute top-1/2 right-[-10%] -z-10 size-[720px] -translate-y-1/2 rounded-full blur-[120px]"
      />
      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-12 px-4 pt-14 pb-20 sm:px-6 md:pt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16 lg:pb-24">
        <div className="max-w-xl">
          <h1 className="text-[2.6rem] leading-[1.02] font-extrabold tracking-[-0.03em] text-balance sm:text-6xl lg:text-[3.6rem] xl:text-[4rem]">
            Everything your workspace needs.
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-white/75 sm:text-lg">
            Stands, headsets, hubs and backup power for people who work from home, a hub or anywhere with
            Wi‑Fi. Every order is checked before it ships.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ButtonLink href="/shop" size="lg">
              Shop all products
            </ButtonLink>
            <ButtonLink href="/bundles" size="lg" variant="ghostLight">
              See ready-made setups
            </ButtonLink>
          </div>
        </div>

        <div className="relative lg:pb-10 lg:pl-10">
          <div className="relative aspect-[5/4] overflow-hidden rounded-[22px] ring-1 ring-white/10">
            <Image
              src={photos.heroDesk}
              alt="A tidy desk at night with a monitor, laptop, keyboard and desk lamp"
              fill
              priority
              sizes="(min-width: 1024px) 640px, 100vw"
              className="object-cover object-[72%_center]"
            />
          </div>

          {spotlight && (
            <article className="text-ink relative mx-auto -mt-10 flex w-[92%] max-w-sm items-center gap-4 rounded-[18px] bg-white p-3 pr-4 shadow-[0_24px_50px_-18px_rgb(0_0_0/0.6)] lg:absolute lg:bottom-0 lg:left-0 lg:mt-0 lg:w-[360px]">
              <Link
                href={`/product/${spotlight.slug}`}
                className="bg-offwhite relative size-20 shrink-0 overflow-hidden rounded-[10px]"
              >
                {spotlight.imageUrl && (
                  <Image
                    src={spotlight.imageUrl}
                    alt={spotlight.imageAlt}
                    fill
                    sizes="80px"
                    className="object-cover"
                  />
                )}
              </Link>
              <div className="min-w-0 flex-1">
                <p className="text-blue text-xs font-semibold">This week&apos;s pick</p>
                <h2 className="mt-0.5 line-clamp-2 font-sans text-sm leading-snug font-semibold">
                  <Link href={`/product/${spotlight.slug}`} className="hover:text-blue">
                    {spotlight.name}
                  </Link>
                </h2>
                <p className="mt-1 flex items-baseline gap-2">
                  <span className="text-navy font-bold">{formatNaira(spotlight.price)}</span>
                  {spotlight.compareAtPrice && (
                    <span className="text-slate text-xs line-through">
                      {formatNaira(spotlight.compareAtPrice)}
                    </span>
                  )}
                </p>
                <AvailabilityMeter
                  className="mt-1"
                  availability={spotlight.availability}
                  leadTimeDays={spotlight.leadTimeDays}
                />
              </div>
              <AddToCartButton
                type="product"
                id={spotlight.id}
                slug={spotlight.slug}
                name={spotlight.name}
                imageUrl={spotlight.imageUrl}
                price={spotlight.price}
                maxQuantity={spotlight.stockQty ?? undefined}
                disabled={spotlight.availability === "out_of_stock"}
              />
            </article>
          )}
        </div>
      </div>
    </section>
  );
}

const trust = [
  { icon: BadgeCheck, title: "Checked before it ships", body: "Right model, no damage, all accessories." },
  { icon: Truck, title: "Delivery across Nigeria", body: "Fee confirmed for your address before you pay." },
  { icon: Landmark, title: "Pay by bank transfer", body: "No card needed. Pay once we've confirmed." },
  { icon: MessageCircle, title: "Help on WhatsApp", body: "Real people who know the products." },
];

function TrustStrip() {
  return (
    <section aria-label="Why shop with JaraCharge" className="border-line border-b bg-white">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
        {trust.map((t) => (
          <li key={t.title} className="flex gap-3 px-4 py-4 sm:px-6 sm:py-6">
            <t.icon className="text-blue mt-0.5 size-5 shrink-0" aria-hidden />
            <div>
              <p className="text-navy text-sm font-semibold">{t.title}</p>
              <p className="text-slate mt-1 hidden text-sm leading-relaxed sm:block">{t.body}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SectionHeading({
  id,
  title,
  intro,
  href,
  linkLabel,
}: {
  id: string;
  title: string;
  intro?: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex items-end justify-between gap-6">
      <div className="max-w-2xl">
        <h2 id={id} className="text-navy text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">
          {title}
        </h2>
        {intro && <p className="text-slate mt-3">{intro}</p>}
      </div>
      <Link
        href={href}
        className="text-blue shrink-0 text-sm font-semibold underline-offset-4 hover:underline"
      >
        {linkLabel}
      </Link>
    </div>
  );
}

function PromoPair() {
  return (
    <section className="mx-auto grid max-w-7xl gap-4 px-4 pt-16 sm:px-6 md:grid-cols-2 md:pt-24">
      <Link
        href="/category/power-charging"
        className="group bg-navy relative isolate flex min-h-[340px] flex-col justify-end overflow-hidden rounded-[18px] p-7 text-white sm:p-9"
      >
        <Image
          src={photos.ups}
          alt=""
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="-z-20 object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="from-navy-950 via-navy-950/60 absolute inset-0 -z-10 bg-gradient-to-t from-20% via-55% to-transparent" />
        <h2 className="max-w-sm text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">
          Keep working when the power goes.
        </h2>
        <p className="mt-2 max-w-sm text-sm text-white/75 sm:text-base">
          Router UPS, laptop power banks and surge protection.
        </p>
        <span className="rounded-control text-navy group-hover:bg-blue mt-6 inline-flex w-fit bg-white px-5 py-3 text-sm font-semibold transition-colors group-hover:text-white">
          Shop power &amp; charging
        </span>
      </Link>

      <Link
        href="/category/audio-video"
        className="group relative isolate flex min-h-[340px] flex-col justify-end overflow-hidden rounded-[18px] bg-blue-50 p-7 sm:p-9"
      >
        <Image
          src={photos.workerVideoCall}
          alt=""
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          className="-z-20 object-cover object-[60%_30%] transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute inset-0 -z-10 bg-gradient-to-t from-white from-25% via-white/70 via-55% to-transparent" />
        <h2 className="text-navy max-w-sm text-2xl font-extrabold tracking-[-0.02em] sm:text-3xl">
          Sound clear on every call.
        </h2>
        <p className="text-ink/75 mt-2 max-w-sm text-sm sm:text-base">
          Headsets with proper mics, and webcams that make interviews easier.
        </p>
        <span className="rounded-control bg-navy group-hover:bg-blue mt-6 inline-flex w-fit px-5 py-3 text-sm font-semibold text-white transition-colors">
          Shop audio &amp; video
        </span>
      </Link>
    </section>
  );
}

function BundleCard({ bundle }: { bundle: BundleSummary }) {
  const saving = bundle.itemsTotal - bundle.price;
  const images = bundle.items.filter((i) => i.imageUrl).slice(0, 4);
  return (
    <article className="border-line flex flex-col rounded-[18px] border bg-white p-4">
      <Link
        href={`/bundles/${bundle.slug}`}
        className="rounded-card grid aspect-[4/3] grid-cols-2 grid-rows-2 gap-1.5 overflow-hidden"
        aria-label={bundle.name}
      >
        {images.map((img, i) => (
          <span
            key={img.name}
            className={`bg-offwhite relative ${images.length === 3 && i === 0 ? "row-span-2" : ""}`}
          >
            <Image src={img.imageUrl!} alt="" fill sizes="200px" className="object-cover" />
          </span>
        ))}
      </Link>
      <div className="flex flex-1 flex-col px-1 pt-5">
        <h3 className="text-navy text-xl font-extrabold tracking-[-0.01em]">
          <Link href={`/bundles/${bundle.slug}`} className="hover:text-blue">
            {bundle.name}
          </Link>
        </h3>
        <p className="text-slate mt-1 text-sm">{bundle.description}</p>
        <ul className="text-ink/80 mt-4 space-y-1.5 text-sm">
          {bundle.items.map((i) => (
            <li key={i.name} className="flex gap-2">
              <span className="bg-blue mt-2 size-1 shrink-0 rounded-full" aria-hidden />
              {i.quantity > 1 ? `${i.quantity} × ` : ""}
              {i.name}
            </li>
          ))}
        </ul>
        <div className="mt-auto pt-6">
          <p className="flex items-baseline gap-2">
            <span className="text-navy text-2xl font-bold">{formatNaira(bundle.price)}</span>
            {saving > 0 && <span className="text-ok text-sm font-semibold">Save {formatNaira(saving)}</span>}
          </p>
          <AddToCartButton
            variant="full"
            className="mt-4"
            type="bundle"
            id={bundle.id}
            slug={bundle.slug}
            name={bundle.name}
            imageUrl={images[0]?.imageUrl ?? null}
            price={bundle.price}
          />
        </div>
      </div>
    </article>
  );
}

const steps = [
  { title: "Add to cart", body: "Each item shows whether it's in stock or ships on order." },
  { title: "Send it on WhatsApp", body: "Checkout opens WhatsApp with your order typed out." },
  { title: "Pay by transfer", body: "We confirm stock and delivery, then send the total." },
  { title: "We check and deliver", body: "Tested where it applies, packed, then sent to you." },
];

function HowOrderingWorks() {
  return (
    <section aria-labelledby="how-heading" className="bg-offwhite mt-16 md:mt-24">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 md:py-20">
        <h2
          id="how-heading"
          className="text-navy max-w-xl text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl"
        >
          No card needed. Here&apos;s how ordering works.
        </h2>
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {steps.map((s, i) => (
            <li key={s.title} className="relative lg:pr-6">
              <div className="flex items-center gap-3">
                <span className="bg-navy font-display grid size-10 place-items-center rounded-full text-sm font-bold text-white">
                  {i + 1}
                </span>
                {i < steps.length - 1 && <span className="bg-line hidden h-px flex-1 lg:block" aria-hidden />}
              </div>
              <h3 className="text-navy mt-5 text-lg font-bold">{s.title}</h3>
              <p className="text-slate mt-1.5 text-sm leading-relaxed">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function HelpBand() {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 md:py-24">
      <div className="bg-navy grid overflow-hidden rounded-[18px] text-white md:grid-cols-2">
        <div className="relative min-h-[260px]">
          <Image
            src={photos.workerHeadphones}
            alt="A man with headphones working on his laptop by a window"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-center p-8 sm:p-12">
          <h2 className="text-3xl font-extrabold tracking-[-0.02em] sm:text-4xl">Not sure what you need?</h2>
          <p className="mt-4 max-w-md text-white/75">
            Starting a support job, fighting neck pain, or losing Wi‑Fi every time the light goes? Tell us how
            you work and your budget. We&apos;ll suggest a setup.
          </p>
          <ButtonLink href="/contact" size="lg" className="mt-8 w-fit">
            <MessageCircle aria-hidden /> Ask us on WhatsApp
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
