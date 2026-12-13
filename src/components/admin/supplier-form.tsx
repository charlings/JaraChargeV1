"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteSupplier, saveSupplier } from "@/features/admin/actions/suppliers";
import type { AdminSupplier } from "@/features/admin/queries";
import { ConfirmButton } from "./confirm-button";
import { Button, Card, Field, Input, Textarea } from "./ui";

export function SupplierForm({ supplier }: { supplier: AdminSupplier | null }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [v, setV] = useState({
    name: supplier?.name ?? "",
    contact_name: supplier?.contact_name ?? "",
    phone: supplier?.phone ?? "",
    whatsapp: supplier?.whatsapp ?? "",
    location: supplier?.location ?? "",
    notes: supplier?.notes ?? "",
    score: supplier?.score === null || supplier?.score === undefined ? "" : String(supplier.score),
    is_active: supplier?.is_active ?? true,
  });
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setV((old) => ({ ...old, [k]: e.target.value }));
  const aria = (k: string) => (errors[k] ? { "aria-invalid": true as const } : {});

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = await saveSupplier(supplier?.id ?? null, v);
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        return void toast.error(r.message);
      }
      setErrors({});
      toast.success(r.message);
      if (!supplier && r.data) router.replace(`/admin/suppliers/${r.data.id}`);
      else router.refresh();
    });
  }

  return (
    <form
      onSubmit={submit}
      className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start"
    >
      <Card title="Supplier">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field id="name" label="Business name" error={errors.name} className="sm:col-span-2">
            <Input id="name" value={v.name} onChange={set("name")} {...aria("name")} required />
          </Field>
          <Field id="contact_name" label="Contact person" optional error={errors.contact_name}>
            <Input id="contact_name" value={v.contact_name} onChange={set("contact_name")} />
          </Field>
          <Field
            id="location"
            label="Location"
            optional
            error={errors.location}
            hint="e.g. Computer Village, Ikeja"
          >
            <Input id="location" value={v.location} onChange={set("location")} />
          </Field>
          <Field id="phone" label="Phone" optional error={errors.phone}>
            <Input id="phone" type="tel" value={v.phone} onChange={set("phone")} />
          </Field>
          <Field id="whatsapp" label="WhatsApp" optional error={errors.whatsapp}>
            <Input id="whatsapp" type="tel" value={v.whatsapp} onChange={set("whatsapp")} />
          </Field>
          <Field
            id="notes"
            label="Notes"
            optional
            error={errors.notes}
            className="sm:col-span-2"
            hint="Payment terms, delivery days, reliability, who to ask for."
          >
            <Textarea id="notes" rows={4} value={v.notes} onChange={set("notes")} />
          </Field>
        </div>
      </Card>
      <div className="space-y-6">
        <Card title="Rating">
          <div className="space-y-4">
            <Field
              id="score"
              label="Score"
              optional
              error={errors.score}
              hint="0–100: price, quality, honesty about stock, speed."
            >
              <Input
                id="score"
                type="number"
                min={0}
                max={100}
                inputMode="numeric"
                value={v.score}
                onChange={set("score")}
                {...aria("score")}
              />
            </Field>
            <label className="flex items-start gap-3 text-sm">
              <input
                type="checkbox"
                checked={v.is_active}
                onChange={(e) => setV((o) => ({ ...o, is_active: e.target.checked }))}
                className="accent-navy mt-0.5 size-4"
              />
              <span>
                <span className="font-semibold">Still buying from them</span>
                <span className="text-muted block">Inactive suppliers can&apos;t be added to products.</span>
              </span>
            </label>
          </div>
        </Card>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" pending={pending}>
            {supplier ? "Save changes" : "Add supplier"}
          </Button>
          {supplier && (
            <ConfirmButton
              label="Delete"
              variant="danger-ghost"
              size="md"
              title={`Delete ${supplier.name}?`}
              body="Their costs on every product are deleted too. To keep the history, untick “Still buying from them” instead."
              confirmLabel="Delete supplier"
              action={() => deleteSupplier(supplier.id)}
              onDone={() => router.replace("/admin/suppliers")}
            />
          )}
        </div>
      </div>
    </form>
  );
}
