import type { Metadata } from "next";
import { BundleCard } from "@/components/store/bundle-card";
import { PageIntro } from "@/components/store/page-intro";
import { getBundles } from "@/features/catalog/queries";

export const metadata: Metadata = {
  title: "Setups and combo deals",
  description:
    "Ready-made remote work setups for calls, coding and power cuts, for less than buying each item.",
  alternates: { canonical: "/bundles" },
};

export default async function BundlesPage() {
  const bundles = await getBundles();

  return (
    <div className="mx-auto max-w-7xl px-4 pt-6 pb-20 sm:px-6 md:pt-8">
      <PageIntro crumbs={[{ href: "/", label: "Home" }, { label: "Setups" }]} title="Setups">
        Gear that works together, picked for how you work. Each setup costs less than buying the items one by
        one.
      </PageIntro>
      {bundles.length > 0 ? (
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {bundles.map((b, i) => (
            <BundleCard key={b.id} bundle={b} eager={i < 2} />
          ))}
        </div>
      ) : (
        <p className="bg-subtle text-muted mt-10 rounded-[16px] px-6 py-12 text-center">
          New setups are on the way. In the meantime, browse the shop or ask us to put one together for you.
        </p>
      )}
    </div>
  );
}
