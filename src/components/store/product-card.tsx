import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import type { ProductSummary } from "@/features/catalog/types";
import { formatNaira } from "@/lib/money";
import { AddToCartButton } from "./add-to-cart-button";
import { AvailabilityMeter } from "./availability";

/**
 * Product tile in the "studio" style: the product sits alone on a soft grey stage.
 * Cut-out PNG/WebP sit on the grey directly; photos shot on white blend into it
 * (mix-blend-multiply), so supplier photos look consistent too.
 */
export function ProductCard({ product, priority = false }: { product: ProductSummary; priority?: boolean }) {
  const href = `/product/${product.slug}`;
  const saving =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;
  const outOfStock = product.availability === "out_of_stock";
  const tracked = product.stockQty !== null && product.availability !== "on_order";

  return (
    <article className="group bg-stage flex flex-col rounded-[16px] p-3 transition-shadow hover:shadow-[0_16px_40px_-20px_rgb(15_27_43/0.35)] sm:p-4">
      <Link href={href} className="relative block aspect-square">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.imageAlt}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 280px, (min-width: 768px) 30vw, 45vw"
            className="object-contain p-4 mix-blend-multiply drop-shadow-[0_14px_18px_rgb(15_27_43/0.18)] transition-transform duration-500 group-hover:scale-[1.04] sm:p-6"
          />
        ) : (
          <span className="text-slate grid h-full place-items-center">
            <ImageOff className="size-8" aria-hidden />
            <span className="sr-only">No photo yet</span>
          </span>
        )}
        {saving ? (
          <span className="bg-blue absolute top-0 left-0 rounded-full px-2.5 py-1 text-[11px] font-bold text-white">
            −{saving}%
          </span>
        ) : null}
      </Link>

      <div className="mt-3 flex flex-1 flex-col px-1">
        <h3 className="text-ink font-sans text-sm leading-snug font-semibold sm:text-[15px]">
          <Link href={href} className="hover:text-blue">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1.5 flex items-baseline gap-2">
          <span className="text-navy font-bold whitespace-nowrap">{formatNaira(product.price)}</span>
          {product.compareAtPrice ? (
            <span className="text-slate text-xs whitespace-nowrap line-through">
              {formatNaira(product.compareAtPrice)}
            </span>
          ) : null}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <AvailabilityMeter availability={product.availability} leadTimeDays={product.leadTimeDays} />
          <AddToCartButton
            type="product"
            id={product.id}
            slug={product.slug}
            name={product.name}
            imageUrl={product.imageUrl}
            price={product.price}
            maxQuantity={tracked ? (product.stockQty ?? undefined) : undefined}
            disabled={outOfStock}
            className="size-9"
          />
        </div>
      </div>
    </article>
  );
}
