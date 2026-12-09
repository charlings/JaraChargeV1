"use client";

import { Info, Minus, Plus, ShieldCheck, ShoppingBag, Trash } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { selectCount, selectSubtotal, useCart, useOrderNote, type CartLine } from "@/features/cart/store";
import { useCartCheck } from "@/features/cart/use-cart-check";
import { formatNaira } from "@/lib/money";
import { useHydrated } from "./cart-button";

export function CartNotices({ notices }: { notices: string[] }) {
  if (notices.length === 0) return null;
  return (
    <div role="status" className="rounded-card text-navy flex gap-3 bg-blue-50 p-4 text-sm">
      <Info className="text-blue mt-0.5 size-4 shrink-0" aria-hidden />
      <div>
        <p className="font-semibold">Your cart was updated</p>
        <ul className="mt-1 space-y-0.5">
          {notices.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function lineHref(l: CartLine) {
  return l.type === "product" ? `/product/${l.slug}` : `/bundles/${l.slug}`;
}

function QuantityStepper({ line }: { line: CartLine }) {
  const setQuantity = useCart((s) => s.setQuantity);
  return (
    <div className="rounded-control border-line flex h-10 items-center border">
      <button
        type="button"
        onClick={() => setQuantity(line.key, line.quantity - 1)}
        disabled={line.quantity <= 1}
        className="disabled:text-line grid h-full w-10 place-items-center"
        aria-label={`Decrease quantity of ${line.name}`}
      >
        <Minus className="size-4" aria-hidden />
      </button>
      <span className="w-8 text-center text-sm font-semibold" aria-live="polite">
        {line.quantity}
      </span>
      <button
        type="button"
        onClick={() => setQuantity(line.key, line.quantity + 1)}
        disabled={line.quantity >= line.maxQuantity}
        className="disabled:text-line grid h-full w-10 place-items-center"
        aria-label={`Increase quantity of ${line.name}`}
      >
        <Plus className="size-4" aria-hidden />
      </button>
    </div>
  );
}

export function CartView() {
  const hydrated = useHydrated();
  const { checking, notices } = useCartCheck(hydrated);
  const lines = useCart((s) => s.lines);
  const count = useCart(selectCount);
  const subtotal = useCart(selectSubtotal);
  const remove = useCart((s) => s.remove);
  const { note, setNote } = useOrderNote();

  if (!hydrated) {
    return <div className="bg-stage rounded-card h-64 animate-pulse" aria-busy="true" />;
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <CartNotices notices={notices} />
        <span className="bg-stage text-slate mt-6 grid size-20 place-items-center rounded-full">
          <ShoppingBag className="size-8" aria-hidden />
        </span>
        <h2 className="text-navy mt-6 text-lg font-bold">Your cart is empty</h2>
        <p className="text-slate mt-1 text-sm">Start with a laptop stand, a headset or backup power.</p>
        <Link
          href="/"
          className="rounded-control bg-navy hover:bg-blue mt-7 inline-flex h-12 items-center px-7 text-xs font-bold tracking-[0.06em] text-white uppercase"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <div className="space-y-4">
        <CartNotices notices={notices} />
        <ul className="divide-line border-line rounded-card divide-y border bg-white">
          {lines.map((l) => (
            <li key={l.key} className="flex gap-4 p-4 sm:gap-6 sm:p-5">
              <Link
                href={lineHref(l)}
                className="bg-stage relative size-24 shrink-0 rounded-[12px] sm:size-28"
              >
                {l.imageUrl && (
                  <Image
                    src={l.imageUrl}
                    alt=""
                    fill
                    sizes="112px"
                    quality={92}
                    className="object-contain p-2.5 mix-blend-multiply"
                  />
                )}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <Link href={lineHref(l)} className="leading-snug font-semibold hover:underline">
                    {l.name}
                  </Link>
                  {l.type === "bundle" && <p className="text-slate text-xs">Combo</p>}
                  <p className="text-slate mt-1 text-sm">{formatNaira(l.unitPrice)} each</p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="text-navy font-bold sm:order-last">{formatNaira(l.unitPrice * l.quantity)}</p>
                  <div className="flex items-center gap-2">
                    <QuantityStepper line={l} />
                    <button
                      type="button"
                      onClick={() => remove(l.key)}
                      className="text-slate hover:bg-stage hover:text-ink grid size-10 place-items-center rounded-full"
                      aria-label={`Remove ${l.name}`}
                    >
                      <Trash className="size-4" aria-hidden />
                    </button>
                  </div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <aside className="border-line rounded-card space-y-5 border bg-white p-5 sm:p-6 lg:sticky lg:top-28">
        <h2 className="text-navy text-sm font-extrabold tracking-[0.06em] uppercase">Order summary</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate">Items ({count})</dt>
            <dd className="font-semibold">{formatNaira(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate">Delivery</dt>
            <dd className="text-slate">Confirmed on WhatsApp</dd>
          </div>
          <div className="border-line flex justify-between border-t pt-3 text-base">
            <dt className="font-bold">Subtotal</dt>
            <dd className="text-navy font-extrabold">{formatNaira(subtotal)}</dd>
          </div>
        </dl>

        <label className="block">
          <span className="text-sm font-semibold">Note for us (optional)</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            maxLength={500}
            rows={3}
            placeholder="Gate code, best time to call, colour preference…"
            className="border-line focus:border-blue focus:ring-blue/20 rounded-control mt-2 block w-full resize-none border px-3 py-2.5 text-sm outline-none focus:ring-4"
          />
        </label>

        <Link
          href="/checkout"
          aria-disabled={checking}
          className="rounded-control bg-navy hover:bg-blue flex h-12 items-center justify-center text-sm font-bold tracking-[0.06em] text-white uppercase transition-colors aria-disabled:pointer-events-none aria-disabled:opacity-60"
        >
          {checking ? "Checking prices…" : "Checkout"}
        </Link>
        <p className="text-slate flex gap-2 text-xs leading-relaxed">
          <ShieldCheck className="text-ok size-4 shrink-0" aria-hidden />
          No card needed. We confirm stock and delivery on WhatsApp, then you pay by bank transfer.
        </p>
      </aside>
    </div>
  );
}
