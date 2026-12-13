import Link from "next/link";
import { SearchX } from "lucide-react";
import { buttonClass } from "@/components/ui/button";
import { browse, parseShopParams } from "@/features/catalog/browse";
import { getCatalog, getCategories } from "@/features/catalog/queries";
import type { CategorySummary } from "@/features/catalog/types";
import { ProductCard } from "./product-card";
import { ShopControls } from "./shop-controls";

type Params = Record<string, string | string[] | undefined>;

/** The shop's filtered product grid. Reads searchParams, so render it inside <Suspense>. */
export async function ProductListing({
  searchParams,
  category,
}: {
  searchParams: Promise<Params>;
  category?: CategorySummary;
}) {
  const [params, catalog, categories] = await Promise.all([searchParams, getCatalog(), getCategories()]);
  const filters = parseShopParams(params);
  if (category) filters.category = category.slug;
  const { items, ...result } = browse(catalog, filters);
  const filtered =
    filters.q ||
    filters.brands.length ||
    filters.stock.length ||
    filters.min !== null ||
    filters.max !== null;

  return (
    <ShopControls
      filters={filters}
      result={result}
      fixedCategory={category ? { slug: category.slug, name: category.name } : undefined}
      categories={categories.map((c) => ({ slug: c.slug, name: c.name }))}
    >
      {items.length > 0 ? (
        <section aria-labelledby="results-heading">
          <h2 id="results-heading" className="sr-only">
            Products
          </h2>
          <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3">
            {items.map((p, i) => (
              <ProductCard key={p.id} product={p} eager={i < 3} />
            ))}
          </div>
        </section>
      ) : (
        <div className="border-hairline flex flex-col items-center rounded-3xl border border-dashed px-6 py-16 text-center">
          <SearchX className="text-fg/40 size-8" strokeWidth={1.4} aria-hidden />
          <h2 className="text-fg mt-4 text-lg font-semibold tracking-[-0.02em]">
            {filters.q ? `Nothing found for “${filters.q}”` : "No products match these filters"}
          </h2>
          <p className="text-muted mt-2 max-w-sm text-sm leading-relaxed">
            {filtered
              ? "Try fewer filters or a shorter word. If you need something we don't list, ask us on WhatsApp and we'll check with our suppliers."
              : "Nothing here yet. New stock is on the way."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {filtered && (
              <Link
                href={category ? `/category/${category.slug}` : "/shop"}
                className={buttonClass("inverse", "md")}
              >
                Clear filters
              </Link>
            )}
            <Link href="/contact" className={buttonClass("secondary", "md")}>
              Ask on WhatsApp
            </Link>
          </div>
        </div>
      )}
    </ShopControls>
  );
}

export function ListingSkeleton() {
  return (
    <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-10" aria-hidden>
      <div className="hidden space-y-4 lg:block">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="bg-sunken h-24 animate-pulse rounded-xl" />
        ))}
      </div>
      <div>
        <div className="bg-sunken h-10 w-full animate-pulse rounded-lg" />
        <div className="mt-6 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="bg-subtle aspect-[4/5] animate-pulse rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}
