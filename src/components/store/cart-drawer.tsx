"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Minus, Plus, ShoppingBag, StickyNote, Trash, X } from "lucide-react";
import { selectCount, selectSubtotal, useCart, useCartUI, useOrderNote } from "@/features/cart/store";
import type { ProductSummary } from "@/features/catalog/types";
import { formatNaira } from "@/lib/money";
import { useHydrated } from "./cart-button";

/**
 * Slide-in cart. Opens from the header cart button and after every "Add to cart".
 * Uses a native <dialog> for focus handling and Esc-to-close.
 */
export function CartDrawer({ suggestions }: { suggestions: ProductSummary[] }) {
  const hydrated = useHydrated();
  const open = useCartUI((s) => s.drawerOpen);
  const close = useCartUI((s) => s.closeDrawer);
  const lines = useCart((s) => s.lines);
  const count = useCart(selectCount);
  const subtotal = useCart(selectSubtotal);
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const add = useCart((s) => s.add);
  const { note, setNote } = useOrderNote();
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const inCart = new Set(lines.map((l) => l.id));
  const ideas = suggestions.filter((p) => !inCart.has(p.id) && p.availability !== "out_of_stock").slice(0, 3);
  const items = hydrated ? lines : [];

  return (
    <dialog
      ref={ref}
      onClose={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      aria-labelledby="cart-title"
      className="text-ink fixed inset-y-0 right-0 left-auto m-0 h-dvh max-h-none w-full max-w-[420px] bg-white p-0 open:animate-[drawer-in_280ms_ease-out]"
    >
      <div className="flex h-full flex-col">
        <header className="border-line flex items-center justify-between border-b px-5 py-4">
          <h2 id="cart-title" className="text-navy text-base font-extrabold tracking-[0.04em] uppercase">
            Your cart {hydrated && count > 0 && <span className="text-slate">({count})</span>}
          </h2>
          <button
            type="button"
            onClick={close}
            className="hover:bg-stage grid size-9 place-items-center rounded-full"
            aria-label="Close cart"
          >
            <X className="size-5" aria-hidden />
          </button>
        </header>

        <div className="text-navy bg-blue-50 px-5 py-3 text-xs">
          Delivery fee is confirmed for your address on WhatsApp before you pay.
        </div>

        <div className="flex-1 overflow-y-auto">
          {items.length === 0 ? (
            <div className="flex flex-col items-center px-8 py-16 text-center">
              <span className="bg-stage text-slate grid size-16 place-items-center rounded-full">
                <ShoppingBag className="size-7" aria-hidden />
              </span>
              <p className="text-navy mt-5 font-semibold">Your cart is empty</p>
              <p className="text-slate mt-1 text-sm">Start with a laptop stand, a headset or backup power.</p>
              <Link
                href="/shop"
                onClick={close}
                className="rounded-control bg-navy hover:bg-blue mt-6 inline-flex h-11 items-center px-6 text-xs font-bold tracking-[0.06em] text-white uppercase"
              >
                Browse products
              </Link>
            </div>
          ) : (
            <ul className="divide-line divide-y px-5">
              {items.map((l) => (
                <li key={l.key} className="flex gap-4 py-4">
                  <Link
                    href={l.type === "product" ? `/product/${l.slug}` : `/bundles/${l.slug}`}
                    onClick={close}
                    className="bg-stage relative size-20 shrink-0 rounded-[12px]"
                  >
                    {l.imageUrl && (
                      <Image
                        src={l.imageUrl}
                        alt=""
                        fill
                        sizes="80px"
                        quality={92}
                        className="object-contain p-2 mix-blend-multiply"
                      />
                    )}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-snug font-semibold">{l.name}</p>
                    {l.type === "bundle" && <p className="text-slate text-xs">Combo</p>}
                    <p className="text-navy mt-1 text-sm font-bold">
                      {formatNaira(l.unitPrice * l.quantity)}
                    </p>
                    <div className="mt-2 flex items-center gap-3">
                      <div className="rounded-control border-line flex h-8 items-center border">
                        <button
                          type="button"
                          onClick={() => setQuantity(l.key, l.quantity - 1)}
                          disabled={l.quantity <= 1}
                          className="disabled:text-line grid h-full w-8 place-items-center"
                          aria-label={`Decrease quantity of ${l.name}`}
                        >
                          <Minus className="size-3.5" aria-hidden />
                        </button>
                        <span className="w-6 text-center text-sm font-semibold" aria-live="polite">
                          {l.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQuantity(l.key, l.quantity + 1)}
                          disabled={l.quantity >= l.maxQuantity}
                          className="disabled:text-line grid h-full w-8 place-items-center"
                          aria-label={`Increase quantity of ${l.name}`}
                        >
                          <Plus className="size-3.5" aria-hidden />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => remove(l.key)}
                        className="text-slate hover:bg-stage hover:text-ink grid size-8 place-items-center rounded-full"
                        aria-label={`Remove ${l.name}`}
                      >
                        <Trash className="size-4" aria-hidden />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {ideas.length > 0 && (
            <section className="border-line border-t px-5 py-5" aria-labelledby="cart-ideas">
              <h3 id="cart-ideas" className="text-navy text-xs font-bold tracking-[0.06em] uppercase">
                You may also need
              </h3>
              <ul className="mt-3 space-y-3">
                {ideas.map((p) => (
                  <li key={p.id} className="flex items-center gap-3">
                    <span className="bg-stage relative size-14 shrink-0 rounded-[10px]">
                      {p.imageUrl && (
                        <Image
                          src={p.imageUrl}
                          alt=""
                          fill
                          sizes="56px"
                          quality={92}
                          className="object-contain p-1.5 mix-blend-multiply"
                        />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{p.name}</p>
                      <p className="text-navy text-sm font-bold">{formatNaira(p.price)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        add({
                          type: "product",
                          id: p.id,
                          slug: p.slug,
                          name: p.name,
                          imageUrl: p.imageUrl,
                          unitPrice: p.price,
                        })
                      }
                      className="text-blue text-xs font-bold tracking-[0.06em] uppercase underline-offset-4 hover:underline"
                    >
                      Add
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {items.length > 0 && (
          <footer className="border-line border-t px-5 pt-4 pb-5">
            <details className="group mb-3">
              <summary className="text-ink/80 flex cursor-pointer list-none items-center gap-2 text-sm font-medium marker:hidden">
                <StickyNote className="size-4" aria-hidden />
                {note ? "Edit order note" : "Add a note for us"}
              </summary>
              <label className="mt-2 block">
                <span className="sr-only">Order note</span>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                  maxLength={500}
                  placeholder="Delivery instructions, preferred colour, anything we should know"
                  className="rounded-control border-line focus:border-blue w-full border p-3 text-sm focus:outline-none"
                />
              </label>
            </details>
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-bold tracking-[0.04em] uppercase">Subtotal</span>
              <span className="text-navy text-lg font-bold">{formatNaira(subtotal)}</span>
            </div>
            <p className="text-slate mt-1 text-xs">
              Delivery is added after we confirm. You pay by bank transfer.
            </p>
            <Link
              href="/checkout"
              onClick={close}
              className="rounded-control bg-navy hover:bg-blue mt-4 flex h-12 items-center justify-center text-[13px] font-bold tracking-[0.06em] text-white uppercase"
            >
              Checkout
            </Link>
            <div className="mt-2 flex items-center justify-between">
              <button
                type="button"
                onClick={close}
                className="text-slate hover:text-ink py-2 text-xs font-semibold"
              >
                Continue shopping
              </button>
              <Link
                href="/cart"
                onClick={close}
                className="text-slate hover:text-ink py-2 text-xs font-semibold underline underline-offset-4"
              >
                View cart
              </Link>
            </div>
          </footer>
        )}
      </div>
    </dialog>
  );
}
