"use server";

import { updateTag } from "next/cache";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { fromDb, fromZod, type ActionResult } from "../action-result";
import { categorySchema } from "../schemas";

function refresh() {
  updateTag("categories");
  updateTag("products");
}

export async function saveCategory(id: string | null, input: unknown): Promise<ActionResult<{ id: string }>> {
  await requireOwner();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return fromZod(parsed.error);
  const db = await createClient();

  if (id) {
    const { error } = await db.from("categories").update(parsed.data).eq("id", id);
    if (error) return fromDb(error, "the category");
    refresh();
    return { ok: true, message: "Category saved.", data: { id } };
  }

  const { data: last } = await db
    .from("categories")
    .select("sort_order")
    .order("sort_order", { ascending: false })
    .limit(1);
  const sort_order = ((last?.[0] as { sort_order: number } | undefined)?.sort_order ?? 0) + 10;
  const { data, error } = await db
    .from("categories")
    .insert({ ...parsed.data, sort_order })
    .select("id")
    .single();
  if (error) return fromDb(error, "the category");
  refresh();
  return { ok: true, message: "Category created.", data: { id: (data as { id: string }).id } };
}

/** Swap a category with its neighbour above or below. */
export async function moveCategory(id: string, direction: "up" | "down"): Promise<ActionResult> {
  await requireOwner();
  const db = await createClient();
  const { data } = await db.from("categories").select("id, sort_order").order("sort_order").order("name");
  const rows = (data ?? []) as { id: string; sort_order: number }[];
  const i = rows.findIndex((r) => r.id === id);
  const j = direction === "up" ? i - 1 : i + 1;
  if (i < 0 || j < 0 || j >= rows.length) return { ok: true };

  // Renumber everything in steps of 10 with the two swapped, so ties can't get stuck.
  [rows[i], rows[j]] = [rows[j], rows[i]];
  const changes = rows
    .map((r, index) => ({ id: r.id, sort_order: (index + 1) * 10, before: r.sort_order }))
    .filter((r) => r.sort_order !== r.before);
  for (const c of changes) {
    const { error } = await db.from("categories").update({ sort_order: c.sort_order }).eq("id", c.id);
    if (error) return fromDb(error, "the order");
  }
  refresh();
  return { ok: true };
}

export async function deleteCategory(id: string): Promise<ActionResult> {
  await requireOwner();
  const db = await createClient();
  const { error } = await db.from("categories").delete().eq("id", id);
  if (error) {
    if (error.code === "23503") {
      return {
        ok: false,
        message: "Move or delete this category's products first, or hide the category instead.",
      };
    }
    return fromDb(error, "the category");
  }
  refresh();
  return { ok: true, message: "Category deleted." };
}
