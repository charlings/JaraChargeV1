import Image from "next/image";
import Link from "next/link";
import { ImageOff } from "lucide-react";
import type { ProductSummary } from "@/features/catalog/types";
import { formatNaira } from "@/lib/money";
import { AddToCartButton } from "./add-to-cart-button";
import { AvailabilityMeter } from "./availability";
import { QuickView } from "./quick-view";

const actionButton =
  "grid size-9 place-items-center rounded-full bg-[#09090b] text-white shadow-[0_8px_20px_-8px_rgb(9_9_11/0.5)] transition-colors hover:bg-accent disabled:bg-sunken disabled:text-muted [@media(hover:hover)]:size-10 [&_svg]:size-4";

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
  const imageClass = "object-contain p-6 mix-blend-multiply sm:p-8";
  const sizes = "(min-width: 1280px) 300px, (min-width: 768px) 32vw, 48vw";

  return (
    <article className="group relative flex flex-col">
      <div className="bg-subtle relative aspect-square overflow-hidden rounded-2xl">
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
            <span className="text-muted grid h-full place-items-center">
              <ImageOff className="size-8" aria-hidden />
              <span className="sr-only">No photo yet</span>
            </span>
          )}
        </Link>

        {saving ? (
          <span className="num pointer-events-none absolute top-3 left-3 rounded-full bg-[#09090b] px-2 py-0.5 text-[11px] font-medium text-white">
            −{saving}%
          </span>
        ) : null}

        {/* Quick actions: always visible on touch screens, slide up on hover elsewhere */}
        <div className="absolute inset-x-0 bottom-2 flex justify-end gap-1.5 pr-2 transition duration-300 [@media(hover:hover)]:bottom-2 [@media(hover:hover)]:translate-y-3 [@media(hover:hover)]:justify-center [@media(hover:hover)]:gap-2 [@media(hover:hover)]:pr-0 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-focus-within:translate-y-0 [@media(hover:hover)]:group-focus-within:opacity-100 [@media(hover:hover)]:group-hover:translate-y-0 [@media(hover:hover)]:group-hover:opacity-100">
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

      <div className="mt-3 flex flex-1 flex-col px-0.5">
        <h3 className="text-fg text-sm leading-snug font-medium sm:text-[15px]">
          <Link href={href} className="hover:underline hover:underline-offset-4">
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 flex items-baseline gap-2">
          <span className="num text-fg text-sm whitespace-nowrap sm:text-[15px]">
            {formatNaira(product.price)}
          </span>
          {product.compareAtPrice ? (
            <span className="num text-muted text-xs whitespace-nowrap line-through">
              {formatNaira(product.compareAtPrice)}
            </span>
          ) : null}
        </p>
        <AvailabilityMeter
          className="mt-auto pt-2.5"
          availability={product.availability}
          leadTimeDays={product.leadTimeDays}
        />
      </div>
    </article>
  );
}
