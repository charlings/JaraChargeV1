import Image from "next/image";
import Link from "next/link";
import type { BundleSummary } from "@/features/catalog/types";
import { formatNaira } from "@/lib/money";
import { AddToCartButton } from "./add-to-cart-button";

export function bundleSaving(b: BundleSummary) {
  return b.itemsTotal > b.price ? b.itemsTotal - b.price : 0;
}

export function bundleUnavailable(b: BundleSummary) {
  return b.items.some((i) => i.availability === "out_of_stock");
}

export function BundleCard({ bundle, eager = false }: { bundle: BundleSummary; eager?: boolean }) {
  const href = `/bundles/${bundle.slug}`;
  const saving = bundleSaving(bundle);
  const unavailable = bundleUnavailable(bundle);

  return (
    <article className="group border-hairline flex flex-col overflow-hidden rounded-3xl border bg-white">
      <Link href={href} className="relative block aspect-[16/9] bg-[#0b0c10]" tabIndex={-1} aria-hidden>
        {bundle.imageUrl && (
          <Image
            src={bundle.imageUrl}
            alt=""
            fill
            loading={eager ? "eager" : "lazy"}
            sizes="(min-width: 1024px) 600px, 100vw"
            className="object-cover opacity-90 transition-transform duration-500 group-hover:scale-[1.03]"
          />
        )}
        {saving > 0 && (
          <span className="num absolute top-4 left-4 rounded-full bg-white px-2.5 py-1 text-xs text-[#09090b]">
            Save {formatNaira(saving)}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h2 className="text-fg text-xl font-semibold tracking-[-0.02em]">
          <Link href={href} className="hover:underline">
            {bundle.name}
          </Link>
        </h2>
        <p className="text-muted mt-2 text-sm leading-relaxed">{bundle.description}</p>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label={`In the ${bundle.name}`}>
          {bundle.items.map((i) => (
            <li key={i.slug} className="bg-subtle relative size-14 rounded-lg" title={i.name}>
              {i.imageUrl && (
                <Image
                  src={i.imageUrl}
                  alt={i.name}
                  fill
                  sizes="56px"
                  className="object-contain p-1.5 mix-blend-multiply"
                />
              )}
              {i.quantity > 1 && (
                <span className="bg-fg text-surface num absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full text-[10px]">
                  {i.quantity}
                </span>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
          <p>
            <span className="num text-fg block text-xl">{formatNaira(bundle.price)}</span>
            {saving > 0 && (
              <span className="text-muted text-xs">
                <span className="num line-through">{formatNaira(bundle.itemsTotal)}</span> bought separately
              </span>
            )}
          </p>
          <div className="flex gap-2">
            <Link
              href={href}
              className="border-hairline text-fg hover:bg-subtle inline-flex h-11 items-center rounded-lg border px-4 text-sm font-medium"
            >
              See what&apos;s inside
            </Link>
            <AddToCartButton
              variant="full"
              label={unavailable ? "Out of stock" : "Add to cart"}
              disabled={unavailable}
              className="w-auto px-5"
              type="bundle"
              id={bundle.id}
              slug={bundle.slug}
              name={bundle.name}
              imageUrl={bundle.items[0]?.imageUrl ?? null}
              price={bundle.price}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
