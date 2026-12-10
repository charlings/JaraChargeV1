"use server";

import { updateTag } from "next/cache";
import { requireAdmin, requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { fromDb, fromZod, type ActionResult } from "../action-result";
import { AVAILABILITY, inventorySchema, productSchema } from "../schemas";

function refresh() {
  updateTag("products");
  updateTag("bundles");
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function saveProduct(id: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return fromZod(parsed.error);
  const db = await createClient();

  if (id) {
    if (!UUID.test(id)) return { ok: false, message: "Unknown product." };
    const { error } = await db.from("products").update(parsed.data).eq("id", id);
    if (error) return fromDb(error, "the product");
    refresh();
    return { ok: true, message: "Product saved.", data: { id } };
  }

  const { data, error } = await db.from("products").insert(parsed.data).select("id").single();
  if (error) return fromDb(error, "the product");
  refresh();
  return {
    ok: true,
    message: "Product created. Add photos below.",
    data: { id: (data as { id: string }).id },
  };
}

/** Copy a product as a new draft (photos and supplier costs are not copied). */
export async function duplicateProduct(id: string): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  if (!UUID.test(id)) return { ok: false, message: "Unknown product." };
  const db = await createClient();
  const { data: source } = await db
    .from("products")
    .select(
      "sku, name, slug, category_id, brand, short_description, description, specs, tags, price_ngn, compare_at_price_ngn, availability, stock_qty, lead_time_days, seo_title, seo_description",
    )
    .eq("id", id)
    .maybeSingle();
  if (!source) return { ok: false, message: "Unknown product." };
  const p = source as Record<string, unknown> & { sku: string; name: string; slug: string };

  for (let n = 1; n <= 20; n++) {
    const suffix = n === 1 ? "copy" : `copy-${n}`;
    const copy = {
      ...p,
      name: `${p.name} (copy)`.slice(0, 160),
      slug: `${p.slug.slice(0, 80 - suffix.length - 1)}-${suffix}`,
      sku: `${p.sku.slice(0, 40 - suffix.length - 1)}-${suffix.toUpperCase()}`,
      status: "draft",
      is_featured: false,
    };
    const { data, error } = await db.from("products").insert(copy).select("id").single();
    if (!error) {
      refresh();
      return { ok: true, message: "Copy created as a draft.", data: { id: (data as { id: string }).id } };
    }
    if (error.code !== "23505") return fromDb(error, "the copy");
  }
  return { ok: false, message: "Couldn't find a free SKU for the copy. Rename the existing copies first." };
}

export async function setProductStatus(
  id: string,
  status: "draft" | "published" | "archived",
): Promise<ActionResult> {
  await requireOwner();
  if (!UUID.test(id) || !["draft", "published", "archived"].includes(status)) {
    return { ok: false, message: "Unknown product." };
  }
  const db = await createClient();
  const { error } = await db.from("products").update({ status }).eq("id", id);
  if (error) return fromDb(error, "the product");
  refresh();
  const messages = {
    draft: "Moved to drafts.",
    published: "Published.",
    archived: "Archived. It's hidden from the store.",
  };
  return { ok: true, message: messages[status] };
}

/** Availability, stock and lead time. Staff can do this; the database blocks every other field for them. */
export async function updateInventory(id: string, input: unknown): Promise<ActionResult> {
  await requireAdmin();
  if (!UUID.test(id)) return { ok: false, message: "Unknown product." };
  const parsed = inventorySchema.safeParse(input);
  if (!parsed.success) return fromZod(parsed.error);
  const db = await createClient();
  const { error } = await db.from("products").update(parsed.data).eq("id", id);
  if (error) return fromDb(error, "stock");
  refresh();
  return { ok: true, message: "Stock updated." };
}

export async function bulkSetAvailability(ids: string[], availability: string): Promise<ActionResult> {
  await requireAdmin();
  const valid = ids.filter((id) => UUID.test(id)).slice(0, 500);
  if (valid.length === 0) return { ok: false, message: "Select at least one product." };
  if (!(AVAILABILITY as readonly string[]).includes(availability))
    return { ok: false, message: "Choose an availability." };
  const db = await createClient();

  if (availability === "on_order") {
    // On-order items need a lead time; keep existing ones, give the rest 7 days.
    const { error: e1 } = await db
      .from("products")
      .update({ availability, lead_time_days: 7 })
      .in("id", valid)
      .is("lead_time_days", null);
    if (e1) return fromDb(e1, "availability");
  }
  const { error } = await db.from("products").update({ availability }).in("id", valid);
  if (error) return fromDb(error, "availability");
  refresh();
  return { ok: true, message: `Updated ${valid.length} product${valid.length === 1 ? "" : "s"}.` };
}
