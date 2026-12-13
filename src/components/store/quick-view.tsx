"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { Eye, Minus, Plus, X } from "lucide-react";
import { MAX_LINE_QUANTITY } from "@/features/cart/store";
import type { ProductSummary } from "@/features/catalog/types";
import { formatNaira } from "@/lib/money";
import { AddToCartButton } from "./add-to-cart-button";
import { AvailabilityMeter } from "./availability";

/** Round "quick view" button for product cards, and the popup it opens. */
export function QuickView({ product, className }: { product: ProductSummary; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [qty, setQty] = useState(1);
  const tracked = product.stockQty !== null && product.availability !== "on_order";
  const max = Math.max(
    1,
    Math.min(tracked ? (product.stockQty ?? MAX_LINE_QUANTITY) : MAX_LINE_QUANTITY, MAX_LINE_QUANTITY),
  );
  const outOfStock = product.availability === "out_of_stock";
  const close = () => ref.current?.close();

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setQty(1);
          ref.current?.showModal();
        }}
        aria-label={`Quick view: ${product.name}`}
        aria-haspopup="dialog"
        className={className}
      >
        <Eye className="size-[18px]" aria-hidden />
      </button>

      <dialog
        ref={ref}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        aria-label={product.name}
        className="text-fg m-auto w-[min(920px,calc(100vw-24px))] rounded-[20px] bg-white p-0 shadow-2xl open:animate-[pop-in_220ms_ease-out]"
      >
        <div className="relative grid md:grid-cols-2">
          <button
            type="button"
            onClick={close}
            className="hover:bg-sunken absolute top-3 right-3 z-10 grid size-9 place-items-center rounded-full bg-white/80"
            aria-label="Close quick view"
          >
            <X className="size-5" aria-hidden />
          </button>
          <div className="bg-subtle relative aspect-square md:aspect-auto md:min-h-[440px]">
            {product.imageUrl && (
              <Image
                src={product.imageUrl}
                alt={product.imageAlt}
                fill
                sizes="(min-width: 768px) 460px, 100vw"
                quality={92}
                className="object-contain p-10 mix-blend-multiply drop-shadow-[0_20px_26px_rgb(15_27_43/0.2)]"
              />
            )}
          </div>
          <div className="flex flex-col p-6 sm:p-8">
            <h2 className="text-fg pr-8 text-2xl leading-tight font-semibold tracking-[-0.03em]">
              {product.name}
            </h2>
            <p className="mt-3 flex items-baseline gap-2">
              <span className="num text-fg text-2xl tracking-[-0.03em]">{formatNaira(product.price)}</span>
              {product.compareAtPrice && (
                <span className="num text-muted text-sm line-through">
                  {formatNaira(product.compareAtPrice)}
                </span>
              )}
            </p>
            <AvailabilityMeter
              className="mt-2"
              availability={product.availability}
              leadTimeDays={product.leadTimeDays}
            />
            {product.shortDescription && (
              <p className="text-muted mt-4 text-sm leading-relaxed">{product.shortDescription}</p>
            )}

            <div className="mt-6 flex gap-3">
              <div
                className="border-hairline flex h-12 items-center rounded-lg border"
                role="group"
                aria-label="Quantity"
              >
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1 || outOfStock}
                  className="disabled:text-line grid h-full w-10 place-items-center"
                  aria-label="Decrease quantity"
                >
                  <Minus className="size-4" aria-hidden />
                </button>
                <output className="w-7 text-center font-semibold">{qty}</output>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(max, q + 1))}
                  disabled={qty >= max || outOfStock}
                  className="disabled:text-line grid h-full w-10 place-items-center"
                  aria-label="Increase quantity"
                >
                  <Plus className="size-4" aria-hidden />
                </button>
              </div>
              <AddToCartButton
                variant="full"
                className="flex-1"
                type="product"
                id={product.id}
                slug={product.slug}
                name={product.name}
                imageUrl={product.imageUrl}
                price={product.price}
                quantity={qty}
                maxQuantity={tracked ? max : undefined}
                disabled={outOfStock}
                onAdded={close}
              />
            </div>
            <Link
              href={`/product/${product.slug}`}
              className="text-fg mt-5 self-center text-sm underline-offset-4 hover:underline"
            >
              View full details
            </Link>
            <p className="text-muted mt-auto pt-6 text-xs">
              Checked before it ships. Delivery fee confirmed on WhatsApp before you pay.
            </p>
          </div>
        </div>
      </dialog>
    </>
  );
}
