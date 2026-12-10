import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MessageCircle, PackageSearch } from "lucide-react";
import { BrandIcon } from "@/components/store/brand-icon";
import { Markdown } from "@/components/store/markdown";
import { PageIntro } from "@/components/store/page-intro";
import { getPage, getPublicSettings } from "@/features/catalog/queries";
import { formatPhoneLocal } from "@/lib/phone";
import { siteConfig } from "@/lib/site";
import { waLink } from "@/lib/whatsapp";

export const metadata: Metadata = {
  title: "Contact us",
  description: "Questions about a product, your order or delivery? Message JaraCharge on WhatsApp.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const [settings, page] = await Promise.all([getPublicSettings(), getPage("contact")]);
  const number = settings.whatsappNumber;

  return (
    <div className="mx-auto max-w-5xl px-4 pt-6 pb-20 sm:px-6 md:pt-8">
      <PageIntro crumbs={[{ href: "/", label: "Home" }, { label: "Contact" }]} title="Talk to us">
        Real people answer on WhatsApp. Ask about a product, get a setup suggested for your budget, or check
        on an order.
      </PageIntro>

      <div className="mt-10 grid gap-5 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
        <div className="bg-night flex flex-col rounded-[18px] p-7 text-white sm:p-9">
          <BrandIcon brand="whatsapp" className="size-9 text-[#25D366]" />
          <h2 className="mt-5 text-2xl font-extrabold uppercase">Chat on WhatsApp</h2>
          {number ? (
            <>
              <p className="mt-2 text-white/70">
                Message us on <span className="font-semibold text-white">{formatPhoneLocal(number)}</span>.
              </p>
              <a
                href={waLink(number, "Hi JaraCharge, I have a question.")}
                target="_blank"
                rel="noreferrer"
                className="rounded-control mt-8 inline-flex h-12 w-fit items-center gap-2 bg-[#25D366] px-6 text-sm font-bold text-[#06280f] transition-colors hover:bg-[#3ae07a]"
              >
                <MessageCircle className="size-4" aria-hidden /> Start a chat
              </a>
            </>
          ) : (
            <p className="mt-2 text-white/70">Our WhatsApp number will be here soon.</p>
          )}
        </div>

        <ul className="grid gap-5">
          <li className="border-line rounded-[18px] border p-6">
            <PackageSearch className="text-blue size-6" strokeWidth={1.7} aria-hidden />
            <h2 className="text-navy mt-3 font-bold">Already ordered?</h2>
            <p className="text-slate mt-1 text-sm">
              See where your order is with its reference and your phone number.
            </p>
            <Link href="/track" className="text-blue mt-3 inline-block text-sm font-semibold hover:underline">
              Track your order
            </Link>
          </li>
          {siteConfig.contact.email && (
            <li className="border-line rounded-[18px] border p-6">
              <Mail className="text-blue size-6" strokeWidth={1.7} aria-hidden />
              <h2 className="text-navy mt-3 font-bold">Email</h2>
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="text-blue mt-1 inline-block text-sm font-semibold hover:underline"
              >
                {siteConfig.contact.email}
              </a>
            </li>
          )}
          {settings.deliveryNote && (
            <li className="border-line rounded-[18px] border p-6">
              <h2 className="text-navy font-bold">Delivery</h2>
              <p className="text-slate mt-1 text-sm">{settings.deliveryNote}</p>
            </li>
          )}
        </ul>
      </div>

      {page?.body && <Markdown className="mt-12 max-w-3xl">{page.body}</Markdown>}
    </div>
  );
}
