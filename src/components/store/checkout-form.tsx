"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle, ShieldAlert, ShoppingBag } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { useForm, type FieldError } from "react-hook-form";
import { placeOrder } from "@/features/checkout/actions";
import { checkoutSchema, type CheckoutValues } from "@/features/checkout/schema";
import { selectCount, selectSubtotal, useCart, useOrderNote } from "@/features/cart/store";
import { useCartCheck } from "@/features/cart/use-cart-check";
import { trackShop } from "@/lib/analytics";
import { formatNaira } from "@/lib/money";
import { NIGERIAN_STATES } from "@/lib/nigeria";
import { cn } from "@/lib/utils";
import { BrandIcon } from "./brand-icon";
import { useHydrated } from "./cart-button";
import { CartNotices } from "./cart-view";

const SAVED_DETAILS_KEY = "jaracharge-checkout-details";
type SavedDetails = Pick<CheckoutValues, "name" | "phone" | "email" | "address" | "city" | "state">;

function loadSavedDetails(): Partial<SavedDetails> {
  try {
    return JSON.parse(localStorage.getItem(SAVED_DETAILS_KEY) ?? "{}") as Partial<SavedDetails>;
  } catch {
    return {};
  }
}

function saveDetails(values: SavedDetails) {
  try {
    localStorage.setItem(SAVED_DETAILS_KEY, JSON.stringify(values));
  } catch {
    // Private mode or storage full: not important.
  }
}

const inputClass =
  "border-line text-ink placeholder:text-slate/70 focus:border-blue focus:ring-blue/20 rounded-control block h-12 w-full border bg-white px-4 text-[15px] outline-none transition focus:ring-4 aria-invalid:border-red-500";

