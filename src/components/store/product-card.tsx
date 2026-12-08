import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import type { ProductSummary } from "@/features/catalog/types";
import { formatNaira } from "@/lib/money";
import { AddToCartButton } from "./add-to-cart-button";
import { AvailabilityMeter } from "./availability";

export function ProductCard({ product, priority = false }: { product: ProductSummary; priority?: boolean }) {
  const href = `/product/${product.slug}`;
  const saving =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;
  const outOfStock = product.availability === "out_of_stock";
  const tracked = product.stockQty !== null && product.availability !== "on_order";

  return (
    <article className="group flex flex-col">
      <Link href={href} className="rounded-card bg-offwhite relative block aspect-square overflow-hidden">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.imageAlt}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 300px, (min-width: 768px) 30vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="text-slate grid h-full place-items-center">
            <ImageOff className="size-8" aria-hidden />
            <span className="sr-only">No photo yet</span>
          </span>
        )}
        {saving ? (
          <span className="bg-blue absolute top-3 left-3 rounded-full px-2.5 py-1 text-xs font-bold text-white">
            Save {saving}%
          </span>
        ) : null}
      </Link>

      <div className="mt-4 flex flex-1 flex-col">
        <AvailabilityMeter availability={product.availability} leadTimeDays={product.leadTimeDays} />
        <h3 className="text-ink mt-2 font-sans text-[15px] leading-snug font-semibold">
          <Link href={href} className="hover:text-blue">
            {product.name}
          </Link>
        </h3>
        <div className="mt-auto flex items-end justify-between gap-3 pt-3">
          <p className="flex flex-col leading-tight">
            {product.compareAtPrice ? (
              <span className="text-slate text-xs line-through">{formatNaira(product.compareAtPrice)}</span>
            ) : null}
            <span className="text-navy text-lg font-bold whitespace-nowrap">
              {formatNaira(product.price)}
            </span>
          </p>
          <AddToCartButton
            type="product"
            id={product.id}
            slug={product.slug}
            name={product.name}
            imageUrl={product.imageUrl}
            price={product.price}
            maxQuantity={tracked ? (product.stockQty ?? undefined) : undefined}
            disabled={outOfStock}
          />
        </div>
      </div>
    </article>
  );
}
