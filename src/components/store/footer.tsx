import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { launchCategories } from "@/features/catalog/categories";
import { siteConfig } from "@/lib/site";
import { Logo } from "./logo";

const help = [
  { href: "/track", label: "Track your order" },
  { href: "/policies/delivery", label: "Delivery" },
  { href: "/policies/returns", label: "Returns and refunds" },
  { href: "/policies/warranty", label: "Warranty" },
  { href: "/faq", label: "FAQ" },
];

const company = [
  { href: "/about", label: "About JaraCharge" },
  { href: "/contact", label: "Contact" },
  { href: "/policies/privacy", label: "Privacy policy" },
  { href: "/policies/terms", label: "Terms of sale" },
];

function Column({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h2 className="font-display text-sm font-bold text-white">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-white/65 hover:text-white">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="bg-navy mt-auto text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo tone="light" />
          <p className="mt-4 max-w-xs text-sm text-white/65">{siteConfig.description}</p>
          <p className="rounded-card mt-6 flex max-w-xs gap-2 bg-white/5 p-3 text-xs text-white/75">
            <ShieldCheck className="text-blue mt-0.5 size-4 shrink-0" aria-hidden />
            We only send bank details from our official WhatsApp number, and the account name always matches
            our business name.
          </p>
        </div>
        <Column
          title="Shop"
          links={[
            ...launchCategories.map((c) => ({ href: `/category/${c.slug}`, label: c.name })),
            { href: "/bundles", label: "Bundles" },
          ]}
        />
        <Column title="Help" links={help} />
        <Column title="Company" links={company} />
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-6 text-xs text-white/50 sm:flex-row sm:justify-between sm:px-6">
          <p>© {siteConfig.name}. All prices in naira.</p>
          <p>Order online, confirm on WhatsApp, pay by bank transfer.</p>
        </div>
      </div>
    </footer>
  );
}
