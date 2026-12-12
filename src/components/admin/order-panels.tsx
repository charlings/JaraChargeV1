"use client";

import { Check, Lock, MessageCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { toast } from "sonner";
import {
  changeOrderStatus,
  saveCustomerNotes,
  saveDeliveryFee,
  saveInspection,
  saveOrderCosts,
  saveOrderNotes,
} from "@/features/admin/actions/orders";
import { marginPercent, parseNaira } from "@/features/admin/slug";

const naira = (n: number) => n.toLocaleString("en-NG");
import { INSPECTION_CHECKS, type OrderStatus } from "@/features/orders/status";
import { formatNaira } from "@/lib/money";
import { cn } from "@/lib/utils";
import { Badge, Button, Card, Field, Input, NairaInput, Select, Textarea } from "./ui";

type Result = { ok: boolean; message?: string };

function useRun() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");
  const run = (fn: () => Promise<Result>, after?: () => void) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) {
        setError(r.message ?? "Something went wrong.");
        toast.error(r.message ?? "Something went wrong.");
        // Someone may have changed the order meanwhile: show the latest state.
        router.refresh();
        return;
      }
      setError("");
      if (r.message) toast.success(r.message);
      after?.();
      router.refresh();
    });
  return { pending, error, run };
}

function WhatsAppLink({
  href,
  children,
  onClick,
  primary,
}: {
  href: string;
  children: React.ReactNode;
  onClick?: () => void;
  primary?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      className={cn(
        "rounded-control inline-flex h-11 items-center justify-center gap-2 px-4 text-sm font-semibold transition-colors",
        primary
          ? "bg-[#1fa855] text-white hover:bg-[#178a45]"
          : "border-line text-ink hover:bg-offwhite bg-surface border",
      )}
    >
      <MessageCircle className="size-4" aria-hidden />
      {children}
    </a>
  );
}

// ─── Next step ───────────────────────────────────────────────────────────────

export type NextStepProps = {
  orderId: string;
  status: OrderStatus;
  cancelReason: string | null;
  paymentLink: string | null;
  paymentBlocker: string | null;
  messages: { paid: string; shipped: string; delivered: string };
  inspectionDone: number;
};

