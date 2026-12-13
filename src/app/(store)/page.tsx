import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Landmark, MessageCircle, Truck } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { CategoryIcon } from "@/components/store/category-icon";
import { ComboCarousel } from "@/components/store/combo-carousel";
import { Hero, type HeroSlide } from "@/components/store/hero";
import { ProductCard } from "@/components/store/product-card";
import { getBundles, getCategories, getFeaturedProducts } from "@/features/catalog/queries";
import type { CategorySummary } from "@/features/catalog/types";
import { cn } from "@/lib/utils";

const slides: HeroSlide[] = [
  {
    id: "desk",
    title: "Two screens. One clear desk.",
    text: "Gas-spring arms hold both monitors off the desk, at eye level, and move with one hand.",
    cta: { label: "Shop workspace", href: "/category/workspace-essentials" },
    tone: "light",
    alt: "A dual monitor arm holding two screens, clamped to a desk",
  },
  {
    id: "calls",
    title: "Sound clear on every call.",
    text: "USB headsets with proper microphones, for support shifts, interviews and long meetings.",
    cta: { label: "Shop headsets", href: "/category/audio-video" },
    tone: "dark",
    alt: "A black USB headset with a boom microphone",
  },
  {
    id: "stands",
    title: "Raise your screen, not your shoulders.",
    text: "Aluminium laptop and phone stands that fold flat and go wherever you work.",
    cta: { label: "Shop stands", href: "/category/workspace-essentials" },
    tone: "dark",
    alt: "A silver laptop stand and a folding phone stand on a table",
  },
  {
    id: "screens",
    title: "More screen for the work.",
    text: "Monitors for spreadsheets, code and everything in between, checked before they ship.",
    cta: { label: "Shop monitors", href: "/shop?q=monitor" },
    tone: "light",
    alt: "A monitor with a colourful wallpaper beside another seen from the back",
  },
];

