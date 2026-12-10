import { productSchema, type ProductValues } from "./schemas";
import { parseNaira, slugify } from "./slug";

/*
 * Product CSV: one row per product, matched by SKU. Export and import use the same columns, so
 * "export → edit in Sheets → import" round-trips. Pure functions only: the browser uses them for
 * the preview and the server uses them again before writing.
 */

export const CSV_COLUMNS = [
  "sku",
  "name",
  "category",
  "price_ngn",
  "compare_at_price_ngn",
  "availability",
  "stock_qty",
  "lead_time_days",
  "status",
  "featured",
  "brand",
  "short_description",
  "description",
  "specs",
  "tags",
  "image_urls",
  "supplier",
  "supplier_cost_ngn",
] as const;

export type CsvColumn = (typeof CSV_COLUMNS)[number];
export type CsvRow = Partial<Record<CsvColumn, string>>;
export const OWNER_COLUMNS: CsvColumn[] = ["supplier", "supplier_cost_ngn"];
export const MAX_ROWS = 1000;

/** What each column means, for the help table on the import page. */
export const COLUMN_HELP: Record<CsvColumn, string> = {
  sku: "Your product code. Required. Matches existing products, so keep it the same.",
  name: "Product name. Required for new products.",
  category: "Category web address, e.g. power-charging. Required for new products.",
  price_ngn: "Whole naira, e.g. 45000. Required for new products.",
  compare_at_price_ngn: "Old price shown struck through. Higher than the price, or empty.",
  availability: "in_stock, limited_stock, on_order or out_of_stock. Required for new products.",
  stock_qty: "Whole number, or empty if you don't count stock.",
  lead_time_days: "Days to get it from the supplier. Needed for on_order.",
  status: "draft, published or archived. Empty keeps the current status (new products: draft).",
  featured: "true or false.",
  brand: "Optional.",
  short_description: "Up to 160 characters. Shows on product cards.",
  description: "Full description.",
  specs: "Key: value; Key: value — e.g. Capacity: 20,000mAh; Output: 30W",
  tags: "Separated by |, e.g. power|backup",
  image_urls: "Photo links separated by |. The first is the main photo. New links are downloaded and added.",
  supplier: "Supplier name exactly as in Suppliers. Owner only.",
  supplier_cost_ngn: "What that supplier charges, whole naira. Owner only.",
};

// ─── cell parsers ────────────────────────────────────────────────────────────

/** Spreadsheet safety: a leading apostrophe added on export (to stop formulas) is removed again. */
export function cleanCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  const s = String(value).replace(/\r\n/g, "\n").trim();
  return /^'[=+\-@]/.test(s) ? s.slice(1) : s;
}

export function parseSpecs(text: string): { specs: { key: string; value: string }[]; bad: string[] } {
  const specs: { key: string; value: string }[] = [];
  const bad: string[] = [];
  for (const part of text.split(";")) {
    const item = part.trim();
    if (!item) continue;
    const i = item.indexOf(":");
    if (i <= 0 || i === item.length - 1) {
      bad.push(item);
      continue;
    }
    specs.push({ key: item.slice(0, i).trim(), value: item.slice(i + 1).trim() });
  }
  return { specs, bad };
}

export function formatSpecs(specs: { key: string; value: string }[] | null | undefined): string {
  return (specs ?? []).map((s) => `${s.key}: ${s.value}`).join("; ");
}

export function parseTags(text: string): string[] {
  return Array.from(
    new Set(
      text
        .split("|")
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
    ),
  );
}

/** true/false, yes/no, y/n, 1/0. Empty → null. Anything else → undefined. */
export function parseBool(text: string): boolean | null | undefined {
  const v = text.trim().toLowerCase();
  if (v === "") return null;
  if (["true", "yes", "y", "1"].includes(v)) return true;
  if (["false", "no", "n", "0"].includes(v)) return false;
  return undefined;
}