export function NextStep(p: NextStepProps) {
  const { pending, error, run } = useRun();
  const [payRef, setPayRef] = useState("");
  const move = (to: OrderStatus, extra?: { paymentReference?: string; note?: string }) =>
    run(() => changeOrderStatus(p.orderId, to, extra));

  const reason = (text: string) => <p className="text-slate text-sm">{text}</p>;

  let body: React.ReactNode;
  switch (p.status) {
    case "pending_confirmation":
      body = (
        <>
          {reason(
            "Check stock and price with your supplier, add the delivery fee, then send the customer the total and bank details.",
          )}
          {p.paymentLink ? (
            <WhatsAppLink primary href={p.paymentLink} onClick={() => move("awaiting_payment")}>
              Send payment details on WhatsApp
            </WhatsAppLink>
          ) : (
            <>
              <Button disabled>Send payment details on WhatsApp</Button>
              <p className="text-sm font-medium text-amber-700 dark:text-amber-300">{p.paymentBlocker}</p>
            </>
          )}
          {p.paymentLink && (
            <p className="text-slate text-xs">
              Opens WhatsApp with the message ready, and marks the order as awaiting payment.
            </p>
          )}
        </>
      );
      break;
    case "awaiting_payment":
      body = (
        <>
          {reason("Mark it paid only when the money shows in the bank account. A screenshot isn't enough.")}
          <div className="flex flex-wrap items-end gap-2">
            <Field
              id="payref"
              label="Transfer reference"
              hint="From your bank app or alert."
              className="min-w-56 flex-1"
            >
              <Input
                id="payref"
                value={payRef}
                onChange={(e) => setPayRef(e.target.value)}
                placeholder="e.g. 000013251210…"
              />
            </Field>
            <Button
              pending={pending}
              disabled={!payRef.trim()}
              onClick={() => move("paid", { paymentReference: payRef })}
              className="mb-[22px]"
            >
              Mark paid
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {p.paymentLink && <WhatsAppLink href={p.paymentLink}>Send payment details again</WhatsAppLink>}
            <Button variant="ghost" disabled={pending} onClick={() => move("pending_confirmation")}>
              Back to pending
            </Button>
          </div>
        </>
      );
      break;
    case "paid":
      body = (
        <>
          {reason("Buy from the supplier, then start processing. Tell the customer their payment arrived.")}
          <div className="flex flex-wrap gap-2">
            <Button pending={pending} onClick={() => move("processing")}>
              Start processing
            </Button>
            <WhatsAppLink href={p.messages.paid}>Tell customer: payment received</WhatsAppLink>
          </div>
        </>
      );
      break;
    case "processing": {
      const done = p.inspectionDone === INSPECTION_CHECKS.length;
      body = (
        <>
          {reason("Inspect every item. When all 9 checks are ticked, mark it ready for dispatch.")}
          <Button pending={pending} disabled={!done} onClick={() => move("ready_for_dispatch")}>
            Ready for dispatch
          </Button>
          {!done && (
            <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
              Tick all 9 inspection checks first ({p.inspectionDone} of {INSPECTION_CHECKS.length} done).
            </p>
          )}
        </>
      );
      break;
    }
    case "ready_for_dispatch":
      body = (
        <>
          {reason("Hand it to the rider or courier, then mark it shipped.")}
          <div className="flex flex-wrap gap-2">
            <Button pending={pending} onClick={() => move("shipped")}>
              Mark shipped
            </Button>
            <Button variant="ghost" disabled={pending} onClick={() => move("processing")}>
              Back to processing
            </Button>
          </div>
        </>
      );
      break;
    case "shipped":
      body = (
        <>
          {reason("Tell the customer it's on the way. Mark it delivered once they have it.")}
          <div className="flex flex-wrap gap-2">
            <Button pending={pending} onClick={() => move("delivered")}>
              Mark delivered
            </Button>
            <WhatsAppLink href={p.messages.shipped}>Tell customer: on the way</WhatsAppLink>
          </div>
        </>
      );
      break;
    case "delivered":
      body = (
        <>
          {reason("Order complete. Only notes can change now.")}
          <WhatsAppLink href={p.messages.delivered}>Send a thank-you message</WhatsAppLink>
        </>
      );
      break;
    case "cancelled":
      body = reason(`Cancelled${p.cancelReason ? `: ${p.cancelReason}` : "."} Only notes can change now.`);
      break;
  }

  const canCancel = !["shipped", "delivered", "cancelled"].includes(p.status);
  return (
    <Card title="Next step" actions={canCancel ? <CancelOrder orderId={p.orderId} /> : undefined}>
      <div className="space-y-4">
        {body}
        {error && (
          <p
            role="alert"
            className="rounded-control bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-300"
          >
            {error}
          </p>
        )}
      </div>
    </Card>
  );
}