export default async function HomePage() {
  const [categories, featured, bundles] = await Promise.all([
    getCategories(),
    getFeaturedProducts(8),
    getBundles(),
  ]);

  return (
    <>
      <Hero slides={slides} />
      <Promises />
      <Categories categories={categories} />

      {featured.length > 0 && (
        <section
          aria-labelledby="featured-heading"
          className="reveal mx-auto max-w-7xl px-4 pt-20 sm:px-6 md:pt-28"
        >
          <SectionHeading
            id="featured-heading"
            title="Picked for remote work"
            text="The things people ask us for most."
            href="/shop"
            linkLabel="View all products"
          />
          <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      <PromoPair />
      <ComboCarousel combos={bundles} />
      <HowOrderingWorks />
      <HelpBand />
    </>
  );
}

/* ─── Promises ─────────────────────────────────────────────────────────────── */

const promises = [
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

function Promises() {
  return (
    <section aria-label="Why shop with JaraCharge" className="border-hairline border-b">
      <ul className="mx-auto grid max-w-7xl grid-cols-2 px-4 sm:px-6 lg:grid-cols-4">
        {promises.map((p, i) => (
          <li
            key={p.title}
            className={cn(
              "border-hairline",
              i % 2 === 1 && "border-l",
              i >= 2 && "border-t lg:border-t-0",
              i === 2 && "lg:border-l",
            )}
          >
            <Link
              href={p.href}
              className="group flex h-full flex-col gap-2.5 px-3 py-5 sm:flex-row sm:items-center sm:gap-3.5 sm:px-6 sm:py-6"
            >
              <p.icon className="text-fg/70 size-5 shrink-0" strokeWidth={1.5} aria-hidden />
              <span className="min-w-0">
                <span className="text-fg block text-[13px] font-medium group-hover:underline group-hover:underline-offset-4">
                  {p.title}
                </span>
                <span className="text-muted mt-0.5 block text-xs">{p.body}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ─── Categories ───────────────────────────────────────────────────────────── */

function Categories({ categories }: { categories: CategorySummary[] }) {
  if (categories.length === 0) return null;
  return (
    <section
      aria-labelledby="categories-heading"
      className="reveal mx-auto max-w-7xl px-4 pt-16 sm:px-6 md:pt-24"
    >
      <SectionHeading id="categories-heading" title="Shop by category" href="/shop" linkLabel="View all" />
      <ul className="-mx-4 mt-8 flex snap-x scroll-px-4 [scrollbar-width:none] gap-3 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-4 sm:overflow-visible sm:px-0 lg:grid-cols-6">
        {categories.map((c) => (
          <li key={c.slug} className="w-[38%] shrink-0 snap-start sm:w-auto">
            <Link href={`/category/${c.slug}`} className="group block">
              <span className="bg-subtle relative block aspect-square overflow-hidden rounded-2xl">
                <CategoryImage
                  category={c}
                  sizes="(min-width: 1024px) 200px, (min-width: 640px) 30vw, 38vw"
                  className="object-contain p-4 mix-blend-multiply transition-transform duration-700 ease-out group-hover:scale-[1.04] sm:p-5"
                />
              </span>
              <span className="text-fg mt-3 block text-sm font-medium">{c.name}</span>
              <span className="text-muted line-clamp-1 block text-xs">{c.blurb}</span>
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
    <span className="text-fg/50 absolute inset-0 grid place-items-center">
      <CategoryIcon slug={category.slug} className="size-[36%]" strokeWidth={1.2} />
    </span>
  );
}

function SectionHeading({
  id,
  title,
  text,
  href,
  linkLabel,
}: {
  id: string;
  title: string;
  text?: string;
  href: string;
  linkLabel: string;
}) {
  return (
    <div className="flex items-end justify-between gap-6">
      <div>
        <h2 id={id} className="text-fg text-2xl font-semibold tracking-[-0.03em] sm:text-[2rem]">
          {title}
        </h2>
        {text && <p className="text-muted mt-1.5 text-[15px]">{text}</p>}
      </div>
      <Link
        href={href}
        className="text-fg hidden shrink-0 items-center gap-1.5 text-sm underline-offset-4 hover:underline sm:inline-flex"
      >
        {linkLabel} <ArrowRight className="size-3.5" aria-hidden />
      </Link>
    </div>
  );
}

/* ─── Promos ───────────────────────────────────────────────────────────────── */

function PromoPair() {
  return (
    <section className="reveal mx-auto grid max-w-7xl gap-4 px-4 pt-20 sm:px-6 md:grid-cols-2 md:pt-28">
      <PromoTile
        href="/category/power-charging"
        image="/banners/promo-power.webp"
        title="Keep working when the light goes."
        text="Router UPS, laptop power banks and surge protection."
        cta="Shop power"
        dark
      />
      <PromoTile
        href="/category/audio-video"
        image="/banners/promo-focus.webp"
        title="Shut out the noise."
        text="Over-ear headphones for deep work and music between meetings."
        cta="Shop audio"
      />
    </section>
  );
}

function PromoTile({
  href,
  image,
  title,
  text,
  cta,
  dark = false,
}: {
  href: string;
  image: string;
  title: string;
  text: string;
  cta: string;
  dark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group relative isolate flex aspect-[4/5] flex-col overflow-hidden rounded-3xl p-7 sm:aspect-[7/6] sm:p-10",
        dark ? "bg-[#0b0c10] text-white" : "bg-[#eef1f5] text-[#09090b]",
      )}
    >
      <Image
        src={image}
        alt=""
        fill
        sizes="(min-width: 768px) 50vw, 100vw"
        quality={85}
        className="-z-10 object-cover object-bottom transition-transform duration-[1200ms] ease-out group-hover:scale-[1.03]"
      />
      <h2 className="max-w-[15ch] text-[1.75rem] leading-[1.08] font-semibold tracking-[-0.03em] sm:text-[2.1rem]">
        {title}
      </h2>
      <p
        className={cn("mt-3 max-w-xs text-[15px] leading-relaxed", dark ? "text-white/65" : "text-[#3f4654]")}
      >
        {text}
      </p>
      <span
        className={cn(
          "mt-5 inline-flex w-fit items-center gap-1.5 text-[15px] font-medium underline-offset-4 group-hover:underline",
          dark ? "text-white" : "text-[#09090b]",
        )}
      >
        {cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </span>
    </Link>
  );
}

/* ─── How ordering works, help ─────────────────────────────────────────────── */

const steps = [
  { title: "Add to cart", body: "Each item shows whether it's in stock or ships on order." },
  { title: "Send it on WhatsApp", body: "Checkout opens WhatsApp with your order typed out." },
  { title: "Pay by transfer", body: "We confirm stock and delivery, then send the total." },
  { title: "We check and deliver", body: "Tested where it applies, packed, then sent to you." },
];

function HowOrderingWorks() {
  return (
    <section aria-labelledby="how-heading" className="reveal mx-auto max-w-7xl px-4 pt-20 sm:px-6 md:pt-28">
      <h2 id="how-heading" className="text-fg text-2xl font-semibold tracking-[-0.03em] sm:text-[2rem]">
        How ordering works
      </h2>
      <ol className="border-hairline mt-8 grid border-t sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s, i) => (
          <li
            key={s.title}
            className={cn(
              "border-hairline border-b py-6 sm:pr-8 lg:border-b-0 lg:py-8",
              i > 0 && "lg:border-l lg:pl-8",
              i % 2 === 1 && "sm:border-l sm:pl-8",
            )}
          >
            <span className="num text-muted text-xs">0{i + 1}</span>
            <h3 className="text-fg mt-3 text-base font-medium">{s.title}</h3>
            <p className="text-muted mt-1 text-sm leading-relaxed">{s.body}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function HelpBand() {
  return (
    <section className="reveal mx-auto w-full max-w-7xl px-4 pt-20 sm:px-6 md:pt-28">
      <div className="grid overflow-hidden rounded-3xl bg-[#eef1f5] md:grid-cols-2">
        <div className="flex flex-col justify-center p-8 sm:p-12 lg:p-16">
          <h2 className="text-[1.75rem] leading-[1.1] font-semibold tracking-[-0.03em] text-[#09090b] sm:text-[2.25rem]">
            Not sure what you need?
          </h2>
          <p className="mt-4 max-w-md text-[15px] leading-relaxed text-[#3f4654] sm:text-base">
            Starting a support job, fighting neck pain, or losing Wi‑Fi every time the light goes? Tell us how
            you work and your budget. We&apos;ll suggest a setup.
          </p>
          <Link href="/contact" className={buttonClass("primary", "lg", "mt-8 w-fit px-6")}>
            <MessageCircle aria-hidden /> Ask us on WhatsApp
          </Link>
        </div>
        <div className="relative min-h-[300px] md:min-h-[440px]">
          <Image
            src="/banners/help.webp"
            alt="A USB headset and a folding phone stand"
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            quality={85}
            className="object-cover"
          />
        </div>
      </div>
    </section>
  );
}
