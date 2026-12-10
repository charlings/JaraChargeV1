"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { fromDb } from "../action-result";
import { CSV_COLUMNS, validateRow, type CsvColumn, type CsvRow } from "../csv";
import { loadImportContext } from "../csv-server";
import { fetchAsWebp } from "../remote-image";

export type ImportRowOutcome = {
  rowNumber: number;
  sku: string;
  status: "created" | "updated" | "unchanged" | "failed";
  message?: string;
  productId?: string;
  name?: string;
  newImageUrls?: string[];
};

const rowsSchema = z.object({
  rows: z
    .array(
      z.object({ rowNumber: z.number().int().min(2), row: z.record(z.string(), z.string().max(20_000)) }),
    )
    .min(1)
    .max(50),
  present: z.array(z.enum(CSV_COLUMNS)).min(1),
});

/**
 * Write up to 50 rows. Each row is checked again here against the current database (the browser
 * preview could be out of date). A failing row doesn't stop the others.
 */
export async function importBatch(
  input: unknown,
): Promise<{ ok: true; outcomes: ImportRowOutcome[] } | { ok: false; message: string }> {
  await requireOwner();
  const parsed = rowsSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: "That batch isn't in the expected format." };
  const { rows, present } = parsed.data;

  const skus = rows
    .map((r) =>
      String(r.row.sku ?? "")
        .trim()
        .toUpperCase(),
    )
    .filter(Boolean);
  const ctx = await loadImportContext(true, skus);
  const db = await createClient();
  const today = new Date().toISOString().slice(0, 10);
  const outcomes: ImportRowOutcome[] = [];

  for (const { rowNumber, row } of rows) {
    const result = validateRow(row as CsvRow, rowNumber, ctx, present as CsvColumn[]);
    if (!result.ok) {
      outcomes.push({
        rowNumber: result.rowNumber,
        sku: result.sku,
        status: "failed",
        message: result.errors.map((e) => `${e.column}: ${e.message}`).join(" "),
      });
      continue;
    }
    if (result.action === "unchanged") {
      outcomes.push({ rowNumber: result.rowNumber, sku: result.sku, status: "unchanged" });
      continue;
    }

    let productId = ctx.existing[result.sku]?.id;
    if (result.action === "create") {
      // A new product's web address comes from its name; add -2, -3… if it's taken.
      let error = null;
      for (let n = 1; n <= 20; n++) {
        const slug = n === 1 ? result.slug : `${result.slug.slice(0, 76)}-${n}`;
        const res = await db
          .from("products")
          .insert({ ...result.values, slug })
          .select("id")
          .single();
        error = res.error;
        if (!error) {
          productId = (res.data as { id: string }).id;
          break;
        }
        if (!(error.code === "23505" && /_slug_key/.test(error.message))) break;
      }
      if (error || !productId) {
        outcomes.push({
          rowNumber: result.rowNumber,
          sku: result.sku,
          status: "failed",
          message: fromDb(error ?? {}, "this product").message,
        });
        continue;
      }
    } else {
      const { error } = await db.from("products").update(result.values).eq("id", productId!);
      if (error) {
        outcomes.push({
          rowNumber: result.rowNumber,
          sku: result.sku,
          status: "failed",
          message: fromDb(error, "this product").message,
        });
        continue;
      }
    }

    // The supplier in the file becomes the preferred one, at the cost given.
    if (result.supplier && present.includes("supplier")) {
      await db
        .from("product_suppliers")
        .update({ is_preferred: false })
        .eq("product_id", productId!)
        .neq("supplier_id", result.supplier.supplier_id)
        .eq("is_preferred", true);
      const { error } = await db
        .from("product_suppliers")
        .upsert(
          { product_id: productId!, ...result.supplier, is_preferred: true, last_quoted_at: today },
          { onConflict: "product_id,supplier_id" },
        );
      if (error) {
        outcomes.push({
          rowNumber: result.rowNumber,
          sku: result.sku,
          status: "failed",
          productId,
          message: `Saved, but the supplier cost wasn't: ${fromDb(error, "the cost").message}`,
        });
        continue;
      }
    }

    outcomes.push({
      rowNumber: result.rowNumber,
      sku: result.sku,
      status: result.action === "create" ? "created" : "updated",
      productId,
      name: result.name,
      newImageUrls: result.newImageUrls,
    });
  }

  if (outcomes.some((o) => o.status === "created" || o.status === "updated")) {
    updateTag("products");
    updateTag("bundles");
  }
  return { ok: true, outcomes };
}

/**
 * Download a product's new photo links, store them as WebP and add them after its current photos.
 * Called once per product so no single request runs too long. Failures are listed, not fatal.
 */
export async function importProductImages(
  productId: string,
  urls: string[],
): Promise<{ added: number; failed: { url: string; reason: string }[] }> {
  await requireOwner();
  if (!z.uuid().safeParse(productId).success)
    return { added: 0, failed: urls.map((url) => ({ url, reason: "Unknown product." })) };
  const db = await createClient();
  const { data } = await db
    .from("product_images")
    .select("sort_order, is_primary")
    .eq("product_id", productId)
    .order("sort_order");
  const current = (data ?? []) as { sort_order: number; is_primary: boolean }[];
  const { data: product } = await db.from("products").select("name").eq("id", productId).single();
  const alt = ((product as { name: string } | null)?.name ?? "Product photo").slice(0, 160);

  let sort = current.at(-1)?.sort_order ?? 0;
  let hasPrimary = current.some((c) => c.is_primary);
  let added = 0;
  const failed: { url: string; reason: string }[] = [];

  for (const url of urls.slice(0, Math.max(0, 12 - current.length))) {
    try {
      const webp = await fetchAsWebp(url);
      const path = `products/${productId}/${crypto.randomUUID()}.webp`;
      const up = await db.storage
        .from("product-images")
        .upload(path, webp, { contentType: "image/webp", cacheControl: "31536000" });
      if (up.error) throw new Error("Couldn't store the photo.");
      sort += 10;
      const { error } = await db.from("product_images").insert({
        product_id: productId,
        storage_path: path,
        alt,
        sort_order: sort,
        is_primary: !hasPrimary,
      });
      if (error) {
        await db.storage.from("product-images").remove([path]);
        throw new Error("Couldn't save the photo.");
      }
      hasPrimary = true;
      added++;
    } catch (e) {
      failed.push({ url, reason: e instanceof Error ? e.message : "Failed." });
    }
  }
  if (urls.length > 12 - current.length) {
    for (const url of urls.slice(Math.max(0, 12 - current.length)))
      failed.push({ url, reason: "Already 12 photos." });
  }
  if (added) updateTag("products");
  return { added, failed };
}
