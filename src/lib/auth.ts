import "server-only";
import { cache } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type AdminRole = "owner" | "staff";

export type AdminUser = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
};

type Profile = { full_name: string | null; role: AdminRole };

/**
 * The signed-in user and their admin profile, read once per request.
 * Checks the session with the Auth server (getUser), not just the cookie.
 */
export const getSession = cache(async (): Promise<{ user: User | null; profile: Profile | null }> => {
  if (!hasSupabaseEnv()) return { user: null, profile: null };

  // Session checks read the clock (token expiry), so they must run per request, never at prerender.
  await io();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { user: null, profile: null };

  // RLS lets a user read only their own profile row.
  const { data } = await supabase.from("profiles").select("full_name, role").eq("id", user.id).maybeSingle();
  return { user, profile: (data as Profile | null) ?? null };
});

/** Any signed-in user (profile not required). Used by the password update page. */
export async function requireUser(): Promise<User> {
  const { user } = await getSession();
  if (!user) redirect("/admin/login");
  return user;
}

/** Owner or staff. Call at the top of every admin page and admin Server Action. */
export async function requireAdmin(): Promise<AdminUser> {
  const { user, profile } = await getSession();
  if (!user) redirect("/admin/login");
  if (!profile) redirect("/admin/no-access");

  return {
    id: user.id,
    email: user.email ?? "",
    name: profile.full_name?.trim() || user.email || "Admin",
    role: profile.role,
  };
}

/** Owner only: suppliers, costs, reports, settings. */
export async function requireOwner(): Promise<AdminUser> {
  const admin = await requireAdmin();
  if (admin.role !== "owner") redirect("/admin/no-access?reason=owner");
  return admin;
}
