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
    <article className="group border-line flex flex-col overflow-hidden rounded-[18px] border bg-white">
      <Link href={href} className="bg-night relative block aspect-[16/9]" tabIndex={-1} aria-hidden>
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
          <span className="absolute top-4 left-4 rounded-full bg-blue-600 px-3 py-1 text-xs font-bold text-white">
            Save {formatNaira(saving)}
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <h2 className="text-navy text-xl font-extrabold uppercase">
          <Link href={href} className="hover:text-blue">
            {bundle.name}
          </Link>
        </h2>
        <p className="text-slate mt-2 text-sm leading-relaxed">{bundle.description}</p>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label={`In the ${bundle.name}`}>
          {bundle.items.map((i) => (
            <li key={i.slug} className="bg-stage relative size-14 rounded-[10px]" title={i.name}>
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
                <span className="bg-navy absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full text-[10px] font-bold text-white">
                  {i.quantity}
                </span>
              )}
            </li>
          ))}
        </ul>
        <div className="mt-auto flex flex-wrap items-end justify-between gap-4 pt-6">
          <p>
            <span className="text-navy block text-2xl font-bold">{formatNaira(bundle.price)}</span>
            {saving > 0 && (
              <span className="text-slate text-xs">
                <span className="line-through">{formatNaira(bundle.itemsTotal)}</span> bought separately
              </span>
            )}
          </p>
          <div className="flex gap-2">
            <Link
              href={href}
              className="rounded-control border-line text-ink hover:border-navy inline-flex h-11 items-center border px-4 text-sm font-semibold"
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
