"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { bulkSetAvailability, updateInventory } from "@/features/admin/actions/products";
import type { Availability } from "@/features/catalog/types";
import { cn } from "@/lib/utils";
import { availabilityLabels, Button, Select, Table } from "./ui";

export type InventoryRow = {
  id: string;
  name: string;
  sku: string;
  categoryName: string;
  availability: Availability;
  stock_qty: number | null;
  lead_time_days: number | null;
};

const cellInput =
  "border-hairline focus:border-accent focus:ring-accent/15 hover:border-hairline-strong h-8 w-20 rounded-md border bg-surface px-2 text-sm num outline-none transition-[border-color,box-shadow] focus:ring-[3px] aria-invalid:border-red-500";

/** One table for availability, stock and lead time. Owner and staff can both use it. */
export function InventoryTable({ rows }: { rows: InventoryRow[] }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulk, setBulk] = useState("");
  const [pending, start] = useTransition();
  const allSelected = rows.length > 0 && selected.size === rows.length;

  const toggle = (id: string) =>
    setSelected((s) => {
      const next = new Set(s);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "border-hairline rounded-card bg-surface flex flex-wrap items-center gap-3 border px-4 py-3 transition-opacity",
          selected.size === 0 && "opacity-60",
        )}
      >
        <p className="text-sm font-semibold">{selected.size} selected</p>
        <Select
          aria-label="Set availability for selected"
          value={bulk}
          onChange={(e) => setBulk(e.target.value)}
          className="h-9 w-auto min-w-44"
          disabled={selected.size === 0}
        >
          <option value="">Set availability…</option>
          {Object.entries(availabilityLabels).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </Select>
        <Button
          size="sm"
          disabled={selected.size === 0 || !bulk}
          pending={pending}
          onClick={() =>
            start(async () => {
              const r = await bulkSetAvailability([...selected], bulk);
              if (!r.ok) return void toast.error(r.message);
              toast.success(r.message);
              setSelected(new Set());
              setBulk("");
              router.refresh();
            })
          }
        >
          Apply
        </Button>
      </div>

      <Table>
        <thead>
          <tr>
            <th className="w-10">
              <input
                type="checkbox"
                aria-label="Select all"
                checked={allSelected}
                onChange={() => setSelected(allSelected ? new Set() : new Set(rows.map((r) => r.id)))}
                className="accent-navy size-4"
              />
            </th>
            <th>Product</th>
            <th>Availability</th>
            <th>In stock</th>
            <th>Lead time (days)</th>
            <th className="sr-only">Save</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <InventoryRowEditor
              key={`${r.id}:${r.availability}:${r.stock_qty}:${r.lead_time_days}`}
              row={r}
              checked={selected.has(r.id)}
              onCheck={() => toggle(r.id)}
            />
          ))}
        </tbody>
      </Table>
    </div>
  );
}

function InventoryRowEditor({
  row,
  checked,
  onCheck,
}: {
  row: InventoryRow;
  checked: boolean;
  onCheck: () => void;
}) {
  const router = useRouter();
  const [availability, setAvailability] = useState<Availability>(row.availability);
  const [stock, setStock] = useState(row.stock_qty === null ? "" : String(row.stock_qty));
  const [lead, setLead] = useState(row.lead_time_days === null ? "" : String(row.lead_time_days));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, start] = useTransition();
  const changed =
    availability !== row.availability ||
    stock !== (row.stock_qty === null ? "" : String(row.stock_qty)) ||
    lead !== (row.lead_time_days === null ? "" : String(row.lead_time_days));

  const save = () =>
    start(async () => {
      const r = await updateInventory(row.id, { availability, stock_qty: stock, lead_time_days: lead });
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        toast.error(Object.values(r.fieldErrors ?? {})[0] ?? r.message);
        return;
      }
      setErrors({});
      toast.success(`${row.name}: stock updated.`);
      router.refresh();
    });

  return (
    <tr className={cn(changed && "bg-accent-soft/60")}>
      <td>
        <input
          type="checkbox"
          aria-label={`Select ${row.name}`}
          checked={checked}
          onChange={onCheck}
          className="accent-navy size-4"
        />
      </td>
      <td>
        <p className="max-w-xs truncate font-medium">{row.name}</p>
        <p className="text-muted mt-0.5 text-xs">
          <span className="num">{row.sku}</span> · {row.categoryName}
        </p>
      </td>
      <td>
        <Select
          aria-label={`Availability of ${row.name}`}
          value={availability}
          onChange={(e) => setAvailability(e.target.value as Availability)}
          className="h-9 w-40"
        >
          {Object.entries(availabilityLabels).map(([v, l]) => (
            <option key={v} value={v}>
              {l}
            </option>
          ))}
        </Select>
      </td>
      <td>
        <input
          type="number"
          min={0}
          inputMode="numeric"
          aria-label={`Stock of ${row.name}`}
          placeholder="—"
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && changed && save()}
          aria-invalid={errors.stock_qty ? true : undefined}
          className={cellInput}
        />
      </td>
      <td>
        <input
          type="number"
          min={0}
          max={60}
          inputMode="numeric"
          aria-label={`Lead time of ${row.name}`}
          placeholder="—"
          value={lead}
          onChange={(e) => setLead(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && changed && save()}
          aria-invalid={errors.lead_time_days ? true : undefined}
          className={cellInput}
        />
      </td>
      <td className="text-right">
        {changed && (
          <Button size="sm" pending={pending} onClick={save}>
            Save
          </Button>
        )}
      </td>
    </tr>
  );
}
