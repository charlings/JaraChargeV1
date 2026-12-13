import Link from "next/link";
import { cacheLife } from "next/cache";
import { Landmark, Mail, MapPin, MessageCircle } from "lucide-react";
import type { CategorySummary } from "@/features/catalog/types";
import { siteConfig } from "@/lib/site";
import { BrandIcon, type Brand } from "./brand-icon";
import { Logo } from "./logo";
import { NewsletterForm } from "./newsletter-form";

const information = [
  { href: "/about", label: "About us" },
  { href: "/contact", label: "Contact us" },
  { href: "/faq", label: "FAQs" },
  { href: "/track", label: "Track your order" },
  { href: "/bundles", label: "Setups" },
];

const service = [
  { href: "/policies/delivery", label: "Delivery" },
  { href: "/policies/returns", label: "Returns and refunds" },
  { href: "/policies/warranty", label: "Warranty" },
  { href: "/policies/terms", label: "Terms of sale" },
  { href: "/policies/privacy", label: "Privacy policy" },
];

async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

function Column({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-fg text-[13px] font-medium">{title}</h2>
      <ul className="mt-4 space-y-2.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-muted hover:text-fg text-[13px] transition-colors">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Footer({
  categories,
  socials: fromSettings = {},
}: {
  categories: Pick<CategorySummary, "slug" | "name">[];
  /** Social links from Settings; the NEXT_PUBLIC_* ones are a fallback. */
  socials?: Record<string, string>;
}) {
  const socials = (Object.keys(siteConfig.social) as Brand[])
    .map(
      (brand) =>
        [brand, fromSettings[brand] || siteConfig.social[brand as keyof typeof siteConfig.social]] as const,
    )
    .filter(([, url]) => url);

  return (
    <footer className="border-hairline bg-subtle text-fg mt-24 border-t">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-8 gap-y-10 px-4 pt-14 pb-10 sm:px-6 md:grid-cols-3 lg:grid-cols-[1.3fr_0.8fr_0.9fr_0.9fr_1.4fr]">
        <div className="col-span-2 md:col-span-3 lg:col-span-1">
          <Logo />
          <ul className="text-muted mt-5 space-y-3 text-[13px]">
            <li className="flex gap-3">
              <MapPin className="text-fg/50 mt-px size-4 shrink-0" strokeWidth={1.6} aria-hidden />
              Online store, delivering across Nigeria
            </li>
            <li className="flex gap-3">
              <MessageCircle className="text-fg/50 mt-px size-4 shrink-0" strokeWidth={1.6} aria-hidden />
              <span>
                <span className="text-fg">WhatsApp: </span>
                <Link href="/contact" className="hover:text-fg underline-offset-4 hover:underline">
                  chat with us
                </Link>
              </span>
            </li>
            {siteConfig.contact.email && (
              <li className="flex gap-3">
                <Mail className="text-fg/50 mt-px size-4 shrink-0" strokeWidth={1.6} aria-hidden />
                <span>
                  <span className="text-fg">Email: </span>
                  <a
                    href={`mailto:${siteConfig.contact.email}`}
                    className="hover:text-fg underline-offset-4 hover:underline"
                  >
                    {siteConfig.contact.email}
                  </a>
                </span>
              </li>
            )}
          </ul>
        </div>

        <Column title="Information" links={information} />
        <Column
          title="Shop"
          links={categories.map((c) => ({ href: `/category/${c.slug}`, label: c.name }))}
        />
        <Column title="Customer service" links={service} />

        <div className="col-span-2 md:col-span-3 lg:col-span-1">
          <h2 className="text-fg text-[13px] font-medium">Newsletter</h2>
          <p className="text-muted mt-4 max-w-sm text-[13px] leading-relaxed">
            New arrivals, restocks and workspace tips. One email a fortnight at most.
          </p>
          <NewsletterForm className="mt-4" />
          {socials.length > 0 && (
            <ul className="mt-3 flex gap-5" aria-label="JaraCharge on social media">
              {socials.map(([brand, url]) => (
                <li key={brand}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-muted hover:text-fg transition-colors"
                    aria-label={brand}
                  >
                    <BrandIcon brand={brand} className="size-[18px]" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="border-hairline mx-auto max-w-7xl border-t px-4 sm:px-6">
        <div className="text-muted flex flex-col gap-4 py-6 pr-16 text-xs sm:flex-row sm:items-center sm:justify-between sm:pr-20">
          <p>
            © <Year />, {siteConfig.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-2" aria-label="How you pay">
            <li className="border-hairline bg-surface text-fg inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs">
              <Landmark className="text-fg/60 size-3.5" aria-hidden /> Bank transfer
            </li>
            <li className="border-hairline bg-surface text-fg inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs">
              <BrandIcon brand="whatsapp" className="text-fg/60 size-3.5" /> Order on WhatsApp
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
