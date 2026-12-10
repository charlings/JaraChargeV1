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
      <h2 className="text-ink text-[17px] font-bold">{title}</h2>
      <ul className="mt-5 space-y-3.5">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-ink/75 hover:text-blue text-[15px] transition-colors">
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
    <footer className="border-line text-ink mt-auto border-t bg-white">
      <div className="mx-auto grid max-w-7xl gap-x-10 gap-y-12 px-4 pt-16 pb-12 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.25fr_0.8fr_0.8fr_0.9fr_1.4fr]">
        <div>
          <Logo />
          <ul className="text-ink/80 mt-6 space-y-4 text-[15px]">
            <li className="flex gap-3">
              <MapPin className="text-ink/60 mt-0.5 size-5 shrink-0" strokeWidth={1.6} aria-hidden />
              Online store, delivering across Nigeria
            </li>
            <li className="flex gap-3">
              <MessageCircle className="text-ink/60 mt-0.5 size-5 shrink-0" strokeWidth={1.6} aria-hidden />
              <span>
                <span className="text-ink font-semibold">WhatsApp: </span>
                <Link href="/contact" className="hover:text-blue">
                  chat with us
                </Link>
              </span>
            </li>
            {siteConfig.contact.email && (
              <li className="flex gap-3">
                <Mail className="text-ink/60 mt-0.5 size-5 shrink-0" strokeWidth={1.6} aria-hidden />
                <span>
                  <span className="text-ink font-semibold">Email: </span>
                  <a href={`mailto:${siteConfig.contact.email}`} className="hover:text-blue">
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

        <div>
          <h2 className="text-ink text-[17px] font-bold">Newsletter</h2>
          <p className="text-ink/75 mt-5 text-[15px] leading-relaxed">
            New arrivals, restocks and workspace tips. One email a fortnight at most.
          </p>
          <NewsletterForm className="mt-5" />
          {socials.length > 0 && (
            <ul className="mt-3 flex gap-5" aria-label="JaraCharge on social media">
              {socials.map(([brand, url]) => (
                <li key={brand}>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-ink hover:text-blue"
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

      <div className="border-line mx-auto max-w-7xl border-t px-4 sm:px-6">
        <div className="text-ink/80 flex flex-col gap-4 py-7 pr-16 text-[15px] sm:flex-row sm:items-center sm:justify-between sm:pr-20">
          <p>
            © <Year />, {siteConfig.name}. All rights reserved.
          </p>
          <ul className="flex flex-wrap gap-2" aria-label="How you pay">
            <li className="border-line inline-flex h-8 items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-semibold">
              <Landmark className="text-blue size-4" aria-hidden /> Bank transfer
            </li>
            <li className="border-line inline-flex h-8 items-center gap-1.5 rounded-[6px] border px-2.5 text-xs font-semibold">
              <BrandIcon brand="whatsapp" className="size-4 text-[#25D366]" /> Order on WhatsApp
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
