"use server";

import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { fromDb, type ActionResult } from "../action-result";

/** Take someone off the newsletter list, for example when they ask to unsubscribe. */
export async function removeSubscriber(subscriberId: string): Promise<ActionResult> {
  await requireOwner();
  if (!z.uuid().safeParse(subscriberId).success) return { ok: false, message: "Unknown subscriber." };
  const db = await createClient();
  const { error } = await db.from("newsletter_subscribers").delete().eq("id", subscriberId);
  if (error) return fromDb(error, "the subscriber");
  return { ok: true, message: "Removed from the list." };
}
