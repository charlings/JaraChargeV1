"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { requireOwner } from "@/lib/auth";
import { siteConfig } from "@/lib/site";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { fromDb, fromZod, type ActionResult } from "../action-result";
import { inviteSchema, pageSchema, storeSettingsSchema } from "../settings-schema";

/* Owner-only: store settings, policy pages and admin users. */

export async function saveStoreSettings(input: unknown): Promise<ActionResult> {
  await requireOwner();
  const parsed = storeSettingsSchema.safeParse(input);
  if (!parsed.success) return fromZod(parsed.error);
  const { socials, ...rest } = parsed.data;
  const db = await createClient();
  const { error } = await db
    .from("settings")
    .update({ ...rest, socials: Object.fromEntries(Object.entries(socials).filter(([, v]) => v)) })
    .eq("id", true);
  if (error) return fromDb(error, "the settings");
  // The store's announcement, contact page and footer read these through a cached query.
  updateTag("settings");
  return { ok: true, message: "Settings saved." };
}

export async function savePage(slug: string, input: unknown): Promise<ActionResult> {
  await requireOwner();
  const parsed = pageSchema.safeParse(input);
  if (!parsed.success) return fromZod(parsed.error);
  const db = await createClient();
  const { data, error } = await db.from("pages").update(parsed.data).eq("slug", slug).select("slug");
  if (error) return fromDb(error, "the page");
  if (!data?.length) return { ok: false, message: "That page no longer exists." };
  updateTag("pages");
  return { ok: true, message: "Page saved." };
}

/* ─── Admin users ──────────────────────────────────────────────────────────── */

const uuid = z.uuid();

/**
 * A one-time link that signs the person in and takes them to "Set your password".
 * The owner sends it themselves (WhatsApp or email), so no email template setup is needed.
 */
function signInLink(hashedToken: string, type: "invite" | "recovery") {
  const params = new URLSearchParams({ token_hash: hashedToken, type, next: "/admin/update-password" });
  return `${siteConfig.url}/admin/auth/confirm?${params}`;
}

export async function inviteAdmin(input: unknown): Promise<ActionResult<{ link: string }>> {
  await requireOwner();
  const parsed = inviteSchema.safeParse(input);
  if (!parsed.success) return fromZod(parsed.error);
  const { email, full_name, role } = parsed.data;
  const admin = createAdminClient();
  const db = await createClient();

  let userId: string;
  let link: string;
  const invited = await admin.auth.admin.generateLink({ type: "invite", email });
  if (!invited.error) {
    userId = invited.data.user.id;
    link = signInLink(invited.data.properties.hashed_token, "invite");
  } else {
    // Already has a login (an old account, or invited before): reuse it.
    const existing = await admin.auth.admin.generateLink({ type: "recovery", email });
    if (existing.error) {
      console.error("invite failed", invited.error, existing.error);
      return { ok: false, message: "Couldn't create the invite. Please try again." };
    }
    userId = existing.data.user.id;
    const { data: profile } = await db.from("profiles").select("id").eq("id", userId).maybeSingle();
    if (profile)
      return {
        ok: false,
        message: "That email already has admin access.",
        fieldErrors: { email: "Already an admin." },
      };
    link = signInLink(existing.data.properties.hashed_token, "recovery");
  }

  const { error } = await db.from("profiles").insert({ id: userId, full_name, role });
  if (error) return fromDb(error, "the new admin");
  return { ok: true, message: `${full_name} added. Send them the link.`, data: { link } };
}

/** A fresh one-time sign-in link, for an invite that expired or a forgotten password. */
export async function newSignInLink(userId: string): Promise<ActionResult<{ link: string }>> {
  const me = await requireOwner();
  if (!uuid.safeParse(userId).success) return { ok: false, message: "Unknown admin." };
  if (userId === me.id)
    return { ok: false, message: "Use “Forgot password” on the sign-in page for your own account." };
  const admin = createAdminClient();
  const { data: user, error: userError } = await admin.auth.admin.getUserById(userId);
  if (userError || !user.user?.email) return { ok: false, message: "Couldn't find that admin." };
  const { data, error } = await admin.auth.admin.generateLink({ type: "recovery", email: user.user.email });
  if (error) return { ok: false, message: "Couldn't create a link. Please try again." };
  return {
    ok: true,
    message: "New link ready.",
    data: { link: signInLink(data.properties.hashed_token, "recovery") },
  };
}

export async function setAdminRole(userId: string, role: string): Promise<ActionResult> {
  const me = await requireOwner();
  if (!uuid.safeParse(userId).success || (role !== "owner" && role !== "staff")) {
    return { ok: false, message: "Unknown admin or role." };
  }
  // You can't demote yourself, so there's always at least one owner.
  if (userId === me.id) return { ok: false, message: "You can't change your own role." };
  const db = await createClient();
  const { error } = await db.from("profiles").update({ role }).eq("id", userId);
  if (error) return fromDb(error, "the role");
  return { ok: true, message: role === "owner" ? "Now an owner." : "Now staff." };
}

/** Deletes their login entirely, so the person can't sign in again. */
export async function removeAdmin(userId: string): Promise<ActionResult> {
  const me = await requireOwner();
  if (!uuid.safeParse(userId).success) return { ok: false, message: "Unknown admin." };
  if (userId === me.id) return { ok: false, message: "You can't remove yourself." };
  const db = await createClient();
  const { data: profile } = await db.from("profiles").select("id").eq("id", userId).maybeSingle();
  if (!profile) return { ok: false, message: "That person isn't an admin." };
  const { error } = await createAdminClient().auth.admin.deleteUser(userId);
  if (error) {
    console.error("remove admin failed", error);
    return { ok: false, message: "Couldn't remove them. Please try again." };
  }
  return { ok: true, message: "Removed. They can no longer sign in." };
}
