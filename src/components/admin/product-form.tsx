"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowDown, ArrowUp, ExternalLink, Plus, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition, type ReactNode } from "react";
import { useFieldArray, useForm, useWatch, type FieldPath } from "react-hook-form";
import { toast } from "sonner";
import { saveProduct } from "@/features/admin/actions/products";
import { productSchema, type ProductInput, type ProductValues } from "@/features/admin/schemas";
import { slugify } from "@/features/admin/slug";
import type { AdminProduct } from "@/features/admin/queries";
import { formatNaira } from "@/lib/money";
import { availabilityLabels, Button, Card, Field, Input, NairaInput, Select, Textarea } from "./ui";

type CategoryOption = { id: string; name: string };

/** Panels inside this form save on their own; Enter in their fields must not submit the product. */
function keepEnterInside(e: React.KeyboardEvent) {
  if (e.key === "Enter" && e.target instanceof HTMLInputElement) {
    e.preventDefault();
    e.target.blur();
  }
}

function toFormValues(p: AdminProduct | null): ProductInput {
  return {
    name: p?.name ?? "",
    slug: p?.slug ?? "",
    sku: p?.sku ?? "",
    category_id: p?.category_id ?? "",
    brand: p?.brand ?? "",
    short_description: p?.short_description ?? "",
    description: p?.description ?? "",
    specs: p?.specs?.length ? p.specs : [{ key: "", value: "" }],
    tags: p?.tags?.join(", ") ?? "",
    price_ngn: p ? String(p.price_ngn) : "",
    compare_at_price_ngn: p?.compare_at_price_ngn ? String(p.compare_at_price_ngn) : "",
    availability: p?.availability ?? "on_order",
    stock_qty: p?.stock_qty ?? "",
    lead_time_days: p?.lead_time_days ?? (p ? "" : 7),
    is_featured: p?.is_featured ?? false,
    status: p?.status ?? "draft",
    seo_title: p?.seo_title ?? "",
    seo_description: p?.seo_description ?? "",
  };
}

/**
 * Create or edit a product. Photos and supplier costs are separate panels (they save on their
 * own), passed in as `photos` and `suppliers` so this form stays about the product itself.
 */
