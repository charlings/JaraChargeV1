import "server-only";
import Papa from "papaparse";
import { resolveImageUrl } from "@/features/catalog/types";
import { createClient } from "@/lib/supabase/server";
import { exportColumns, productToRow, type CsvRow, type ExportProduct, type ImportContext } from "./csv";

type Row = Omit<ExportProduct, "categorySlug" | "imageUrls" | "supplier"> & {
  id: string;
  slug: string;
  category: { slug: string } | null;
  images: { storage_path: string; sort_order: number; is_primary: boolean }[];
  product_suppliers?: { cost_ngn: number; is_preferred: boolean; supplier: { name: string } | null }[];
};

/** Products as CSV rows. Staff get no supplier columns (and RLS returns no cost rows to them anyway). */
export async function loadExportRows(owner: boolean, skus?: string[]) {
  const db = await createClient();
  const select = [
    "id, slug, sku, name, price_ngn, compare_at_price_ngn, availability, stock_qty, lead_time_days, status, is_featured, brand, short_description, description, specs, tags",
    "category:categories(slug)",
    "images:product_images(storage_path, sort_order, is_primary)",
    owner ? "product_suppliers(cost_ngn, is_preferred, supplier:suppliers(name))" : "",
  ]
    .filter(Boolean)
    .join(", ");
  let query = db.from("products").select(select).order("sku");
  if (skus) query = query.in("sku", skus.length ? skus : ["-"]);
  const { data, error } = await query;
  if (error) throw new Error(`export: ${error.message}`);

  return (data as unknown as Row[]).map((p) => {
    const images = [...p.images].sort(
      (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order,
    );
    const links = p.product_suppliers ?? [];
    const preferred = links.find((l) => l.is_preferred) ?? links[0];
    const product: ExportProduct = {
      ...p,
      categorySlug: p.category?.slug ?? "",
      imageUrls: images.map((i) => resolveImageUrl(i.storage_path)).filter((u): u is string => Boolean(u)),
      supplier: preferred?.supplier ? { name: preferred.supplier.name, cost_ngn: preferred.cost_ngn } : null,
    };
    return { id: p.id, slug: p.slug, sku: p.sku, row: productToRow(product, owner) };
  });
}

/** Categories, suppliers and current products, for checking an import. */
export async function loadImportContext(owner: boolean, skus?: string[]): Promise<ImportContext> {
  const db = await createClient();
  const [{ data: categories }, { data: suppliers }, rows] = await Promise.all([
    db.from("categories").select("id, slug").order("sort_order"),
    owner ? db.from("suppliers").select("id, name").eq("is_active", true) : Promise.resolve({ data: [] }),
    loadExportRows(owner, skus),
  ]);
  const existing: ImportContext["existing"] = {};
  for (const r of rows) existing[r.sku.toUpperCase()] = { id: r.id, slug: r.slug, row: r.row };
  return {
    categories: (categories ?? []) as { id: string; slug: string }[],
    suppliers: (suppliers ?? []) as { id: string; name: string }[],
    existing,
  };
}

/** CSV text with a BOM so Excel reads ₦ and accents correctly. Cells that look like formulas are escaped. */
export function toCsv(owner: boolean, rows: CsvRow[]): string {
  const fields = exportColumns(owner);
  return (
    "﻿" +
    Papa.unparse(
      { fields, data: rows.map((r) => fields.map((f) => r[f] ?? "")) },
      { escapeFormulae: true, newline: "\r\n" },
    )
  );
}

export function csvResponse(body: string, filename: string) {
  return new Response(body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`,
      "cache-control": "no-store",
    },
  });
}
