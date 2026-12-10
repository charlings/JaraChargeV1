import { z } from "zod";
import { normalizeNigerianPhone } from "@/lib/phone";

/* Store settings and admin users. Shared by the settings forms (browser) and Server Actions. */

const text = (max: number, message: string) =>
  z
    .string()
    .trim()
    .max(max, message)
    .transform((v) => (v === "" ? null : v));

const socialUrl = (site: string, hosts: string[]) =>
  z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : /^https?:\/\//i.test(v) ? v : `https://${v}`))
    .refine((v) => {
      if (v === null) return true;
      try {
        const host = new URL(v).hostname.replace(/^www\./, "");
        return hosts.some((h) => host === h || host.endsWith(`.${h}`));
      } catch {
        return false;
      }
    }, `Paste the full link to your ${site} page.`);

export const SOCIALS = [
  { key: "instagram", label: "Instagram", hosts: ["instagram.com"] },
  { key: "x", label: "X (Twitter)", hosts: ["x.com", "twitter.com"] },
  { key: "tiktok", label: "TikTok", hosts: ["tiktok.com"] },
  { key: "facebook", label: "Facebook", hosts: ["facebook.com", "fb.com"] },
] as const;

export const storeSettingsSchema = z.object({
  store_name: z.string().trim().min(2, "Add the store name.").max(60, "Keep it under 60 characters."),
  whatsapp_number: z
    .string()
    .trim()
    .transform((v) => (v === "" ? null : normalizeNigerianPhone(v)))
    .refine((v) => v !== null, "Enter a Nigerian mobile number, like 0801 234 5678."),
  bank_name: text(60, "Keep it under 60 characters."),
  account_name: text(80, "Keep it under 80 characters."),
  account_number: z
    .string()
    .transform((v) => v.replace(/\s/g, ""))
    .refine((v) => v === "" || /^\d{10}$/.test(v), "Account numbers have 10 digits.")
    .transform((v) => (v === "" ? null : v)),
  announcement: text(140, "Keep it under 140 characters so it fits on a phone."),
  delivery_note: text(300, "Keep it under 300 characters."),
  socials: z.object({
    instagram: socialUrl("Instagram", ["instagram.com"]),
    x: socialUrl("X", ["x.com", "twitter.com"]),
    tiktok: socialUrl("TikTok", ["tiktok.com"]),
    facebook: socialUrl("Facebook", ["facebook.com", "fb.com"]),
  }),
});
export type StoreSettingsInput = z.input<typeof storeSettingsSchema>;

export const inviteSchema = z.object({
  full_name: z.string().trim().min(2, "Add their name.").max(80, "Keep it under 80 characters."),
  email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email address.")),
  role: z.enum(["owner", "staff"]),
});

export const pageSchema = z.object({
  title: z.string().trim().min(2, "Add a title.").max(80, "Keep it under 80 characters."),
  body: z.string().max(40_000, "That page is too long."),
});