export function ProductForm({
  product,
  categories,
  photos,
  suppliers,
}: {
  product: AdminProduct | null;
  categories: CategoryOption[];
  photos?: ReactNode;
  suppliers?: ReactNode;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const form = useForm<ProductInput, unknown, ProductValues>({
    resolver: zodResolver(productSchema),
    defaultValues: toFormValues(product),
    mode: "onTouched",
  });
  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    setError,
    reset,
    formState: { errors, isDirty, dirtyFields },
  } = form;
  const specs = useFieldArray({ control, name: "specs" });
  const [availability, price, status, slug, seoTitle, seoDescription, name, shortDescription] = useWatch({
    control,
    name: [
      "availability",
      "price_ngn",
      "status",
      "slug",
      "seo_title",
      "seo_description",
      "name",
      "short_description",
    ],
  });

  const err = (path: FieldPath<ProductInput>) => {
    const parts = path.split(".");
    let node: unknown = errors;
    for (const p of parts) node = (node as Record<string, unknown> | undefined)?.[p];
    return (node as { message?: string } | undefined)?.message;
  };
  const aria = (path: FieldPath<ProductInput>) => (err(path) ? { "aria-invalid": true as const } : {});

  const onSubmit = handleSubmit(() => {
    start(async () => {
      const values = getValues();
      const result = await saveProduct(product?.id ?? null, values);
      if (!result.ok) {
        for (const [field, message] of Object.entries(result.fieldErrors ?? {})) {
          setError(field as FieldPath<ProductInput>, { message });
        }
        toast.error(result.message);
        return;
      }
      toast.success(result.message ?? "Saved.");
      reset(values);
      if (!product && result.data) router.replace(`/admin/products/${result.data.id}`);
      else router.refresh();
    });
  });

  const priceNumber = Number(String(price ?? "").replace(/[^\d]/g, "")) || 0;

  return (
    <form onSubmit={onSubmit} noValidate className="pb-28">
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px] xl:items-start">
        <div className="min-w-0 space-y-6">
          <Card title="Product">
            <div className="space-y-5">
              <Field id="name" label="Name" error={err("name")}>
                <Input
                  id="name"
                  {...register("name", {
                    onChange: (e) => {
                      if (!product && !dirtyFields.slug) setValue("slug", slugify(e.target.value));
                    },
                  })}
                  {...aria("name")}
                />
              </Field>
              <Field
                id="slug"
                label="Web address"
                error={err("slug")}
                hint={`jaracharge.ng/product/${slug || "…"}`}
              >
                <Input id="slug" {...register("slug")} {...aria("slug")} />
              </Field>
              <Field
                id="short_description"
                label="Short description"
                optional
                error={err("short_description")}
                hint={`${String(shortDescription ?? "").length}/160 · Shows on product cards and in quick view.`}
              >
                <Input
                  id="short_description"
                  maxLength={160}
                  {...register("short_description")}
                  {...aria("short_description")}
                />
              </Field>
              <Field
                id="description"
                label="Description"
                optional
                error={err("description")}
                hint="What it is, who it's for, what's in the box. Blank lines start new paragraphs."
              >
                <Textarea id="description" rows={7} {...register("description")} {...aria("description")} />
              </Field>
            </div>
          </Card>

          {photos ? (
            <div onKeyDown={keepEnterInside}>{photos}</div>
          ) : (
            <Card title="Photos">
              <p className="text-slate text-sm">Create the product first, then add photos here.</p>
            </Card>
          )}

          <Card
            title="Specs"
            description="Shown as a table on the product page, e.g. Material: Aluminium."
            actions={
              <Button
                variant="secondary"
                size="sm"
                onClick={() => specs.append({ key: "", value: "" })}
                disabled={specs.fields.length >= 30}
              >
                <Plus className="size-4" aria-hidden /> Add row
              </Button>
            }
          >
            <ul className="space-y-2">
              {specs.fields.map((f, i) => (
                <li key={f.id} className="flex items-center gap-2">
                  <Input
                    placeholder="Label"
                    aria-label={`Spec ${i + 1} label`}
                    className="w-2/5"
                    {...register(`specs.${i}.key`)}
                  />
                  <Input
                    placeholder="Value"
                    aria-label={`Spec ${i + 1} value`}
                    {...register(`specs.${i}.value`)}
                  />
                  <div className="flex shrink-0">
                    <button
                      type="button"
                      onClick={() => specs.move(i, i - 1)}
                      disabled={i === 0}
                      className="hover:bg-offwhite disabled:text-line grid size-9 place-items-center rounded-md"
                      aria-label={`Move spec ${i + 1} up`}
                    >
                      <ArrowUp className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => specs.move(i, i + 1)}
                      disabled={i === specs.fields.length - 1}
                      className="hover:bg-offwhite disabled:text-line grid size-9 place-items-center rounded-md"
                      aria-label={`Move spec ${i + 1} down`}
                    >
                      <ArrowDown className="size-4" aria-hidden />
                    </button>
                    <button
                      type="button"
                      onClick={() => specs.remove(i)}
                      className="text-slate grid size-9 place-items-center rounded-md hover:bg-red-50 hover:text-red-600"
                      aria-label={`Remove spec ${i + 1}`}
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card
            title="Search engines"
            description="Leave empty to use the product name and short description."
          >
            <div className="space-y-5">
              <Field id="seo_title" label="Page title" optional error={err("seo_title")}>
                <Input id="seo_title" maxLength={70} {...register("seo_title")} {...aria("seo_title")} />
              </Field>
              <Field id="seo_description" label="Meta description" optional error={err("seo_description")}>
                <Textarea
                  id="seo_description"
                  rows={2}
                  maxLength={160}
                  {...register("seo_description")}
                  {...aria("seo_description")}
                />
              </Field>
              <div className="rounded-control bg-offwhite p-4">
                <p className="text-slate text-xs">Preview</p>
                <p className="mt-1 truncate text-[17px] text-[#1a0dab]">
                  {seoTitle || name || "Product name"} | JaraCharge
                </p>
                <p className="truncate text-xs text-emerald-700 dark:text-emerald-300">
                  jaracharge.ng/product/{slug || "…"}
                </p>
                <p className="text-slate line-clamp-2 text-sm">
                  {seoDescription || shortDescription || "Short description shows here."}
                </p>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Status">
            <div className="space-y-4">
              <Field id="status" label="Visibility" error={err("status")}>
                <Select id="status" {...register("status")}>
                  <option value="draft">Draft (hidden)</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </Select>
              </Field>
              <label className="flex items-start gap-3 text-sm">
                <input type="checkbox" className="accent-navy mt-0.5 size-4" {...register("is_featured")} />
                <span>
                  <span className="font-semibold">Feature on the home page</span>
                  <span className="text-slate block">Shows in &ldquo;Picked for remote work&rdquo;.</span>
                </span>
              </label>
              {product && status === "published" && (
                <Link
                  href={`/product/${product.slug}`}
                  target="_blank"
                  className="text-blue inline-flex items-center gap-1.5 text-sm font-semibold hover:underline"
                >
                  View on store <ExternalLink className="size-3.5" aria-hidden />
                </Link>
              )}
            </div>
          </Card>

          <Card title="Price">
            <div className="space-y-4">
              <Field id="price_ngn" label="Price" error={err("price_ngn")}>
                <NairaInput
                  id="price_ngn"
                  placeholder="45000"
                  {...register("price_ngn")}
                  {...aria("price_ngn")}
                />
              </Field>
              <Field
                id="compare_at_price_ngn"
                label="Compare-at price"
                optional
                error={err("compare_at_price_ngn")}
                hint="Shown struck through. Must be higher than the price."
              >
                <NairaInput
                  id="compare_at_price_ngn"
                  {...register("compare_at_price_ngn")}
                  {...aria("compare_at_price_ngn")}
                />
              </Field>
              {priceNumber > 0 && (
                <p className="text-slate text-xs">Customers see {formatNaira(priceNumber)}.</p>
              )}
            </div>
          </Card>

          <Card title="Stock">
            <div className="space-y-4">
              <Field id="availability" label="Availability" error={err("availability")}>
                <Select id="availability" {...register("availability")}>
                  {Object.entries(availabilityLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field id="stock_qty" label="In stock" optional error={err("stock_qty")}>
                  <Input
                    id="stock_qty"
                    type="number"
                    min={0}
                    inputMode="numeric"
                    placeholder="Not tracked"
                    {...register("stock_qty")}
                    {...aria("stock_qty")}
                  />
                </Field>
                <Field
                  id="lead_time_days"
                  label="Lead time"
                  optional={availability !== "on_order"}
                  error={err("lead_time_days")}
                >
                  <div className="relative">
                    <Input
                      id="lead_time_days"
                      type="number"
                      min={0}
                      max={60}
                      inputMode="numeric"
                      className="pr-12"
                      {...register("lead_time_days")}
                      {...aria("lead_time_days")}
                    />
                    <span className="text-slate pointer-events-none absolute inset-y-0 right-3 flex items-center text-sm">
                      days
                    </span>
                  </div>
                </Field>
              </div>
              <p className="text-slate text-xs leading-relaxed">
                Supplier-backed items are &ldquo;On order&rdquo; with a lead time. Never mark them in stock.
              </p>
            </div>
          </Card>

          <Card title="Organise">
            <div className="space-y-4">
              <Field id="category_id" label="Category" error={err("category_id")}>
                <Select id="category_id" {...register("category_id")} {...aria("category_id")}>
                  <option value="" disabled>
                    Choose a category
                  </option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field id="sku" label="SKU" error={err("sku")} hint="Your own code, e.g. JC-WS-STAND-01.">
                <Input id="sku" className="uppercase" {...register("sku")} {...aria("sku")} />
              </Field>
              <Field id="brand" label="Brand" optional error={err("brand")}>
                <Input id="brand" {...register("brand")} {...aria("brand")} />
              </Field>
              <Field
                id="tags"
                label="Tags"
                optional
                error={err("tags")}
                hint="Comma-separated. Helps search, e.g. ergonomic, aluminium."
              >
                <Input id="tags" {...register("tags")} {...aria("tags")} />
              </Field>
            </div>
          </Card>

          {suppliers && <div onKeyDown={keepEnterInside}>{suppliers}</div>}
        </div>
      </div>

      <div className="border-line bg-surface/95 fixed inset-x-0 bottom-0 z-20 border-t backdrop-blur lg:left-(--sidebar-width)">
        <div className="flex items-center justify-between gap-4 px-5 py-3 sm:px-8 lg:px-10">
          <p className="text-slate text-sm" aria-live="polite">
            {isDirty ? "Unsaved changes" : product ? "All changes saved" : "New product"}
          </p>
          <div className="flex gap-2">
            {isDirty && product && (
              <Button variant="ghost" onClick={() => reset()}>
                Discard
              </Button>
            )}
            <Button type="submit" pending={pending}>
              {product ? "Save product" : "Create product"}
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
