"use server";

import { z } from "zod";
import { hasSupabaseEnv } from "@/lib/supabase/env";

export type NewsletterState = { status: "idle" | "ok" | "error"; message: string };

const schema = z.object({
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(200),
  source: z.enum(["footer", "popup"]).default("footer"),
  // Honeypot: real people never see or fill this field.
  company: z.string().max(0).optional().or(z.literal("")),
});

export async function subscribeToNewsletter(
  _prev: NewsletterState,
  formData: FormData,
): Promise<NewsletterState> {
  const parsed = schema.safeParse({
    email: formData.get("email"),
    source: formData.get("source") ?? "footer",
    company: formData.get("company") ?? "",
  });

  if (!parsed.success) {
    const honeypot = parsed.error.issues.some((i) => i.path[0] === "company");
    // Bots get a quiet "success" so they don't retry.
    if (honeypot) return { status: "ok", message: "You're on the list." };
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Enter a valid email address." };
  }

  if (!hasSupabaseEnv() || !process.env.SUPABASE_SECRET_KEY) {
    return { status: "error", message: "Sign-ups aren't switched on yet. Please try again soon." };
  }

  const { createAdminClient } = await import("@/lib/supabase/admin");
  const { data, error } = await createAdminClient().rpc("subscribe_newsletter", {
    p_email: parsed.data.email,
    p_source: parsed.data.source,
  });

  if (error) {
    return { status: "error", message: "We couldn't add you just now. Please try again." };
  }
  return {
    status: "ok",
    message: data ? "You're on the list. Watch your inbox for new arrivals." : "You're already on the list.",
  };
}
