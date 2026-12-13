"use client";

import { Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { deleteBundle, saveBundle } from "@/features/admin/actions/bundles";
import type { AdminBundle } from "@/features/admin/queries";
import { parseNaira, slugify } from "@/features/admin/slug";
import type { Availability } from "@/features/catalog/types";
import { formatNaira } from "@/lib/money";
import { ConfirmButton } from "./confirm-button";
import { ImageField } from "./image-field";
import { AvailabilityBadge, Button, Card, Field, Input, NairaInput, Select, Textarea } from "./ui";

type ProductOption = {
  id: string;
  name: string;
  sku: string;
  price_ngn: number;
  availability: Availability;
  status: string;
};

export function BundleForm({ bundle, products }: { bundle: AdminBundle | null; products: ProductOption[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [name, setName] = useState(bundle?.name ?? "");
  const [slug, setSlug] = useState(bundle?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(bundle));
  const [description, setDescription] = useState(bundle?.description ?? "");
  const [image, setImage] = useState<string | null>(bundle?.image_path ?? null);
  const [price, setPrice] = useState(bundle ? String(bundle.price_ngn) : "");
  const [status, setStatus] = useState(bundle?.status ?? "draft");
  const [items, setItems] = useState(
    bundle?.items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })) ?? [],
  );
  const [pick, setPick] = useState("");
  const [folder] = useState(() => `bundles/${bundle?.id ?? crypto.randomUUID()}`);

  const byId = useMemo(() => new Map(products.map((p) => [p.id, p])), [products]);
  const itemsTotal = items.reduce((sum, i) => sum + (byId.get(i.product_id)?.price_ngn ?? 0) * i.quantity, 0);
  const priceNumber = parseNaira(price);
  const saving = priceNumber !== null && !Number.isNaN(priceNumber) ? itemsTotal - priceNumber : null;
  const unavailable = items.filter((i) => {
    const p = byId.get(i.product_id);
    return !p || p.availability === "out_of_stock" || p.status !== "published";
  });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = await saveBundle(bundle?.id ?? null, {
        name,
        slug,
        description,
        image_path: image ?? "",
        price_ngn: price,
        status,
        items,
      });
      if (!r.ok) {
        setErrors(r.fieldErrors ?? {});
        return void toast.error(Object.values(r.fieldErrors ?? {})[0] ?? r.message);
      }
      setErrors({});
      toast.success(r.message);
      if (!bundle && r.data) router.replace(`/admin/bundles/${r.data.id}`);
      else router.refresh();
    });
  }

  return (
    <form
      onSubmit={submit}
      className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start"
    >
      <div className="min-w-0 space-y-6">
        <Card title="Combo">
          <div className="space-y-5">
            <Field id="name" label="Name" error={errors.name} hint="Short and clear, e.g. Call Ready.">
              <Input
                id="name"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!slugEdited) setSlug(slugify(e.target.value));
                }}
                aria-invalid={errors.name ? true : undefined}
                required
              />
            </Field>
            <Field
              id="slug"
              label="Web address"
              error={errors.slug}
              hint={`jaracharge.ng/bundles/${slug || "…"}`}
            >
              <Input
                id="slug"
                value={slug}
                onChange={(e) => {
                  setSlugEdited(true);
                  setSlug(e.target.value);
                }}
                aria-invalid={errors.slug ? true : undefined}
              />
            </Field>
            <Field
              id="description"
              label="Writeup"
              optional
              error={errors.description}
              hint="Shown on the home page carousel. Who it's for and what problem it solves, in two sentences."
            >
              <Textarea
                id="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </Field>
          </div>
        </Card>

        <Card
          title="Products in this combo"
          description="At least two. Raise the quantity instead of adding the same product twice."
        >
          <div className="space-y-3">
            {errors.items && <p className="text-sm text-red-600 dark:text-red-400">{errors.items}</p>}
            <ul className="divide-hairline divide-y">
              {items.map((item, i) => {
                const p = byId.get(item.product_id);
                return (
                  <li key={item.product_id} className="flex items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{p?.name ?? "Unknown product"}</p>
                      <p className="text-muted flex items-center gap-2 text-xs">
                        {p ? formatNaira(p.price_ngn) : "—"} each{" "}
                        {p && <AvailabilityBadge value={p.availability} />}
                      </p>
                    </div>
                    <Input
                      type="number"
                      min={1}
                      max={20}
                      aria-label={`Quantity of ${p?.name ?? "product"}`}
                      value={item.quantity}
                      onChange={(e) =>
                        setItems((all) =>
                          all.map((x, j) =>
                            j === i
                              ? { ...x, quantity: Math.max(1, Math.min(20, Number(e.target.value) || 1)) }
                              : x,
                          ),
                        )
                      }
                      className="h-9 w-20"
                    />
                    <button
                      type="button"
                      onClick={() => setItems((all) => all.filter((_, j) => j !== i))}
                      className="text-muted grid size-9 place-items-center rounded-md hover:bg-red-50 hover:text-red-600"
                      aria-label={`Remove ${p?.name ?? "product"}`}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="flex gap-2">
              <Select aria-label="Add a product" value={pick} onChange={(e) => setPick(e.target.value)}>
                <option value="">Add a product…</option>
                {products
                  .filter((p) => !items.some((i) => i.product_id === p.id))
                  .map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} — {formatNaira(p.price_ngn)}
                    </option>
                  ))}
              </Select>
              <Button
                variant="secondary"
                disabled={!pick}
                onClick={() => {
                  setItems((all) => [...all, { product_id: pick, quantity: 1 }]);
                  setPick("");
                }}
              >
                <Plus className="size-4" aria-hidden /> Add
              </Button>
            </div>
            {unavailable.length > 0 && (
              <p className="rounded-control bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-400/10 dark:text-amber-200">
                {unavailable.length === 1 ? "One product is" : `${unavailable.length} products are`} out of
                stock or not published, so customers can&apos;t order this combo until that changes.
              </p>
            )}
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="Price">
          <div className="space-y-4">
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted">Items bought separately</dt>
                <dd className="num font-medium">{formatNaira(itemsTotal)}</dd>
              </div>
            </dl>
            <Field id="price_ngn" label="Combo price" error={errors.price_ngn}>
              <NairaInput
                id="price_ngn"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                aria-invalid={errors.price_ngn ? true : undefined}
              />
            </Field>
            {saving !== null && itemsTotal > 0 && (
              <p
                className={
                  saving > 0
                    ? "text-ok text-sm font-semibold"
                    : "text-sm font-semibold text-red-600 dark:text-red-400"
                }
              >
                {saving > 0
                  ? `Customers save ${formatNaira(saving)} (${Math.round((saving / itemsTotal) * 100)}%)`
                  : "The combo should cost less than the items bought separately."}
              </p>
            )}
          </div>
        </Card>
        <Card title="Background photo" description="Wide lifestyle photo behind the combo on the home page.">
          <ImageField value={image} onChange={setImage} folder={folder} wide label="Photo" />
        </Card>
        <Card title="Status">
          <Select
            aria-label="Status"
            value={status}
            onChange={(e) => setStatus(e.target.value as typeof status)}
          >
            <option value="draft">Draft (hidden)</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </Select>
        </Card>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" pending={pending}>
            {bundle ? "Save combo" : "Create combo"}
          </Button>
          {bundle && (
            <ConfirmButton
              label="Delete"
              variant="danger-ghost"
              size="md"
              title={`Delete ${bundle.name}?`}
              body="Past orders keep their record of it. To hide it for now, set it to Draft instead."
              confirmLabel="Delete combo"
              action={() => deleteBundle(bundle.id)}
              onDone={() => router.replace("/admin/bundles")}
            />
          )}
        </div>
      </div>
    </form>
  );
}
