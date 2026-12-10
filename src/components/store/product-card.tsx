import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import type { ProductSummary } from "@/features/catalog/types";
import { formatNaira } from "@/lib/money";
import { AddToCartButton } from "./add-to-cart-button";
import { AvailabilityMeter } from "./availability";
import { QuickView } from "./quick-view";

const actionButton =
  "grid size-9 place-items-center rounded-full bg-navy text-white shadow-lg transition-colors hover:bg-blue disabled:bg-line disabled:text-slate [@media(hover:hover)]:size-11 [&_svg]:size-4 [@media(hover:hover)]:[&_svg]:size-[18px]";

/**
 * Product tile in the "studio" style: the product sits alone on a soft grey stage.
 * On hover the photo "breathes", a second photo swaps in if there is one, and the
 * add-to-cart / quick-view buttons slide up. Cut-outs sit on the grey directly; photos
 * shot on white blend into it (mix-blend-multiply).
 */
/** `eager`: load at once (cards at the top of a page) without a preload, so the page's main image still goes first. */
export function ProductCard({ product, eager = false }: { product: ProductSummary; eager?: boolean }) {
  const href = `/product/${product.slug}`;
  const saving =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : null;
  const outOfStock = product.availability === "out_of_stock";
  const tracked = product.stockQty !== null && product.availability !== "on_order";
  const imageClass =
    "object-contain p-5 mix-blend-multiply drop-shadow-[0_14px_18px_rgb(15_27_43/0.18)] sm:p-7";
  const sizes = "(min-width: 1280px) 300px, (min-width: 768px) 32vw, 48vw";

  return (
    <article className="group bg-stage relative flex flex-col rounded-[16px] p-3 transition-shadow duration-300 hover:shadow-[0_18px_44px_-22px_rgb(15_27_43/0.45)] sm:p-4">
      <div className="relative aspect-square overflow-hidden rounded-[12px]">
        <Link href={href} className="absolute inset-0" aria-label={product.name}>
          {product.imageUrl ? (
            <>
              <span className="breathe absolute inset-0">
                <Image
                  src={product.imageUrl}
                  alt={product.imageAlt}
                  fill
                  loading={eager ? "eager" : "lazy"}
                  sizes={sizes}
                  quality={92}
                  className={`${imageClass} transition-opacity duration-500 ${product.secondImageUrl ? "group-hover:opacity-0" : ""}`}
                />
              </span>
              {product.secondImageUrl && (
                <span className="breathe absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  <Image
                    src={product.secondImageUrl}
                    alt=""
                    fill
                    sizes={sizes}
                    quality={92}
                    className={imageClass}
                  />
                </span>
              )}
            </>
          ) : (
            <span className="text-slate grid h-full place-items-center">
              <ImageOff className="size-8" aria-hidden />
              <span className="sr-only">No photo yet</span>
            </span>
          )}
        </Link>

        {saving ? (
          <span className="pointer-events-none absolute top-0 left-0 rounded-full bg-blue-600 px-2.5 py-1 text-[11px] font-bold text-white">
            −{saving}%
          </span>
        ) : null}

        {/* Quick actions: always visible on touch screens, slide up on hover elsewhere */}
        <div className="absolute inset-x-0 bottom-1 flex justify-end gap-1.5 pr-1 transition duration-300 [@media(hover:hover)]:bottom-2 [@media(hover:hover)]:translate-y-3 [@media(hover:hover)]:justify-center [@media(hover:hover)]:gap-2 [@media(hover:hover)]:pr-0 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100">
          <AddToCartButton
            type="product"
            id={product.id}
            slug={product.slug}
            name={product.name}
            imageUrl={product.imageUrl}
            price={product.price}
            maxQuantity={tracked ? (product.stockQty ?? undefined) : undefined}
            disabled={outOfStock}
            className={actionButton}
          />
          <QuickView product={product} className={actionButton} />
        </div>
      </div>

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
        <AvailabilityMeter
          className="mt-auto pt-3"
          availability={product.availability}
          leadTimeDays={product.leadTimeDays}
        />
      </div>
    </article>
  );
}
