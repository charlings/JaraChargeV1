import { z } from "zod";
import { parseNaira, SLUG_PATTERN } from "./slug";

/* Form schemas for the admin catalogue. Shared by the forms (browser) and Server Actions. */

const slug = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Add a web address.")
  .max(80, "Keep it under 80 characters.")
  .regex(SLUG_PATTERN, "Use lowercase letters, numbers and single hyphens only.");

const optionalText = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((v) => (v === "" ? null : v));

/** Whole naira, typed with or without commas. */
const naira = (label: string) =>
  z
    .union([z.string(), z.number()])
    .transform((v) => parseNaira(v))
    .refine((v) => v !== null && !Number.isNaN(v), `Enter the ${label} in whole naira.`)
    .transform((v) => v as number)
    .refine((v) => v <= 100_000_000, `That ${label} looks too high.`);

const optionalNaira = (label: string) =>
  z
    .union([z.string(), z.number()])
    .transform((v) => parseNaira(v))
    .refine((v) => v === null || !Number.isNaN(v), `Enter the ${label} in whole naira, or leave it empty.`);

const optionalInt = (min: number, max: number, message: string) =>
  z
    .union([z.string(), z.number()])
    .transform((v) => (v === "" || v === null ? null : Number(v)))
    .refine((v) => v === null || (Number.isInteger(v) && v >= min && v <= max), message);

export const AVAILABILITY = ["in_stock", "limited_stock", "on_order", "out_of_stock"] as const;
export const PRODUCT_STATUS = ["draft", "published", "archived"] as const;

// ─── Categories ──────────────────────────────────────────────────────────────

export const categorySchema = z.object({
  name: z.string().trim().min(2, "Name the category.").max(60, "Keep it under 60 characters."),
  slug,
  description: optionalText(400, "Keep the description under 400 characters."),
  image_path: z
    .string()
    .trim()
    .max(300)
    .transform((v) => (v === "" ? null : v)),
  is_active: z.boolean(),
});
export type CategoryInput = z.input<typeof categorySchema>;

// ─── Products ────────────────────────────────────────────────────────────────

export const productSchema = z
  .object({
    name: z.string().trim().min(2, "Name the product.").max(160, "Keep the name under 160 characters."),
    slug,
    sku: z
      .string()
      .trim()
      .toUpperCase()
      .regex(/^[A-Z0-9][A-Z0-9-]{1,39}$/, "2–40 letters, numbers or hyphens, e.g. JC-WS-STAND-01."),
    category_id: z.uuid("Choose a category."),
    brand: optionalText(60, "Keep the brand under 60 characters."),
    short_description: optionalText(160, "Keep it under 160 characters (it shows on product cards)."),
    description: optionalText(5000, "Keep the description under 5,000 characters."),
    specs: z
      .array(z.object({ key: z.string().trim().max(60), value: z.string().trim().max(200) }))
      .max(30, "Up to 30 spec rows.")
      .transform((rows) => rows.filter((r) => r.key !== "" && r.value !== "")),
    tags: z
      .string()
      .max(400)
      .transform((v) =>
        Array.from(
          new Set(
            v
              .split(",")
              .map((t) => t.trim().toLowerCase())
              .filter(Boolean),
          ),
        ).slice(0, 20),
      ),
    price_ngn: naira("price"),
    compare_at_price_ngn: optionalNaira("compare-at price"),
    availability: z.enum(AVAILABILITY),
    stock_qty: optionalInt(0, 100_000, "Stock must be a whole number, or empty if you don't track it."),
    lead_time_days: optionalInt(0, 60, "Lead time is 0 to 60 days."),
    is_featured: z.boolean(),
    status: z.enum(PRODUCT_STATUS),
    seo_title: optionalText(70, "Keep the SEO title under 70 characters."),
    seo_description: optionalText(160, "Keep the SEO description under 160 characters."),
  })
  .superRefine((v, ctx) => {
    if (v.compare_at_price_ngn !== null && v.compare_at_price_ngn <= v.price_ngn) {
      ctx.addIssue({
        code: "custom",
        path: ["compare_at_price_ngn"],
        message: "The compare-at price must be higher than the price, or empty.",
      });
    }
    if (v.availability === "on_order" && v.lead_time_days === null) {
      ctx.addIssue({
        code: "custom",
        path: ["lead_time_days"],
        message: "Add a lead time for items sold on order.",
      });
    }
  });
export type ProductInput = z.input<typeof productSchema>;
export type ProductValues = z.output<typeof productSchema>;

// ─── Inventory (staff can do this) ───────────────────────────────────────────

export const inventorySchema = z
  .object({
    availability: z.enum(AVAILABILITY),
    stock_qty: optionalInt(0, 100_000, "Stock must be a whole number, or empty."),
    lead_time_days: optionalInt(0, 60, "Lead time is 0 to 60 days."),
  })
  .superRefine((v, ctx) => {
    if (v.availability === "on_order" && v.lead_time_days === null) {
      ctx.addIssue({ code: "custom", path: ["lead_time_days"], message: "Add a lead time." });
    }
  });
export type InventoryInput = z.input<typeof inventorySchema>;

// ─── Suppliers (owner) ───────────────────────────────────────────────────────

export const supplierSchema = z.object({
  name: z.string().trim().min(2, "Name the supplier.").max(80),
  contact_name: optionalText(80, "Keep it under 80 characters."),
  phone: optionalText(30, "Keep it under 30 characters."),
  whatsapp: optionalText(30, "Keep it under 30 characters."),
  location: optionalText(120, "Keep it under 120 characters."),
  notes: optionalText(2000, "Keep notes under 2,000 characters."),
  score: optionalInt(0, 100, "Score is 0 to 100, or empty."),
  is_active: z.boolean(),
});
export type SupplierInput = z.input<typeof supplierSchema>;

export const productSupplierSchema = z.object({
  supplier_id: z.uuid("Choose a supplier."),
  cost_ngn: naira("cost"),
  is_preferred: z.boolean(),
  last_quoted_at: z
    .string()
    .trim()
    .refine((v) => v === "" || /^\d{4}-\d{2}-\d{2}$/.test(v), "Use a date.")
    .transform((v) => (v === "" ? null : v)),
});
export type ProductSupplierInput = z.input<typeof productSupplierSchema>;

// ─── Combos (bundles) ────────────────────────────────────────────────────────

export const bundleSchema = z.object({
  name: z.string().trim().min(2, "Name the combo.").max(120),
  slug,
  description: optionalText(600, "Keep the description under 600 characters."),
  image_path: z
    .string()
    .trim()
    .max(300)
    .transform((v) => (v === "" ? null : v)),
  price_ngn: naira("combo price"),
  status: z.enum(PRODUCT_STATUS),
  items: z
    .array(z.object({ product_id: z.uuid(), quantity: z.coerce.number().int().min(1).max(20) }))
    .min(2, "A combo needs at least 2 products.")
    .max(12, "Up to 12 products per combo.")
    .refine(
      (items) => new Set(items.map((i) => i.product_id)).size === items.length,
      "Each product once; raise the quantity instead.",
    ),
});
export type BundleInput = z.input<typeof bundleSchema>;
