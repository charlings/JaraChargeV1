"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { safeAdminPath } from "@/lib/safe-path";
import { siteConfig } from "@/lib/site";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export type AuthFormState = { status: "idle" | "ok" | "error"; message: string };

const NOT_CONNECTED: AuthFormState = {
  status: "error",
  message: "The database isn't connected yet. Add the Supabase keys to .env.local.",
};

const email = z.string().trim().toLowerCase().email("Enter a valid email address.").max(200);

const signInSchema = z.object({
  email,
  password: z.string().min(1, "Enter your password.").max(200),
  next: z.string().optional(),
});

export async function signIn(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signInSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    next: formData.get("next") ?? undefined,
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Check your details." };
  }
  if (!hasSupabaseEnv()) return NOT_CONNECTED;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    if (error.status === 429) {
      return { status: "error", message: "Too many attempts. Wait a few minutes and try again." };
    }
    return { status: "error", message: "That email and password don't match." };
  }

  redirect(safeAdminPath(parsed.data.next));
}

export async function requestPasswordReset(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = email.safeParse(formData.get("email"));
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Enter a valid email address." };
  }
  if (!hasSupabaseEnv()) return NOT_CONNECTED;

  const supabase = await createClient();
  await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${siteConfig.url}/admin/auth/confirm?next=/admin/update-password`,
  });

  // Same answer whether or not the account exists, so nobody can probe for admin emails.
  return { status: "ok", message: "If that email has an admin account, a reset link is on its way." };
}

const passwordSchema = z
  .object({
    password: z.string().min(10, "Use at least 10 characters.").max(200),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "The passwords don't match.", path: ["confirm"] });

export async function updatePassword(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = passwordSchema.safeParse({
    password: formData.get("password"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Check the new password." };
  }
  if (!hasSupabaseEnv()) return NOT_CONNECTED;

  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    if (error.code === "same_password") {
      return { status: "error", message: "Choose a password you haven't used here before." };
    }
    if (error.code === "weak_password") {
      return { status: "error", message: "That password is too easy to guess. Try a longer one." };
    }
    return {
      status: "error",
      message: "Couldn't save the new password. Request a new reset link and try again.",
    };
  }

  redirect("/admin");
}

export async function signOut(): Promise<void> {
  if (hasSupabaseEnv()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}