export function parseUrls(text: string): string[] {
  return Array.from(
    new Set(
      text
        .split("|")
        .map((u) => u.trim())
        .filter(Boolean),
    ),
  );
}

/** "In stock", "in-stock", "IN_STOCK" → "in_stock". */
export function normalizeChoice(text: string): string {
  return text
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
}

// ─── rows ────────────────────────────────────────────────────────────────────

export type ImportContext = {
  categories: { id: string; slug: string }[];
  suppliers: { id: string; name: string }[];
  /** Existing products by upper-case SKU, as export rows (strings). */
  existing: Record<string, { id: string; slug: string; row: CsvRow }>;
};

export type CellError = { column: CsvColumn | "row"; message: string };

/** The database fields a CSV row sets. Slug and SEO fields are never changed by an import. */
export type ImportValues = Omit<ProductValues, "slug" | "seo_title" | "seo_description">;

export type ValidRow = {
  ok: true;
  rowNumber: number;
  sku: string;
  action: "create" | "update" | "unchanged";
  /** CSV columns whose value changed (updates only). */
  changes: CsvColumn[];
  name: string;
  values: ImportValues;
  slug: string;
  imageUrls: string[];
  newImageUrls: string[];
  supplier: { supplier_id: string; cost_ngn: number } | null;
};
export type InvalidRow = { ok: false; rowNumber: number; sku: string; errors: CellError[] };
export type RowResult = ValidRow | InvalidRow;

const FIELD_COLUMN: Record<string, CsvColumn> = {
  name: "name",
  slug: "name",
  sku: "sku",
  category_id: "category",
  brand: "brand",
  short_description: "short_description",
  description: "description",
  specs: "specs",
  tags: "tags",
  price_ngn: "price_ngn",
  compare_at_price_ngn: "compare_at_price_ngn",
  availability: "availability",
  stock_qty: "stock_qty",
  lead_time_days: "lead_time_days",
  is_featured: "featured",
  status: "status",
};

/** Turn a CSV row into product values. `row` already has any existing values merged in. */
function parseRow(row: CsvRow, ctx: ImportContext, slug: string) {
  const errors: CellError[] = [];
  const cell = (c: CsvColumn) => cleanCell(row[c]);

  const categoryText = cell("category").toLowerCase();
  const category = ctx.categories.find((c) => c.slug === categoryText);
  if (categoryText && !category) {
    const options = ctx.categories.map((c) => c.slug).join(", ");
    errors.push({
      column: "category",
      message: `'${cell("category")}' does not exist. Use one of: ${options}.`,
    });
  }

  const { specs, bad } = parseSpecs(cell("specs"));
  if (bad.length)
    errors.push({ column: "specs", message: `Write each spec as Key: value — check "${bad[0]}".` });

  const featured = parseBool(cell("featured"));
  if (featured === undefined)
    errors.push({ column: "featured", message: `Use true or false, not '${cell("featured")}'.` });

  const input = {
    name: cell("name"),
    slug,
    sku: cell("sku"),
    category_id: category?.id ?? (categoryText ? "00000000-0000-0000-0000-000000000000" : ""),
    brand: cell("brand"),
    short_description: cell("short_description"),
    description: cell("description"),
    specs,
    tags: parseTags(cell("tags")).join(", "),
    price_ngn: cell("price_ngn"),
    compare_at_price_ngn: cell("compare_at_price_ngn"),
    availability: normalizeChoice(cell("availability")),
    stock_qty: cell("stock_qty").replace(/,/g, ""),
    lead_time_days: cell("lead_time_days"),
    is_featured: featured ?? false,
    status: normalizeChoice(cell("status")) || "draft",
    seo_title: "",
    seo_description: "",
  };

  const parsed = productSchema.safeParse(input);
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const column = FIELD_COLUMN[String(issue.path[0])] ?? "row";
      if (column === "category" && errors.some((e) => e.column === "category")) continue;
      let message = issue.message;
      if (column === "category") message = "Add the category web address, e.g. power-charging.";
      if (column === "availability") message = "Use in_stock, limited_stock, on_order or out_of_stock.";
      if (column === "status") message = "Use draft, published or archived.";
      if (!errors.some((e) => e.column === column)) errors.push({ column, message });
    }
  }

  // Supplier columns (owner only; ignored when both are empty).
  let supplier: ValidRow["supplier"] = null;
  const supplierName = cell("supplier");
  const costText = cell("supplier_cost_ngn");
  if (supplierName || costText) {
    const found = ctx.suppliers.find((s) => s.name.trim().toLowerCase() === supplierName.toLowerCase());
    const cost = parseNaira(costText);
    if (!supplierName) errors.push({ column: "supplier", message: "Add the supplier's name for this cost." });
    else if (!found)
      errors.push({
        column: "supplier",
        message: `'${supplierName}' isn't in Suppliers. Add it there first.`,
      });
    if (cost === null)
      errors.push({ column: "supplier_cost_ngn", message: "Add what this supplier charges." });
    else if (Number.isNaN(cost))
      errors.push({ column: "supplier_cost_ngn", message: "Use whole naira, e.g. 36000." });
    if (found && cost !== null && !Number.isNaN(cost)) supplier = { supplier_id: found.id, cost_ngn: cost };
  }

  const urls = parseUrls(cell("image_urls"));
  if (urls.length > 12) errors.push({ column: "image_urls", message: "Up to 12 photos per product." });

  return { errors, values: parsed.success ? parsed.data : null, supplier, urls };
}

