"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { MAX_LINE_QUANTITY } from "@/features/cart/store";
import type { ProductSummary } from "@/features/catalog/types";
import { formatNaira } from "@/lib/money";
import { AddToCartButton } from "./add-to-cart-button";

/**
 * Quantity + Add to cart, plus a buy bar pinned to the bottom of the screen once the main
 * button has scrolled above the top of the screen (useful on phones, where the page is long).
 */
export function ProductPurchase({ product }: { product: ProductSummary }) {
  const tracked = product.stockQty !== null && product.availability !== "on_order";
  const max = Math.max(
    1,
    Math.min(tracked ? (product.stockQty ?? MAX_LINE_QUANTITY) : MAX_LINE_QUANTITY, MAX_LINE_QUANTITY),
  );
  const outOfStock = product.availability === "out_of_stock";
  const [qty, setQty] = useState(1);
  const anchor = useRef<HTMLDivElement>(null);
  const [showBar, setShowBar] = useState(false);

  useEffect(() => {
    const el = anchor.current;
    if (!el) return;
    let frame = 0;
    const update = () => {
      frame = 0;
      const visible = el.getBoundingClientRect().bottom < 0;
      setShowBar(visible);
      // Lets the back-to-top button sit above the bar.
      document.documentElement.style.setProperty("--buy-bar-height", visible ? "72px" : "0px");
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      document.documentElement.style.removeProperty("--buy-bar-height");
    };
  }, []);

  const cartProps = {
    type: "product" as const,
    id: product.id,
    slug: product.slug,
    name: product.name,
    imageUrl: product.imageUrl,
    price: product.price,
    maxQuantity: tracked ? max : undefined,
    disabled: outOfStock,
  };

  return (
    <>
      <div ref={anchor} className="flex gap-3">
        <div
          className="rounded-control border-line flex h-12 items-center border"
          role="group"
          aria-label="Quantity"
        >
          <button
            type="button"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1 || outOfStock}
            className="text-ink disabled:text-line grid h-full w-11 place-items-center"
            aria-label="Decrease quantity"
          >
            <Minus className="size-4" aria-hidden />
          </button>
          <output className="w-8 text-center font-semibold" aria-live="polite">
            {qty}
          </output>
          <button
            type="button"
            onClick={() => setQty((q) => Math.min(max, q + 1))}
            disabled={qty >= max || outOfStock}
            className="text-ink disabled:text-line grid h-full w-11 place-items-center"
            aria-label="Increase quantity"
          >
            <Plus className="size-4" aria-hidden />
          </button>
        </div>
        <AddToCartButton
          {...cartProps}
          quantity={qty}
          variant="full"
          className="bg-blue flex-1 hover:bg-blue-600"
        />
      </div>
      {tracked && !outOfStock && <p className="text-slate mt-2 text-xs">{max} available</p>}

      <div
        className={`border-line fixed inset-x-0 bottom-0 z-30 border-t bg-white/95 backdrop-blur transition-transform duration-300 ${
          showBar ? "translate-y-0" : "translate-y-full"
        }`}
        aria-hidden={!showBar}
        inert={!showBar}
      >
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-6">
          <span className="bg-stage relative hidden size-12 shrink-0 rounded-[10px] sm:block">
            {product.imageUrl && (
              <Image
                src={product.imageUrl}
                alt=""
                fill
                sizes="48px"
                className="object-contain p-1.5 mix-blend-multiply"
              />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-ink truncate text-sm font-semibold">{product.name}</p>
            <p className="text-navy text-sm font-bold">
              {formatNaira(product.price * qty)}
              {qty > 1 && <span className="text-slate ml-1 font-normal">for {qty}</span>}
            </p>
          </div>
          <AddToCartButton
            {...cartProps}
            quantity={qty}
            variant="full"
            className="hover:bg-navy w-auto shrink-0 bg-blue-600 px-6 sm:px-10"
          />
        </div>
      </div>
    </>
  );
}
