import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, ChevronRight, Landmark, MessageCircle, Truck } from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { CategoryIcon } from "@/components/store/category-icon";
import { ComboCarousel } from "@/components/store/combo-carousel";
import { ProductCard } from "@/components/store/product-card";
import { cutouts, photos } from "@/features/catalog/photos";
import { getBundles, getCategories, getFeaturedProducts } from "@/features/catalog/queries";
import type { CategorySummary } from "@/features/catalog/types";

export default async function HomePage() {
  const [categories, featured, bundles] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
    getBundles(),
  ]);

  return (
    <>
      <Hero />
      <FeatureBar />
      <Categories categories={categories} />

      <section
        aria-labelledby="featured-heading"
        className="reveal mx-auto max-w-7xl px-4 pt-14 sm:px-6 md:pt-20"
      >
        <SectionHeading
          id="featured-heading"
          title="Picked for remote work"
          href="/shop"
          linkLabel="View all products"
        />
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      <ComboCarousel combos={bundles} />
      <PromoPair />
      <HelpBand />
      <HowOrderingWorks />
    </>
  );
}

/* ─── Hero ─────────────────────────────────────────────────────────────────── */

function Hero() {
  return (
    <section className="bg-night relative isolate overflow-hidden text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <div className="bg-blue/20 absolute top-1/2 right-[8%] size-[560px] -translate-y-1/2 rounded-full blur-[120px]" />
        <div className="via-blue absolute right-[-12%] bottom-[26%] h-[2px] w-[72%] rotate-[-22deg] bg-gradient-to-l from-white to-transparent shadow-[0_0_26px_5px_rgb(57_120_246/0.55)]" />
        <div className="from-blue absolute right-[-8%] bottom-[14%] h-px w-[58%] rotate-[-12deg] bg-gradient-to-l to-transparent shadow-[0_0_18px_3px_rgb(57_120_246/0.35)]" />
      </div>

      <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] items-center gap-6 px-4 pt-12 sm:px-6 lg:min-h-[560px] lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:pt-0">
        <div className="max-w-xl">
          <p className="text-blue text-[11px] font-bold tracking-[0.16em] uppercase sm:text-xs">
            Remote work gear, checked before it ships
          </p>
          <h1 className="mt-5 text-[1.9rem] leading-[1.04] font-extrabold tracking-[-0.01em] uppercase min-[400px]:text-[2.1rem] sm:text-5xl lg:text-[3.5rem]">
            <span className="block">Everything your</span>
            <span className="block">workspace needs.</span>
            <span className="text-blue block">Fully charged.</span>
          </h1>
          <p className="mt-6 max-w-md text-base leading-relaxed text-white/70">
            Stands, headsets, hubs and backup power for people who work from home, a hub or anywhere with
            Wi‑Fi.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/shop"
              className="rounded-control bg-blue inline-flex h-12 items-center gap-2 px-6 text-[13px] font-bold tracking-[0.08em] uppercase transition-colors hover:bg-blue-600"
            >
              Shop now <ArrowRight className="size-4" aria-hidden />
            </Link>
            <Link
              href="/bundles"
              className="rounded-control inline-flex h-12 items-center border border-white/25 px-6 text-[13px] font-bold tracking-[0.08em] uppercase transition-colors hover:border-white/60 hover:bg-white/5"
            >
              Explore setups
            </Link>
          </div>
        </div>

        <div className="relative mx-auto h-[300px] w-full max-w-[560px] sm:h-[400px] lg:h-[540px]">
          {/* Pedestal */}
          <div className="absolute bottom-[7%] left-1/2 h-[15%] w-[62%] -translate-x-1/2">
            <div className="h-[20%] rounded-t-[3px] border-t border-white/15 bg-gradient-to-b from-[#2e3746] to-[#1a202b]" />
            <div className="h-[78%] bg-gradient-to-b from-[#141922] to-[#07090d] shadow-[0_30px_60px_-10px_rgb(0_0_0/0.9)]" />
          </div>
          <Link
            href="/category/audio-video"
            aria-label="Shop audio and video"
            className="absolute inset-x-[10%] top-[7%] bottom-[19%]"
          >
            <Image
              src={cutouts.heroHeadphones}
              alt="Black over-ear headphones"
              fill
              preload
              fetchPriority="high"
              sizes="(min-width: 1024px) 480px, 80vw"
              quality={92}
              className="object-contain drop-shadow-[0_34px_38px_rgb(0_0_0/0.75)]"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

const features = [
  {
    icon: Truck,
    title: "Delivery across Nigeria",
    body: "Fee confirmed before you pay",
    href: "/policies/delivery",
  },
  {
    icon: BadgeCheck,
    title: "Checked before it ships",
    body: "Right model, nothing missing",
    href: "/policies/returns",
  },
  { icon: Landmark, title: "Pay by bank transfer", body: "No card needed", href: "/faq" },
  { icon: MessageCircle, title: "Help on WhatsApp", body: "Real people, real answers", href: "/contact" },
];

function FeatureBar() {
  return (
    <section
      aria-label="Why shop with JaraCharge"
      className="bg-night-800 border-t border-white/5 text-white"
    >
      <ul className="mx-auto max-w-7xl divide-y divide-white/10 px-4 sm:px-6 md:grid md:grid-cols-4 md:divide-y-0">
        {features.map((f) => (
          <li key={f.title}>
            <Link href={f.href} className="flex items-center gap-3.5 py-4 md:py-6">
              <f.icon className="size-6 shrink-0 text-white/85" strokeWidth={1.6} aria-hidden />
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold tracking-[0.06em] uppercase">{f.title}</span>
                <span className="mt-0.5 block text-xs text-white/60">{f.body}</span>
              </span>
              <ChevronRight className="size-4 text-white/40 md:hidden" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ─── Categories ───────────────────────────────────────────────────────────── */

function Categories({ categories }: { categories: CategorySummary[] }) {
  return (
    <section
      aria-labelledby="categories-heading"
      className="reveal mx-auto max-w-7xl px-4 pt-12 sm:px-6 md:pt-16"
    >
      <SectionHeading id="categories-heading" title="Shop by category" href="/shop" linkLabel="View all" />

      {/* Phones: round chips that scroll sideways */}
      <ul className="-mx-4 mt-5 flex snap-x scroll-px-4 gap-4 overflow-x-auto px-4 pb-2 md:hidden">
        {categories.map((c) => (
          <li key={c.slug} className="snap-start">
            <Link
              href={`/category/${c.slug}`}
              className="flex w-[72px] flex-col items-center gap-2 text-center"
            >
              <span className="bg-stage relative grid size-[68px] place-items-center rounded-full">
                <CategoryImage category={c} sizes="68px" className="object-contain p-3 mix-blend-multiply" />
              </span>
              <span className="text-ink text-[11px] leading-tight font-semibold">{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>

      {/* Larger screens: tiles */}
      <ul className="mt-6 hidden grid-cols-3 gap-4 md:grid lg:grid-cols-6">
        {categories.map((c) => (
          <li key={c.slug}>
            <Link
              href={`/category/${c.slug}`}
              className="group bg-stage flex h-full flex-col items-center rounded-[16px] px-4 pt-5 pb-4 text-center transition-shadow hover:shadow-[0_16px_40px_-20px_rgb(15_27_43/0.35)]"
            >
              <span className="relative block aspect-[4/3] w-full">
                <CategoryImage
                  category={c}
                  sizes="180px"
                  className="object-contain mix-blend-multiply drop-shadow-[0_10px_14px_rgb(15_27_43/0.18)] transition-transform duration-500 group-hover:scale-[1.05]"
                />
              </span>
              <span className="text-ink mt-3 text-sm font-semibold">{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The category's photo, or its icon until the owner uploads one. */
function CategoryImage({
  category,
  sizes,
  className,
}: {
  category: CategorySummary;
  sizes: string;
  className: string;
}) {
  if (category.imageUrl) {
    return <Image src={category.imageUrl} alt="" fill sizes={sizes} className={className} />;
  }
  return (
    <span className="text-navy/70 absolute inset-0 grid place-items-center">
      <CategoryIcon slug={category.slug} className="size-[42%]" strokeWidth={1.4} />
    </span>
  );
}

function SectionHeading({
  id,
  title,
  href,
  linkLabel,
}: {
  id: string;
  title: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex items-end justify-between gap-6">
      <h2 id={id} className="text-navy text-lg font-extrabold tracking-[0.02em] uppercase sm:text-xl">
        {title}
      </h2>
      <Link
        href={href}
        className="text-ink/80 hover:text-blue inline-flex shrink-0 items-center gap-1.5 text-xs font-bold tracking-[0.06em] uppercase"
      >
        {linkLabel} <ArrowRight className="size-3.5" aria-hidden />
      </Link>
    </div>
  );
}

/* ─── Promos, bundles, help ────────────────────────────────────────────────── */

function PromoPair() {
  return (
    <section className="reveal mx-auto grid max-w-7xl gap-4 px-4 pt-14 sm:px-6 md:grid-cols-2 md:pt-20">
      <Link
        href="/category/power-charging"
        className="group bg-night relative isolate flex min-h-[320px] flex-col justify-end overflow-hidden rounded-[18px] p-7 text-white sm:p-9"
      >
        <Image
          src={photos.ups}
          alt=""
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          quality={85}
          className="-z-20 object-cover object-top opacity-90 transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="from-night via-night/60 absolute inset-0 -z-10 bg-gradient-to-t from-20% via-55% to-transparent" />
        <h2 className="max-w-sm text-2xl font-extrabold uppercase sm:text-[1.7rem]">
          Keep working when the light goes.
        </h2>
        <p className="mt-2 max-w-sm text-sm text-white/75">
          Router UPS, laptop power banks and surge protection.
        </p>
        <span className="rounded-control text-navy group-hover:bg-blue mt-6 inline-flex w-fit items-center gap-2 bg-white px-5 py-3 text-xs font-bold tracking-[0.06em] uppercase transition-colors group-hover:text-white">
          Shop power <ArrowRight className="size-3.5" aria-hidden />
        </span>
      </Link>

      <Link
        href="/category/audio-video"
        className="group relative isolate flex min-h-[320px] flex-col justify-end overflow-hidden rounded-[18px] bg-blue-50 p-7 sm:p-9"
      >
        <Image
          src={photos.workerVideoCall}
          alt=""
          fill
          sizes="(min-width: 768px) 50vw, 100vw"
          quality={85}
          className="-z-20 object-cover object-[60%_30%] transition-transform duration-500 group-hover:scale-[1.03]"
        />
        <span className="absolute inset-0 -z-10 bg-gradient-to-t from-white from-25% via-white/70 via-55% to-transparent" />
        <h2 className="text-navy max-w-sm text-2xl font-extrabold uppercase sm:text-[1.7rem]">
          Sound clear on every call.
        </h2>
        <p className="text-ink/75 mt-2 max-w-sm text-sm">
          Headsets with proper mics, and webcams for interviews.
        </p>
        <span className="rounded-control bg-navy group-hover:bg-blue mt-6 inline-flex w-fit items-center gap-2 px-5 py-3 text-xs font-bold tracking-[0.06em] text-white uppercase transition-colors">
          Shop audio &amp; video <ArrowRight className="size-3.5" aria-hidden />
        </span>
      </Link>
    </section>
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
    <section aria-labelledby="how-heading" className="bg-stage mt-14 md:mt-20">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 md:py-16">
        <h2
          id="how-heading"
          className="text-navy text-lg font-extrabold tracking-[0.02em] uppercase sm:text-xl"
        >
          How ordering works
        </h2>
        <ol className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {steps.map((s, i) => (
            <li key={s.title} className="lg:pr-6">
              <div className="flex items-center gap-3">
                <span className="bg-navy grid size-9 place-items-center rounded-full text-sm font-bold text-white">
                  {i + 1}
                </span>
                {i < steps.length - 1 && <span className="bg-line hidden h-px flex-1 lg:block" aria-hidden />}
              </div>
              <h3 className="text-navy mt-4 text-base font-bold">{s.title}</h3>
              <p className="text-slate mt-1 text-sm leading-relaxed">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function HelpBand() {
  return (
    <section className="reveal mx-auto w-full max-w-7xl px-4 pt-14 sm:px-6 md:pt-20">
      <div className="bg-night grid overflow-hidden rounded-[18px] text-white md:grid-cols-2">
        <div className="relative min-h-[240px]">
          <Image
            src={photos.workerHeadphones}
            alt="A man with headphones working on his laptop by a window"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            quality={85}
            className="object-cover"
          />
        </div>
        <div className="flex flex-col justify-center p-8 sm:p-12">
          <h2 className="text-2xl font-extrabold uppercase sm:text-3xl">Not sure what you need?</h2>
          <p className="mt-4 max-w-md text-white/70">
            Starting a support job, fighting neck pain, or losing Wi‑Fi every time the light goes? Tell us how
            you work and your budget. We&apos;ll suggest a setup.
          </p>
          <ButtonLink
            href="/contact"
            size="lg"
            className="mt-8 w-fit text-[13px] tracking-[0.06em] uppercase"
          >
            <MessageCircle aria-hidden /> Ask us on WhatsApp
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}