function stripForImport(v: ProductValues): ImportValues {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { slug, seo_title, seo_description, ...rest } = v;
  return rest;
}

/** Compare two value sets column by column. */
function changedColumns(a: ImportValues, b: ImportValues): CsvColumn[] {
  const out = new Set<CsvColumn>();
  for (const key of Object.keys(a) as (keyof ImportValues)[]) {
    if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) out.add(FIELD_COLUMN[key] ?? "name");
  }
  return [...out];
}

/**
 * Check one CSV row. Only the columns present in the file are applied to existing products;
 * everything else keeps its current value. `rowNumber` is the spreadsheet row (header = 1).
 */
export function validateRow(
  raw: CsvRow,
  rowNumber: number,
  ctx: ImportContext,
  present: CsvColumn[],
): RowResult {
  const sku = cleanCell(raw.sku).toUpperCase();
  if (!sku)
    return { ok: false, rowNumber, sku: "", errors: [{ column: "sku", message: "Every row needs a SKU." }] };

  const existing = ctx.existing[sku];
  const row: CsvRow = existing ? { ...existing.row } : {};
  for (const c of present) row[c] = raw[c] ?? "";
  row.sku = sku;
  // Empty status on an existing product keeps the current one.
  if (existing && cleanCell(raw.status) === "") row.status = existing.row.status;

  const slug = existing?.slug ?? (slugify(cleanCell(row.name)) || slugify(sku));
  const result = parseRow(row, ctx, slug);
  // Links the product already has are fine as they are; new links must be full web addresses.
  const known = new Set(parseUrls(cleanCell(existing?.row.image_urls)));
  const badUrl = result.urls.find((u) => !known.has(u) && !/^https?:\/\/\S+$/i.test(u));
  if (badUrl)
    result.errors.push({ column: "image_urls", message: `'${badUrl.slice(0, 60)}' isn't a web link.` });
  if (result.errors.length || !result.values) {
    return {
      ok: false,
      rowNumber,
      sku,
      errors: result.errors.length ? result.errors : [{ column: "row", message: "Check this row." }],
    };
  }
  const values = stripForImport(result.values);

  if (!existing) {
    return {
      ok: true,
      rowNumber,
      sku,
      action: "create",
      changes: [],
      name: values.name,
      values,
      slug,
      imageUrls: result.urls,
      newImageUrls: result.urls,
      supplier: result.supplier,
    };
  }

  const before = parseRow(existing.row, ctx, existing.slug);
  const changes = before.values
    ? changedColumns(stripForImport(before.values), values)
    : (["name"] as CsvColumn[]);
  const newImageUrls = result.urls.filter((u) => !known.has(u));
  if (newImageUrls.length) changes.push("image_urls");
  const supplierBefore = before.supplier ? `${before.supplier.supplier_id}:${before.supplier.cost_ngn}` : "";
  const supplierAfter = result.supplier ? `${result.supplier.supplier_id}:${result.supplier.cost_ngn}` : "";
  if (result.supplier && supplierBefore !== supplierAfter) changes.push("supplier");

  return {
    ok: true,
    rowNumber,
    sku,
    action: changes.length ? "update" : "unchanged",
    changes,
    name: values.name,
    values,
    slug,
    imageUrls: result.urls,
    newImageUrls,
    supplier: result.supplier,
  };
}

