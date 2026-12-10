"use server";

import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { fromDb, fromZod, type ActionResult } from "../action-result";
import { productSupplierSchema, supplierSchema } from "../schemas";

const id = z.uuid();

export async function saveSupplier(
  supplierId: string | null,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  const parsed = supplierSchema.safeParse(input);
  if (!parsed.success) return fromZod(parsed.error);
  const db = await createClient();

  if (supplierId) {
    if (!id.safeParse(supplierId).success) return { ok: false, message: "Unknown supplier." };
    const { error } = await db.from("suppliers").update(parsed.data).eq("id", supplierId);
    if (error) return fromDb(error, "the supplier");
    return { ok: true, message: "Supplier saved.", data: { id: supplierId } };
  }
  const { data, error } = await db.from("suppliers").insert(parsed.data).select("id").single();
  if (error) return fromDb(error, "the supplier");
  return { ok: true, message: "Supplier added.", data: { id: (data as { id: string }).id } };
}

export async function deleteSupplier(supplierId: string): Promise<ActionResult> {
  await requireOwner();
  if (!id.safeParse(supplierId).success) return { ok: false, message: "Unknown supplier." };
  const db = await createClient();
  const { error } = await db.from("suppliers").delete().eq("id", supplierId);
  if (error) return fromDb(error, "the supplier");
  return { ok: true, message: "Supplier deleted." };
}

/** Add or update what a supplier charges for a product. */
export async function saveProductSupplier(productId: string, input: unknown): Promise<ActionResult> {
  await requireOwner();
  if (!id.safeParse(productId).success) return { ok: false, message: "Unknown product." };
  const parsed = productSupplierSchema.safeParse(input);
  if (!parsed.success) return fromZod(parsed.error);
  const db = await createClient();

  if (parsed.data.is_preferred) {
    // Only one preferred supplier per product (unique index): clear the others first.
    const { error } = await db
      .from("product_suppliers")
      .update({ is_preferred: false })
      .eq("product_id", productId)
      .neq("supplier_id", parsed.data.supplier_id)
      .eq("is_preferred", true);
    if (error) return fromDb(error, "the preferred supplier");
  }

  const { error } = await db
    .from("product_suppliers")
    .upsert({ product_id: productId, ...parsed.data }, { onConflict: "product_id,supplier_id" });
  if (error) return fromDb(error, "the cost");
  return { ok: true, message: "Cost saved." };
}

export async function removeProductSupplier(productId: string, supplierId: string): Promise<ActionResult> {
  await requireOwner();
  if (!id.safeParse(productId).success || !id.safeParse(supplierId).success)
    return { ok: false, message: "Unknown supplier." };
  const db = await createClient();
  const { error } = await db
    .from("product_suppliers")
    .delete()
    .eq("product_id", productId)
    .eq("supplier_id", supplierId);
  if (error) return fromDb(error, "the supplier link");
  return { ok: true, message: "Supplier removed from this product." };
}
