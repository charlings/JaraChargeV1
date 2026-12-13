"use client";

import { Check, LoaderCircle, XCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import { ORDER_FLOW, customerStatus, type OrderStatus } from "@/features/orders/status";
import { trackOrder, type TrackState, type TrackedOrder } from "@/features/orders/track";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";

const inputClass =
  "border-hairline text-fg placeholder:text-muted/70 focus:border-blue focus:ring-blue/20 rounded-lg block h-12 w-full border bg-white px-4 text-[15px] outline-none transition focus:ring-4";

const dateTime = new Intl.DateTimeFormat("en-NG", {
  day: "numeric",
  month: "short",
  hour: "numeric",
  minute: "2-digit",
  timeZone: "Africa/Lagos",
});

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="bg-accent hover:bg-accent-hover text-accent-fg flex h-12 items-center justify-center gap-2 rounded-lg px-7 text-[15px] font-medium transition-colors disabled:opacity-70"
    >
      {pending && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
      {pending ? "Checking…" : "Track order"}
    </button>
  );
}

export function TrackForm() {
  const params = useSearchParams();
  const [state, action] = useActionState<TrackState, FormData>(trackOrder, { status: "idle" });
  // Controlled so the fields keep their values after each lookup.
  const [reference, setReference] = useState(params.get("ref") ?? "");
  const [phone, setPhone] = useState("");

  return (
    <div className="space-y-8">
      <form action={action} className="border-hairline rounded-2xl border bg-white p-5 sm:p-7">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="reference" className="text-sm font-semibold">
              Order number
            </label>
            <input
              id="reference"
              name="reference"
              required
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="JC-2026-0012"
              autoCapitalize="characters"
              className={cn(inputClass, "num mt-2 uppercase placeholder:font-sans placeholder:normal-case")}
            />
          </div>
          <div>
            <label htmlFor="phone" className="text-sm font-semibold">
              WhatsApp number
            </label>
            <input
              id="phone"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0803 123 4567"
              className={cn(inputClass, "mt-2")}
            />
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <SubmitButton />
          <p className="text-muted text-xs">
            Use the number you ordered with. Your order number is in WhatsApp.
          </p>
        </div>
        {state.status === "error" && (
          <p role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {state.message}
          </p>
        )}
      </form>

      {state.status === "found" && <TrackResult order={state.order} />}
    </div>
  );
}

function TrackResult({ order }: { order: TrackedOrder }) {
  const cancelled = order.status === "cancelled";
  const reachedAt = (s: OrderStatus) => order.timeline.find((t) => t.status === s)?.at;
  const currentIndex = ORDER_FLOW.indexOf(order.status as (typeof ORDER_FLOW)[number]);

  return (
    <section aria-live="polite" className="border-hairline rounded-2xl border bg-white p-5 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-muted text-sm">
            Order <span className="num">{order.reference}</span>
          </p>
          <h2 className="text-fg mt-1 text-2xl font-semibold tracking-[-0.03em] sm:text-[1.75rem]">
            {customerStatus[order.status].label}
          </h2>
          <p className="text-muted mt-1 text-sm">{customerStatus[order.status].text}</p>
        </div>
      </div>

      {cancelled ? (
        <p className="mt-6 flex items-center gap-2 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          <XCircle className="size-4" aria-hidden /> Cancelled{" "}
          {reachedAt("cancelled") && dateTime.format(new Date(reachedAt("cancelled")!))}
        </p>
      ) : (
        <ol className="mt-7 space-y-0">
          {ORDER_FLOW.map((s, i) => {
            const done = i <= currentIndex;
            const at = reachedAt(s);
            return (
              <li key={s} className="relative flex gap-4 pb-6 last:pb-0">
                {i < ORDER_FLOW.length - 1 && (
                  <span
                    className={cn(
                      "absolute top-7 left-[13px] h-[calc(100%-28px)] w-0.5",
                      i < currentIndex ? "bg-ok" : "bg-line",
                    )}
                    aria-hidden
                  />
                )}
                <span
                  className={cn(
                    "relative grid size-7 shrink-0 place-items-center rounded-full border-2",
                    done ? "border-ok bg-ok text-white" : "border-hairline bg-white",
                    i === currentIndex && "ring-ok/20 ring-4",
                  )}
                >
                  {done && <Check className="size-3.5" strokeWidth={3} aria-hidden />}
                </span>
                <div className="pt-0.5">
                  <p className={cn("text-sm font-semibold", !done && "text-muted font-medium")}>
                    {customerStatus[s].label}
                    <span className="sr-only">{done ? " (done)" : " (not yet)"}</span>
                  </p>
                  {at && <p className="text-muted text-xs">{dateTime.format(new Date(at))}</p>}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      <div className="border-hairline mt-8 border-t pt-6">
        <ul className="space-y-1.5 text-sm">
          {order.items.map((item) => (
            <li key={item.name} className="flex justify-between">
              <span>{item.name}</span>
              <span className="text-muted">× {item.quantity}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1.5 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Items</dt>
            <dd className="num font-medium">{formatNaira(order.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Delivery</dt>
            <dd className={order.deliveryFee === null ? "text-muted" : "num font-medium"}>
              {order.deliveryFee === null ? "Not confirmed yet" : formatNaira(order.deliveryFee)}
            </dd>
          </div>
          {order.total !== null && (
            <div className="flex justify-between pt-1 text-base">
              <dt className="font-medium">Total</dt>
              <dd className="num text-fg font-medium">{formatNaira(order.total)}</dd>
            </div>
          )}
        </dl>
      </div>
    </section>
  );
}