/** Check a whole file: per-row results plus duplicate SKUs. */
export function validateRows(rows: CsvRow[], ctx: ImportContext, present: CsvColumn[]): RowResult[] {
  const seen = new Map<string, number>();
  return rows.map((raw, i) => {
    const rowNumber = i + 2;
    const sku = cleanCell(raw.sku).toUpperCase();
    if (sku && seen.has(sku)) {
      return {
        ok: false,
        rowNumber,
        sku,
        errors: [{ column: "sku", message: `Same SKU as row ${seen.get(sku)}.` }],
      };
    }
    if (sku) seen.set(sku, rowNumber);
    return validateRow(raw, rowNumber, ctx, present);
  });
}

/** Which known columns a file has, and which headers we don't recognise. */
export function readHeader(fields: string[]): { present: CsvColumn[]; unknown: string[] } {
  const present: CsvColumn[] = [];
  const unknown: string[] = [];
  for (const f of fields) {
    const name = f.trim().toLowerCase();
    if ((CSV_COLUMNS as readonly string[]).includes(name)) present.push(name as CsvColumn);
    else if (name) unknown.push(f.trim());
  }
  return { present, unknown };
}

// ─── export ──────────────────────────────────────────────────────────────────

export type ExportProduct = {
  sku: string;
  name: string;
  categorySlug: string;
  price_ngn: number;
  compare_at_price_ngn: number | null;
  availability: string;
  stock_qty: number | null;
  lead_time_days: number | null;
  status: string;
  is_featured: boolean;
  brand: string | null;
  short_description: string | null;
  description: string | null;
  specs: { key: string; value: string }[] | null;
  tags: string[] | null;
  imageUrls: string[];
  supplier: { name: string; cost_ngn: number } | null;
};

export function productToRow(p: ExportProduct, owner: boolean): CsvRow {
  const row: CsvRow = {
    sku: p.sku,
    name: p.name,
    category: p.categorySlug,
    price_ngn: String(p.price_ngn),
    compare_at_price_ngn: p.compare_at_price_ngn === null ? "" : String(p.compare_at_price_ngn),
    availability: p.availability,
    stock_qty: p.stock_qty === null ? "" : String(p.stock_qty),
    lead_time_days: p.lead_time_days === null ? "" : String(p.lead_time_days),
    status: p.status,
    featured: p.is_featured ? "true" : "false",
    brand: p.brand ?? "",
    short_description: p.short_description ?? "",
    description: p.description ?? "",
    specs: formatSpecs(p.specs),
    tags: (p.tags ?? []).join("|"),
    image_urls: p.imageUrls.join("|"),
  };
  if (owner) {
    row.supplier = p.supplier?.name ?? "";
    row.supplier_cost_ngn = p.supplier ? String(p.supplier.cost_ngn) : "";
  }
  return row;
}

export function exportColumns(owner: boolean): CsvColumn[] {
  return CSV_COLUMNS.filter((c) => owner || !OWNER_COLUMNS.includes(c));
}
