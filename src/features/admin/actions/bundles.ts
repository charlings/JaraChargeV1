"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { fromDb, fromZod, type ActionResult } from "../action-result";
import { bundleSchema } from "../schemas";

const id = z.uuid();

function refresh() {
  updateTag("bundles");
}

export async function saveBundle(
  bundleId: string | null,
  input: unknown,
): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  const parsed = bundleSchema.safeParse(input);
  if (!parsed.success) return fromZod(parsed.error);
  const { items, ...fields } = parsed.data;
  const db = await createClient();

  let savedId = bundleId;
  if (bundleId) {
    if (!id.safeParse(bundleId).success) return { ok: false, message: "Unknown combo." };
    const { error } = await db.from("bundles").update(fields).eq("id", bundleId);
    if (error) return fromDb(error, "the combo");
  } else {
    // New combos start as drafts until their items are saved, then take the chosen status.
    const { data, error } = await db
      .from("bundles")
      .insert({ ...fields, status: "draft" })
      .select("id")
      .single();
    if (error) return fromDb(error, "the combo");
    savedId = (data as { id: string }).id;
  }

  const { error: itemsError } = await db.rpc("set_bundle_items", { p_bundle_id: savedId, p_items: items });
  if (itemsError) return fromDb(itemsError, "the combo's products");

  if (!bundleId && fields.status !== "draft") {
    const { error } = await db.from("bundles").update({ status: fields.status }).eq("id", savedId!);
    if (error) return fromDb(error, "the combo");
  }

  refresh();
  return { ok: true, message: bundleId ? "Combo saved." : "Combo created.", data: { id: savedId! } };
}

export async function deleteBundle(bundleId: string): Promise<ActionResult> {
  await requireOwner();
  if (!id.safeParse(bundleId).success) return { ok: false, message: "Unknown combo." };
  const db = await createClient();
  const { error } = await db.from("bundles").delete().eq("id", bundleId);
  if (error) return fromDb(error, "the combo");
  refresh();
  return { ok: true, message: "Combo deleted." };
}