function CancelOrder({ orderId }: { orderId: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [note, setNote] = useState("");
  const { pending, error, run } = useRun();
  return (
    <>
      <Button variant="danger-ghost" size="sm" onClick={() => ref.current?.showModal()}>
        Cancel order
      </Button>
      <dialog
        ref={ref}
        aria-labelledby="cancel-title"
        className="rounded-card bg-surface m-auto w-[min(92vw,440px)] p-0 shadow-2xl"
      >
        <div className="space-y-4 p-6">
          <h2 id="cancel-title" className="text-lg font-bold">
            Cancel this order?
          </h2>
          <p className="text-slate text-sm">
            The customer can still see it on Track order as cancelled. This can&apos;t be undone.
          </p>
          <Field
            id="cancel-reason"
            label="Why?"
            hint="e.g. Customer changed their mind; supplier out of stock."
          >
            <Textarea id="cancel-reason" rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
          {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => ref.current?.close()}>
              Keep order
            </Button>
            <Button
              variant="danger"
              pending={pending}
              disabled={!note.trim()}
              onClick={() =>
                run(
                  () => changeOrderStatus(orderId, "cancelled", { note }),
                  () => ref.current?.close(),
                )
              }
            >
              Cancel order
            </Button>
          </div>
        </div>
      </dialog>
    </>
  );
}

// ─── Delivery fee ────────────────────────────────────────────────────────────

export function DeliveryFee({
  orderId,
  value,
  editable,
}: {
  orderId: string;
  value: number | null;
  editable: boolean;
}) {
  const [fee, setFee] = useState(value === null ? "" : naira(value));
  const { pending, run } = useRun();
  if (!editable)
    return <span className="font-semibold tabular-nums">{value === null ? "—" : formatNaira(value)}</span>;
  const changed = parseNaira(fee) !== value;
  return (
    <div className="flex items-center justify-end gap-2">
      <NairaInput
        aria-label="Delivery fee"
        value={fee}
        onChange={(e) => setFee(e.target.value)}
        className="h-9 w-32 text-right"
        placeholder="0"
      />
      {changed && (
        <Button size="sm" pending={pending} onClick={() => run(() => saveDeliveryFee(orderId, fee))}>
          Save
        </Button>
      )}
    </div>
  );
}

// ─── Inspection ──────────────────────────────────────────────────────────────

export function InspectionChecklist({
  orderId,
  value,
  editable,
}: {
  orderId: string;
  value: Record<string, boolean>;
  editable: boolean;
}) {
  const [checks, setChecks] = useState<Record<string, boolean>>(value);
  const { run } = useRun();
  const done = INSPECTION_CHECKS.filter((c) => checks[c.key]).length;

  return (
    <Card
      title="Inspection"
      description={
        editable ? "Ticks save straight away." : "Can be changed while the order is paid or processing."
      }
      actions={
        <Badge tone={done === INSPECTION_CHECKS.length ? "green" : "neutral"}>
          {done} of {INSPECTION_CHECKS.length}
        </Badge>
      }
    >
      <ul className="grid gap-2 sm:grid-cols-2">
        {INSPECTION_CHECKS.map((c) => (
          <li key={c.key}>
            <label
              className={cn(
                "rounded-control flex items-start gap-3 p-2 text-sm",
                editable && "hover:bg-offwhite cursor-pointer",
              )}
            >
              <input
                type="checkbox"
                className="accent-ok mt-0.5 size-4"
                checked={Boolean(checks[c.key])}
                disabled={!editable}
                onChange={(e) => {
                  const next = { ...checks, [c.key]: e.target.checked };
                  setChecks(next);
                  run(() => saveInspection(orderId, next));
                }}
              />
              {c.label}
            </label>
          </li>
        ))}
      </ul>
    </Card>
  );
}

// ─── Notes ───────────────────────────────────────────────────────────────────

export function NotesCard({
  kind,
  id,
  value,
  title = "Notes",
}: {
  kind: "order" | "customer";
  id: string;
  value: string | null;
  title?: string;
}) {
  const [notes, setNotes] = useState(value ?? "");
  const { pending, run } = useRun();
  const changed = notes !== (value ?? "");
  return (
    <Card
      title={title}
      description={
        kind === "order"
          ? "For you and staff. Customers never see these."
          : "Anything worth remembering about this customer."
      }
    >
      <div className="space-y-3">
        <Textarea
          aria-label={title}
          rows={4}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          maxLength={2000}
        />
        {changed && (
          <Button
            size="sm"
            pending={pending}
            onClick={() =>
              run(() => (kind === "order" ? saveOrderNotes(id, notes) : saveCustomerNotes(id, notes)))
            }
          >
            Save notes
          </Button>
        )}
      </div>
    </Card>
  );
}

// ─── Costs and profit (owner) ────────────────────────────────────────────────

type CostLine = {
  order_item_id: string;
  name: string;
  quantity: number;
  unit_cost_ngn: number | null;
  supplier_id: string | null;
  suggestion: { supplier_id: string; cost_ngn: number } | null;
};

export function OrderCosts({
  orderId,
  revenue,
  lines,
  packaging,
  delivery,
  notes,
  suppliers,
}: {
  orderId: string;
  revenue: number;
  lines: CostLine[];
  packaging: number;
  delivery: number;
  notes: string;
  suppliers: { id: string; name: string }[];
}) {
  const { pending, run } = useRun();
  const [rows, setRows] = useState(
    lines.map((l) => ({
      ...l,
      cost:
        l.unit_cost_ngn !== null ? naira(l.unit_cost_ngn) : l.suggestion ? naira(l.suggestion.cost_ngn) : "",
      supplier: l.supplier_id ?? l.suggestion?.supplier_id ?? "",
      suggested: l.unit_cost_ngn === null && Boolean(l.suggestion),
    })),
  );
  const [pack, setPack] = useState(packaging ? naira(packaging) : "");
  const [ship, setShip] = useState(delivery ? naira(delivery) : "");
  const [note, setNote] = useState(notes);

  const num = (v: string) => {
    const n = parseNaira(v);
    return n === null || Number.isNaN(n) ? 0 : n;
  };
  const itemsCost = rows.reduce((s, r) => s + num(r.cost) * r.quantity, 0);
  const missing = rows.filter((r) => r.cost === "").length;
  const profit = revenue - itemsCost - num(pack) - num(ship);
  const margin = marginPercent(revenue, revenue - profit);

  return (
    <Card
      title={
        <span className="inline-flex items-center gap-2">
          Costs and profit <Lock className="text-slate size-3.5" aria-label="Owner only" />
        </span>
      }
      description="Only you can see this. Suggested costs come from each product's preferred supplier."
    >
      <div className="space-y-4">
        <ul className="space-y-3">
          {rows.map((r, i) => (
            <li key={r.order_item_id} className="space-y-1.5">
              <p className="text-sm font-semibold">
                {r.name} <span className="text-slate font-normal">× {r.quantity}</span>
                {r.suggested && (
                  <span className="ml-2">
                    <Badge>Suggested</Badge>
                  </span>
                )}
              </p>
              <div className="grid grid-cols-[1fr_1.3fr] gap-2">
                <NairaInput
                  aria-label={`Unit cost of ${r.name}`}
                  value={r.cost}
                  placeholder="Unit cost"
                  onChange={(e) =>
                    setRows((all) =>
                      all.map((x, j) => (j === i ? { ...x, cost: e.target.value, suggested: false } : x)),
                    )
                  }
                />
                <Select
                  aria-label={`Supplier for ${r.name}`}
                  value={r.supplier}
                  onChange={(e) =>
                    setRows((all) => all.map((x, j) => (j === i ? { ...x, supplier: e.target.value } : x)))
                  }
                >
                  <option value="">Supplier…</option>
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </Select>
              </div>
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 gap-2">
          <Field id="pack" label="Packaging">
            <NairaInput id="pack" value={pack} onChange={(e) => setPack(e.target.value)} placeholder="0" />
          </Field>
          <Field id="ship" label="Delivery you paid">
            <NairaInput id="ship" value={ship} onChange={(e) => setShip(e.target.value)} placeholder="0" />
          </Field>
        </div>
        <Field id="cost-notes" label="Cost notes" optional>
          <Input id="cost-notes" value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <dl className="border-line space-y-1.5 border-t pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-slate">Customer pays</dt>
            <dd className="tabular-nums">{formatNaira(revenue)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate">Items cost</dt>
            <dd className="tabular-nums">− {formatNaira(itemsCost)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-slate">Packaging and delivery</dt>
            <dd className="tabular-nums">− {formatNaira(num(pack) + num(ship))}</dd>
          </div>
          <div className="flex justify-between pt-1 text-base">
            <dt className="font-bold">Profit</dt>
            <dd
              className={cn(
                "font-semibold tabular-nums",
                profit < 0 ? "text-red-600 dark:text-red-400" : "text-ok",
              )}
            >
              {formatNaira(profit)}
              {margin !== null && (
                <span className="text-slate ml-1.5 text-xs font-semibold">({margin}% margin)</span>
              )}
            </dd>
          </div>
          {missing > 0 && (
            <p className="text-xs text-amber-700 dark:text-amber-300">
              {missing} item cost{missing === 1 ? "" : "s"} missing, so profit is too high.
            </p>
          )}
        </dl>
        <Button
          pending={pending}
          onClick={() =>
            run(() =>
              saveOrderCosts(orderId, {
                lines: rows.map((r) => ({
                  order_item_id: r.order_item_id,
                  unit_cost_ngn: r.cost,
                  supplier_id: r.supplier,
                })),
                packaging: pack,
                delivery: ship,
                notes: note,
              }),
            )
          }
        >
          {!pending && <Check className="size-4" aria-hidden />} Save costs
        </Button>
      </div>
    </Card>
  );
}
