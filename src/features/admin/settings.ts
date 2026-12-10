import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { AdminRole } from "@/lib/auth";

/* Reads for the owner's settings pages. Call after requireOwner(). */

export type StoreSettings = {
  store_name: string;
  whatsapp_number: string | null;
  bank_name: string | null;
  account_name: string | null;
  account_number: string | null;
  announcement: string | null;
  delivery_note: string | null;
  socials: Record<string, string>;
};

export async function getStoreSettings(): Promise<StoreSettings> {
  const db = await createClient();
  const { data, error } = await db
    .from("settings")
    .select(
      "store_name, whatsapp_number, bank_name, account_name, account_number, announcement, delivery_note, socials",
    )
    .eq("id", true)
    .single();
  if (error) throw new Error(`settings: ${error.message}`);
  return { ...(data as StoreSettings), socials: (data.socials ?? {}) as Record<string, string> };
}

export type AdminListRow = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  lastSignIn: string | null;
  addedAt: string;
};

export async function listAdmins(): Promise<AdminListRow[]> {
  const db = await createClient();
  const [{ data: profiles, error }, users] = await Promise.all([
    db.from("profiles").select("id, full_name, role, created_at").order("created_at"),
    createAdminClient().auth.admin.listUsers({ perPage: 1000 }),
  ]);
  if (error) throw new Error(`admins: ${error.message}`);
  const byId = new Map((users.data?.users ?? []).map((u) => [u.id, u]));
  return (profiles ?? []).map((p) => {
    const u = byId.get(p.id);
    return {
      id: p.id,
      name: p.full_name?.trim() || u?.email || "Admin",
      email: u?.email ?? "",
      role: p.role as AdminRole,
      lastSignIn: u?.last_sign_in_at ?? null,
      addedAt: p.created_at,
    };
  });
}

export async function listPages() {
  const db = await createClient();
  const { data, error } = await db.from("pages").select("slug, title, body, updated_at").order("slug");
  if (error) throw new Error(`pages: ${error.message}`);
  return data as { slug: string; title: string; body: string; updated_at: string }[];
}
