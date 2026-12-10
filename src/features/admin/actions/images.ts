"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { fromDb, type ActionResult } from "../action-result";

const BUCKET = "product-images";
const id = z.uuid();
const path = z.string().regex(/^products\/[0-9a-f-]{36}\/[0-9a-f-]{36}\.webp$/, "Bad image path.");

type ImageRow = { id: string; storage_path: string; sort_order: number; is_primary: boolean };

async function imagesOf(productId: string) {
  const db = await createClient();
  const { data } = await db
    .from("product_images")
    .select("id, storage_path, sort_order, is_primary")
    .eq("product_id", productId)
    .order("sort_order");
  return { db, rows: (data ?? []) as ImageRow[] };
}

function refresh() {
  updateTag("products");
}

/** Record a photo that the browser already uploaded to Storage. The first photo becomes the main one. */
export async function addProductImage(
  productId: string,
  storagePath: string,
  alt: string,
): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  if (
    !id.safeParse(productId).success ||
    !path.safeParse(storagePath).success ||
    !storagePath.includes(productId)
  ) {
    return { ok: false, message: "That upload doesn't belong to this product." };
  }
  const { db, rows } = await imagesOf(productId);
  if (rows.length >= 12) return { ok: false, message: "Up to 12 photos per product." };
  const { data, error } = await db
    .from("product_images")
    .insert({
      product_id: productId,
      storage_path: storagePath,
      alt: alt.trim().slice(0, 160),
      sort_order: (rows.at(-1)?.sort_order ?? 0) + 10,
      is_primary: rows.length === 0,
    })
    .select("id")
    .single();
  if (error) {
    await db.storage.from(BUCKET).remove([storagePath]);
    return fromDb(error, "the photo");
  }
  refresh();
  return { ok: true, data: { id: (data as { id: string }).id } };
}

export async function updateImageAlt(imageId: string, alt: string): Promise<ActionResult> {
  await requireOwner();
  if (!id.safeParse(imageId).success) return { ok: false, message: "Unknown photo." };
  const text = alt.trim();
  if (text.length < 3) return { ok: false, message: "Describe the photo in a few words." };
  const db = await createClient();
  const { error } = await db
    .from("product_images")
    .update({ alt: text.slice(0, 160) })
    .eq("id", imageId);
  if (error) return fromDb(error, "the description");
  refresh();
  return { ok: true };
}

export async function setPrimaryImage(productId: string, imageId: string): Promise<ActionResult> {
  await requireOwner();
  if (!id.safeParse(productId).success || !id.safeParse(imageId).success)
    return { ok: false, message: "Unknown photo." };
  const db = await createClient();
  // One primary per product (unique index): clear the old one first.
  const { error: e1 } = await db
    .from("product_images")
    .update({ is_primary: false })
    .eq("product_id", productId)
    .eq("is_primary", true);
  if (e1) return fromDb(e1, "the main photo");
  const { error } = await db
    .from("product_images")
    .update({ is_primary: true })
    .eq("id", imageId)
    .eq("product_id", productId);
  if (error) return fromDb(error, "the main photo");
  refresh();
  return { ok: true, message: "Main photo set." };
}

export async function reorderImages(productId: string, orderedIds: string[]): Promise<ActionResult> {
  await requireOwner();
  if (!id.safeParse(productId).success) return { ok: false, message: "Unknown product." };
  const { db, rows } = await imagesOf(productId);
  const known = new Set(rows.map((r) => r.id));
  if (orderedIds.length !== rows.length || !orderedIds.every((x) => known.has(x))) {
    return { ok: false, message: "The photos changed. Refresh and try again." };
  }
  for (const [i, imageId] of orderedIds.entries()) {
    const sort_order = (i + 1) * 10;
    if (rows.find((r) => r.id === imageId)?.sort_order === sort_order) continue;
    const { error } = await db.from("product_images").update({ sort_order }).eq("id", imageId);
    if (error) return fromDb(error, "the order");
  }
  refresh();
  return { ok: true };
}

/** Delete the row and the file. If the main photo goes, the next one takes its place. */
export async function deleteProductImage(productId: string, imageId: string): Promise<ActionResult> {
  await requireOwner();
  if (!id.safeParse(productId).success || !id.safeParse(imageId).success)
    return { ok: false, message: "Unknown photo." };
  const { db, rows } = await imagesOf(productId);
  const image = rows.find((r) => r.id === imageId);
  if (!image) return { ok: true };

  const { error } = await db.from("product_images").delete().eq("id", imageId);
  if (error) return fromDb(error, "the photo");
  await db.storage.from(BUCKET).remove([image.storage_path]);

  const next = rows.find((r) => r.id !== imageId);
  if (image.is_primary && next) {
    await db.from("product_images").update({ is_primary: true }).eq("id", next.id);
  }
  refresh();
  return { ok: true, message: "Photo deleted." };
}
