import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Landmark,
  MessageCircle,
  PackageCheck,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { ButtonLink } from "@/components/ui/button";
import { categoryIcon, launchCategories } from "@/features/catalog/categories";

const steps = [
  {
    icon: ShoppingBag,
    title: "Add to cart",
    body: "Pick what you need. Every product shows whether it's in stock or available on order, and how long it takes.",
  },
  {
    icon: MessageCircle,
    title: "Send your order on WhatsApp",
    body: "Checkout opens WhatsApp with your order ready to send. We confirm availability and the delivery fee.",
  },
  {
    icon: Landmark,
    title: "Pay by bank transfer",
    body: "Once we've confirmed, we send the total and our account details. No card needed, no surprise charges.",
  },
  {
    icon: PackageCheck,
    title: "We inspect, then deliver",
    body: "Each item is checked, tested where it applies and packaged before it leaves us.",
  },
];

const reasons = [
  {
    icon: BadgeCheck,
    title: "Inspected before dispatch",
    body: "Right model, no damage, accessories complete. We photograph your order before it ships.",
  },
  {
    icon: ShieldCheck,
    title: "Honest availability",
    body: "If we don't hold it, we say “available on order” with a lead time. No fake “in stock”.",
  },
  {
    icon: Truck,
    title: "Delivery across Nigeria",
    body: "Delivery fees are quoted for your address before you pay, so the total is the total.",
  },
  {
    icon: MessageCircle,
    title: "Real help on WhatsApp",
    body: "Tell us what you do — support agent, developer, VA — and we'll suggest the right setup.",
  },
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-navy relative overflow-hidden text-white">
        <div
          aria-hidden
          className="bg-blue/25 pointer-events-none absolute -top-40 right-[-10%] size-[640px] rounded-full blur-3xl"
        />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:py-24 lg:grid-cols-[1.1fr_1fr] lg:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-white/80">
              <span className="bg-blue size-1.5 rounded-full" aria-hidden />
              For remote workers, freelancers and tech teams in Nigeria
            </p>
            <h1 className="mt-6 text-4xl leading-[1.05] font-extrabold sm:text-5xl lg:text-6xl">
              Everything your <span className="text-blue">workspace</span> needs.
            </h1>
            <p className="mt-6 max-w-xl text-base text-white/75 sm:text-lg">
              Laptop stands, headsets, USB-C hubs, backup power and more — chosen for people who work from
              anywhere, and inspected before they reach you.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/shop" size="lg">
                Shop all products <ArrowRight aria-hidden />
              </ButtonLink>
              <ButtonLink href="/bundles" size="lg" variant="ghostLight">
                See workspace bundles
              </ButtonLink>
            </div>
            <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/70">
              <li className="flex items-center gap-2">
                <BadgeCheck className="text-blue size-4" aria-hidden /> Inspected before dispatch
              </li>
              <li className="flex items-center gap-2">
                <Truck className="text-blue size-4" aria-hidden /> Nationwide delivery
              </li>
              <li className="flex items-center gap-2">
                <MessageCircle className="text-blue size-4" aria-hidden /> Order on WhatsApp
              </li>
            </ul>
          </div>

          <nav aria-label="Shop by category" className="grid grid-cols-2 gap-3 sm:gap-4">
            {launchCategories.map((c) => {
              const Icon = categoryIcon(c.slug);
              return (
                <Link
                  key={c.slug}
                  href={`/category/${c.slug}`}
                  className="group rounded-card hover:border-blue/60 border border-white/10 bg-white/[0.06] p-4 transition hover:bg-white/10 sm:p-5"
                >
                  <span className="rounded-control bg-blue/15 text-blue group-hover:bg-blue grid size-10 place-items-center transition group-hover:text-white">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-display mt-4 block text-sm font-bold sm:text-base">{c.name}</span>
                  <span className="mt-1 block text-xs text-white/60 sm:text-sm">{c.blurb}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </section>

      {/* How ordering works */}
      <section className="bg-offwhite" aria-labelledby="how-heading">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 md:py-20">
          <div className="max-w-2xl">
            <p className="text-blue text-sm font-semibold">How ordering works</p>
            <h2 id="how-heading" className="text-navy mt-2 text-3xl font-extrabold sm:text-4xl">
              Shop online. Confirm on WhatsApp. Pay by transfer.
            </h2>
          </div>
          <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <li key={s.title} className="rounded-card border-line border bg-white p-6">
                <div className="flex items-center justify-between">
                  <span className="rounded-control text-blue grid size-10 place-items-center bg-blue-50">
                    <s.icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-display text-slate text-sm font-bold">0{i + 1}</span>
                </div>
                <h3 className="text-navy mt-5 text-lg font-bold">{s.title}</h3>
                <p className="text-slate mt-2 text-sm">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Why JaraCharge */}
      <section aria-labelledby="why-heading">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 md:py-20 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="text-blue text-sm font-semibold">Why JaraCharge</p>
            <h2 id="why-heading" className="text-navy mt-2 text-3xl font-extrabold sm:text-4xl">
              A smaller shop that checks everything it sells.
            </h2>
            <p className="text-slate mt-4">
              We don&apos;t list thousands of random gadgets. We pick gear that makes remote work easier,
              check it, and tell you plainly when it will arrive.
            </p>
          </div>
          <ul className="grid gap-x-8 gap-y-10 sm:grid-cols-2">
            {reasons.map((r) => (
              <li key={r.title}>
                <r.icon className="text-blue size-6" aria-hidden />
                <h3 className="text-navy mt-4 text-lg font-bold">{r.title}</h3>
                <p className="text-slate mt-2 text-sm">{r.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Help choosing */}
      <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 md:pb-24">
        <div className="rounded-card bg-navy flex flex-col items-start gap-6 px-6 py-10 text-white sm:px-10 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-2xl font-extrabold sm:text-3xl">Not sure what you need?</h2>
            <p className="mt-2 max-w-xl text-white/70">
              New remote job, frequent power cuts, or a desk that hurts your neck? Tell us, and we&apos;ll put
              together the right setup for your budget.
            </p>
          </div>
          <ButtonLink href="/contact" size="lg">
            <MessageCircle aria-hidden /> Ask us on WhatsApp
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