function Field({
  id,
  label,
  optional,
  error,
  hint,
  children,
  className,
}: {
  id: string;
  label: string;
  optional?: boolean;
  error?: FieldError;
  hint?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="text-sm font-semibold">
        {label} {optional && <span className="text-slate font-normal">(optional)</span>}
      </label>
      <div className="mt-2">{children}</div>
      {error?.message ? (
        <p id={`${id}-error`} className="mt-1.5 text-sm text-red-600">
          {error.message}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="text-slate mt-1.5 text-xs">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

export function CheckoutForm() {
  const hydrated = useHydrated();
  const { checking, notices } = useCartCheck(hydrated);
  const lines = useCart((s) => s.lines);
  const count = useCart(selectCount);
  const subtotal = useCart(selectSubtotal);
  const removeLine = useCart((s) => s.remove);
  const clearCart = useCart((s) => s.clear);
  const setNote = useOrderNote((s) => s.setNote);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [formError, setFormError] = useState("");
  const [company, setCompany] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      address: "",
      city: "",
      state: "" as CheckoutValues["state"],
      notes: "",
      consent: false,
    },
  });

  // Once per visit to checkout with something in the cart.
  useEffect(() => {
    if (!hydrated) return;
    const lines = useCart.getState().lines;
    if (!lines.length) return;
    trackShop({
      name: "Checkout started",
      props: {
        items: lines.reduce((n, l) => n + l.quantity, 0),
        value: lines.reduce((n, l) => n + l.unitPrice * l.quantity, 0),
      },
    });
  }, [hydrated]);

  // Fill in details from the last order on this device, and the note typed in the cart.
  useEffect(() => {
    if (!hydrated) return;
    const saved = loadSavedDetails();
    reset((v) => ({ ...v, ...saved, notes: useOrderNote.getState().note }), { keepDefaultValues: true });
  }, [hydrated, reset]);

  const onSubmit = handleSubmit((values) => {
    setFormError("");
    startTransition(async () => {
      const items = useCart.getState().lines.map((l) => ({ type: l.type, id: l.id, quantity: l.quantity }));
      const result = await placeOrder(values, items, company);
      if (result.ok) {
        trackShop({
          name: "Order placed",
          props: {
            items: items.reduce((n, i) => n + i.quantity, 0),
            value: useCart.getState().lines.reduce((n, l) => n + l.unitPrice * l.quantity, 0),
          },
        });
        saveDetails({
          name: values.name,
          phone: values.phone,
          email: values.email,
          address: values.address,
          city: values.city,
          state: values.state,
        });
        clearCart();
        setNote("");
        router.replace(result.path);
        return;
      }
      if (result.field) {
        setError(result.field, { message: result.message }, { shouldFocus: true });
        return;
      }
      if (result.code === "ITEM_UNAVAILABLE" && result.itemId) {
        const line = useCart.getState().lines.find((l) => l.id === result.itemId);
        if (line) removeLine(line.key);
      }
      setFormError(result.message);
    });
  });

  if (!hydrated) {
    return <div className="bg-stage rounded-card h-96 animate-pulse" aria-busy="true" />;
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center py-20 text-center">
        {formError && (
          <p role="alert" className="rounded-control mb-8 max-w-md bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </p>
        )}
        <span className="bg-stage text-slate grid size-20 place-items-center rounded-full">
          <ShoppingBag className="size-8" aria-hidden />
        </span>
        <h2 className="text-navy mt-6 text-lg font-bold">Your cart is empty</h2>
        <p className="text-slate mt-1 text-sm">Add something before you check out.</p>
        <Link
          href="/"
          className="rounded-control bg-navy hover:bg-blue mt-7 inline-flex h-12 items-center px-7 text-xs font-bold tracking-[0.06em] text-white uppercase"
        >
          Browse products
        </Link>
      </div>
    );
  }

  const aria = (name: keyof CheckoutValues) => ({
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": errors[name] ? `${name}-error` : undefined,
  });

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start"
    >
      <div className="space-y-8">
        <CartNotices notices={notices} />

        <section className="border-line rounded-card border bg-white p-5 sm:p-7">
          <h2 className="text-navy text-sm font-extrabold tracking-[0.06em] uppercase">Your details</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field id="name" label="Full name" error={errors.name} className="sm:col-span-2">
              <input
                id="name"
                autoComplete="name"
                className={inputClass}
                {...register("name")}
                {...aria("name")}
              />
            </Field>
            <Field
              id="phone"
              label="WhatsApp number"
              error={errors.phone}
              hint="We'll confirm your order here."
            >
              <input
                id="phone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                placeholder="0803 123 4567"
                className={inputClass}
                {...register("phone")}
                {...aria("phone")}
              />
            </Field>
            <Field id="email" label="Email" optional error={errors.email}>
              <input
                id="email"
                type="email"
                autoComplete="email"
                className={inputClass}
                {...register("email")}
                {...aria("email")}
              />
            </Field>
          </div>
        </section>

        <section className="border-line rounded-card border bg-white p-5 sm:p-7">
          <h2 className="text-navy text-sm font-extrabold tracking-[0.06em] uppercase">Delivery address</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <Field id="address" label="Street address" error={errors.address} className="sm:col-span-2">
              <input
                id="address"
                autoComplete="street-address"
                placeholder="House number, street, area, nearest landmark"
                className={inputClass}
                {...register("address")}
                {...aria("address")}
              />
            </Field>
            <Field id="city" label="City or town" error={errors.city}>
              <input
                id="city"
                autoComplete="address-level2"
                className={inputClass}
                {...register("city")}
                {...aria("city")}
              />
            </Field>
            <Field id="state" label="State" error={errors.state}>
              <select
                id="state"
                autoComplete="address-level1"
                className={cn(
                  inputClass,
                  "appearance-none bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-10",
                )}
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23687789' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
                }}
                {...register("state")}
                {...aria("state")}
              >
                <option value="" disabled>
                  Choose a state
                </option>
                {NIGERIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="notes" label="Note for us" optional error={errors.notes} className="sm:col-span-2">
              <textarea
                id="notes"
                rows={3}
                maxLength={500}
                placeholder="Gate code, best time to call, colour preference…"
                className={cn(inputClass, "h-auto resize-none py-3")}
                {...register("notes")}
                {...aria("notes")}
              />
            </Field>
          </div>
        </section>

        {/* Honeypot: hidden from people, filled by bots. */}
        <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
          <label htmlFor="company">Company</label>
          <input
            id="company"
            name="company"
            tabIndex={-1}
            autoComplete="off"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
          />
        </div>

        <p className="rounded-card flex gap-3 bg-amber-50 p-4 text-sm text-amber-950">
          <ShieldAlert className="mt-0.5 size-4 shrink-0 text-amber-600" aria-hidden />
          <span>
            Delivery fee and the final total are confirmed on WhatsApp. Only pay to account details sent from
            the official JaraCharge number, and the account name will always say JaraCharge.
          </span>
        </p>
      </div>

      <aside className="border-line rounded-card space-y-5 border bg-white p-5 sm:p-6 lg:sticky lg:top-28">
        <h2 className="text-navy text-sm font-extrabold tracking-[0.06em] uppercase">Your order ({count})</h2>
        <ul className="divide-line divide-y">
          {lines.map((l) => (
            <li key={l.key} className="flex items-center gap-3 py-3 first:pt-0">
              <span className="bg-stage relative size-14 shrink-0 rounded-[10px]">
                {l.imageUrl && (
                  <Image
                    src={l.imageUrl}
                    alt=""
                    fill
                    sizes="56px"
                    quality={92}
                    className="object-contain p-1.5 mix-blend-multiply"
                  />
                )}
                <span className="bg-navy absolute -top-1.5 -right-1.5 grid size-5 place-items-center rounded-full text-[11px] font-bold text-white">
                  {l.quantity}
                </span>
              </span>
              <span className="min-w-0 flex-1 text-sm leading-snug">
                {l.name}
                {l.type === "bundle" && <span className="text-slate block text-xs">Combo</span>}
              </span>
              <span className="text-sm font-semibold">{formatNaira(l.unitPrice * l.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="border-line space-y-2 border-t pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate">Items</dt>
            <dd className="font-semibold">{formatNaira(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate">Delivery</dt>
            <dd className="text-slate">Confirmed on WhatsApp</dd>
          </div>
          <div className="flex justify-between pt-2 text-base">
            <dt className="font-bold">Subtotal</dt>
            <dd className="text-navy font-extrabold">{formatNaira(subtotal)}</dd>
          </div>
        </dl>

        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="accent-navy mt-0.5 size-4 shrink-0"
            {...register("consent")}
            aria-invalid={errors.consent ? true : undefined}
            aria-describedby={errors.consent ? "consent-error" : undefined}
          />
          <span>
            I agree to the{" "}
            <Link href="/policies/delivery" className="underline underline-offset-2" target="_blank">
              delivery
            </Link>{" "}
            and{" "}
            <Link href="/policies/returns" className="underline underline-offset-2" target="_blank">
              returns
            </Link>{" "}
            policy.
          </span>
        </label>
        {errors.consent?.message && (
          <p id="consent-error" className="-mt-3 text-sm text-red-600">
            {errors.consent.message}
          </p>
        )}

        {formError && (
          <p role="alert" className="rounded-control bg-red-50 px-4 py-3 text-sm text-red-700">
            {formError}
          </p>
        )}

        <button
          type="submit"
          disabled={pending || checking}
          className="rounded-control flex h-13 w-full items-center justify-center gap-2.5 bg-[#1fa855] text-sm font-bold tracking-[0.04em] text-white uppercase transition-colors hover:bg-[#178a45] disabled:opacity-70"
        >
          {pending ? (
            <LoaderCircle className="size-5 animate-spin" aria-hidden />
          ) : (
            <BrandIcon brand="whatsapp" className="size-5" />
          )}
          {pending ? "Saving your order…" : "Place order via WhatsApp"}
        </button>
        <p className="text-slate text-center text-xs leading-relaxed">
          We save your order, then open WhatsApp with it typed out. Tap Send and we&apos;ll reply with the
          total and bank details.
        </p>
      </aside>
    </form>
  );
}
