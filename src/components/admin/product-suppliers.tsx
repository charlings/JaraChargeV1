"use client";

import { Lock, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { removeProductSupplier, saveProductSupplier } from "@/features/admin/actions/suppliers";
import { marginPercent, parseNaira } from "@/features/admin/slug";
import { formatNaira } from "@/lib/money";
import { Badge, Button, Card, Input, NairaInput, Select } from "./ui";

type Row = {
  supplier_id: string;
  cost_ngn: number;
  is_preferred: boolean;
  last_quoted_at: string | null;
  supplier: { name: string } | null;
};

function MarginBadge({ price, cost }: { price: number; cost: number }) {
  const m = marginPercent(price, cost);
  if (m === null) return null;
  const tone = m < 10 ? "red" : m < 15 ? "amber" : "green";
  return <Badge tone={tone}>{m}% margin</Badge>;
}

/** Owner only. What each supplier charges for this product, and the margin at today's price. */
export function ProductSuppliers({
  productId,
  price,
  rows,
  supplierOptions,
}: {
  productId: string;
  price: number;
  rows: Row[];
  supplierOptions: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [newSupplier, setNewSupplier] = useState("");
  const [newCost, setNewCost] = useState("");
  const available = supplierOptions.filter((s) => !rows.some((r) => r.supplier_id === s.id));

  const run = (
    fn: () => Promise<{ ok: boolean; message?: string; fieldErrors?: Record<string, string> }>,
    after?: () => void,
  ) =>
    start(async () => {
      const r = await fn();
      if (!r.ok) {
        toast.error(Object.values(r.fieldErrors ?? {})[0] ?? r.message);
        return;
      }
      if (r.message) toast.success(r.message);
      after?.();
      router.refresh();
    });

  return (
    <Card
      title={
        <span className="inline-flex items-center gap-2">
          Suppliers and cost <Lock className="text-muted size-3.5" aria-label="Owner only" />
        </span>
      }
      description="Only you can see this."
    >
      <div className="space-y-4">
        {rows.length === 0 && <p className="text-muted text-sm">No supplier costs yet.</p>}
        {rows.map((r) => (
          <SupplierRow
            key={r.supplier_id}
            row={r}
            price={price}
            pending={pending}
            onSave={(input) => run(() => saveProductSupplier(productId, input))}
            onRemove={() => run(() => removeProductSupplier(productId, r.supplier_id))}
          />
        ))}

        {available.length > 0 ? (
          <div className="border-hairline space-y-2 border-t pt-4">
            <p className="text-sm font-semibold">Add a supplier</p>
            <Select
              aria-label="Supplier"
              value={newSupplier}
              onChange={(e) => setNewSupplier(e.target.value)}
            >
              <option value="">Choose…</option>
              {available.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
            <div className="flex gap-2">
              <NairaInput
                aria-label="Cost"
                placeholder="Cost"
                value={newCost}
                onChange={(e) => setNewCost(e.target.value)}
              />
              <Button
                variant="secondary"
                pending={pending}
                disabled={!newSupplier || !newCost}
                onClick={() =>
                  run(
                    () =>
                      saveProductSupplier(productId, {
                        supplier_id: newSupplier,
                        cost_ngn: newCost,
                        is_preferred: rows.length === 0,
                        last_quoted_at: new Date().toISOString().slice(0, 10),
                      }),
                    () => {
                      setNewSupplier("");
                      setNewCost("");
                    },
                  )
                }
              >
                Add
              </Button>
            </div>
          </div>
        ) : (
          supplierOptions.length === 0 && (
            <p className="text-muted text-sm">
              <Link href="/admin/suppliers/new" className="text-accent font-semibold hover:underline">
                Add your first supplier
              </Link>{" "}
              to track costs.
            </p>
          )
        )}
      </div>
    </Card>
  );
}

function SupplierRow({
  row,
  price,
  pending,
  onSave,
  onRemove,
}: {
  row: Row;
  price: number;
  pending: boolean;
  onSave: (input: {
    supplier_id: string;
    cost_ngn: string;
    is_preferred: boolean;
    last_quoted_at: string;
  }) => void;
  onRemove: () => void;
}) {
  const [cost, setCost] = useState(String(row.cost_ngn));
  const [quoted, setQuoted] = useState(row.last_quoted_at ?? "");
  const costNumber = parseNaira(cost);
  const changed = costNumber !== row.cost_ngn || quoted !== (row.last_quoted_at ?? "");
  const save = (preferred = row.is_preferred) =>
    onSave({ supplier_id: row.supplier_id, cost_ngn: cost, is_preferred: preferred, last_quoted_at: quoted });

  return (
    <div className="border-hairline rounded-control space-y-2.5 border p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">{row.supplier?.name ?? "Supplier"}</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {row.is_preferred && <Badge tone="blue">Preferred</Badge>}
            {typeof costNumber === "number" && !Number.isNaN(costNumber) && (
              <MarginBadge price={price} cost={costNumber} />
            )}
          </div>
        </div>
        <button
          type="button"
          onClick={onRemove}
          disabled={pending}
          className="text-muted grid size-8 place-items-center rounded-md hover:bg-red-50 hover:text-red-600"
          aria-label={`Remove ${row.supplier?.name ?? "supplier"}`}
        >
          <Trash2 className="size-4" aria-hidden />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <NairaInput
          aria-label={`Cost from ${row.supplier?.name}`}
          value={cost}
          onChange={(e) => setCost(e.target.value)}
        />
        <Input
          type="date"
          aria-label="Last quoted"
          value={quoted}
          onChange={(e) => setQuoted(e.target.value)}
        />
      </div>
      {typeof costNumber === "number" && costNumber > 0 && price > 0 && (
        <p className="text-muted text-xs">Profit per unit: {formatNaira(price - costNumber)}</p>
      )}
      <div className="flex gap-2">
        {changed && (
          <Button size="sm" pending={pending} onClick={() => save()}>
            Save cost
          </Button>
        )}
        {!row.is_preferred && (
          <Button size="sm" variant="ghost" disabled={pending} onClick={() => save(true)}>
            Make preferred
          </Button>
        )}
      </div>
    </div>
  );
}
