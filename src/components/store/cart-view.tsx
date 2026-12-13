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
    <div
      role="status"
      className="border-hairline bg-subtle text-fg flex gap-3 rounded-2xl border p-4 text-sm"
    >
      <Info className="text-fg/60 mt-0.5 size-4 shrink-0" aria-hidden />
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
    <div className="border-hairline flex h-10 items-center rounded-lg border">
      <button
        type="button"
        onClick={() => setQuantity(line.key, line.quantity - 1)}
        disabled={line.quantity <= 1}
        className="disabled:text-fg/25 grid h-full w-10 place-items-center"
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
        className="disabled:text-fg/25 grid h-full w-10 place-items-center"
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
    return <div className="bg-subtle h-64 animate-pulse rounded-2xl" aria-busy="true" />;
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        <CartNotices notices={notices} />
        <span className="bg-subtle text-muted mt-6 grid size-20 place-items-center rounded-full">
          <ShoppingBag className="size-8" aria-hidden />
        </span>
        <h2 className="text-fg mt-6 text-lg font-medium">Your cart is empty</h2>
        <p className="text-muted mt-1 text-sm">Start with a laptop stand, a headset or backup power.</p>
        <Link
          href="/"
          className="bg-accent hover:bg-accent-hover text-accent-fg mt-7 inline-flex h-12 items-center rounded-lg px-7 text-[15px] font-medium"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
      <div className="space-y-4">
        <CartNotices notices={notices} />
        <ul className="divide-hairline border-hairline divide-y rounded-2xl border bg-white">
          {lines.map((l) => (
            <li key={l.key} className="flex gap-4 p-4 sm:gap-6 sm:p-5">
              <Link href={lineHref(l)} className="bg-subtle relative size-24 shrink-0 rounded-xl sm:size-28">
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
                  {l.type === "bundle" && <p className="text-muted text-xs">Combo</p>}
                  <p className="text-muted mt-1 text-sm">
                    <span className="num">{formatNaira(l.unitPrice)}</span> each
                  </p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <p className="num text-fg font-medium sm:order-last">
                    {formatNaira(l.unitPrice * l.quantity)}
                  </p>
                  <div className="flex items-center gap-2">
                    <QuantityStepper line={l} />
                    <button
                      type="button"
                      onClick={() => remove(l.key)}
                      className="text-muted hover:bg-sunken hover:text-fg grid size-10 place-items-center rounded-full"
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

      <aside className="border-hairline space-y-5 rounded-2xl border bg-white p-5 sm:p-6 lg:sticky lg:top-28">
        <h2 className="text-fg text-[15px] font-semibold tracking-[-0.01em]">Order summary</h2>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Items ({count})</dt>
            <dd className="num font-medium">{formatNaira(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Delivery</dt>
            <dd className="text-muted">Confirmed on WhatsApp</dd>
          </div>
          <div className="border-hairline flex justify-between border-t pt-3 text-base">
            <dt className="font-medium">Subtotal</dt>
            <dd className="num text-fg font-medium">{formatNaira(subtotal)}</dd>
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
            className="border-hairline focus:border-blue focus:ring-blue/20 mt-2 block w-full resize-none rounded-lg border px-3 py-2.5 text-sm outline-none focus:ring-4"
          />
        </label>

        <Link
          href="/checkout"
          aria-disabled={checking}
          className="bg-accent hover:bg-accent-hover text-accent-fg flex h-12 items-center justify-center rounded-lg text-[15px] font-medium transition-colors aria-disabled:pointer-events-none aria-disabled:opacity-60"
        >
          {checking ? "Checking prices…" : "Checkout"}
        </Link>
        <p className="text-muted flex gap-2 text-xs leading-relaxed">
          <ShieldCheck className="text-ok size-4 shrink-0" aria-hidden />
          No card needed. We confirm stock and delivery on WhatsApp, then you pay by bank transfer.
        </p>
      </aside>
    </div>
  );
}
