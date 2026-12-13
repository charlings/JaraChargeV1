import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Subscriber } from "./newsletter-stats";

export type { Subscriber } from "./newsletter-stats";

/** Everyone on the newsletter list, newest first. RLS lets only the owner read it. */
export async function listSubscribers(q?: string): Promise<Subscriber[]> {
  const db = await createClient();
  let query = db
    .from("newsletter_subscribers")
    .select("id, email, source, created_at")
    .order("created_at", { ascending: false });
  const text = q
    ?.trim()
    .toLowerCase()
    .replace(/[,()%*\\]/g, "")
    .trim();
  if (text) query = query.ilike("email", `%${text}%`);
  const { data, error } = await query;
  if (error) throw new Error(`newsletter: ${error.message}`);
  return (data ?? []) as Subscriber[];
}
