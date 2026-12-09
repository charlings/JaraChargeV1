/**
 * Static site facts. Anything the owner should be able to change without a deploy
 * (WhatsApp number, bank details, announcement text) lives in the `settings` table instead.
 */
export const siteConfig = {
  name: "JaraCharge",
  tagline: "Everything your workspace needs.",
  description:
    "Laptop stands, headsets, USB-C hubs, backup power and more for remote workers in Nigeria. Every order is inspected before delivery.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  /** Shown in the footer only when filled in. */
  contact: {
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  },
  /** Full profile URLs. Icons appear in the footer only for the ones filled in. */
  social: {
    instagram: process.env.NEXT_PUBLIC_INSTAGRAM_URL ?? "",
    x: process.env.NEXT_PUBLIC_X_URL ?? "",
    tiktok: process.env.NEXT_PUBLIC_TIKTOK_URL ?? "",
    facebook: process.env.NEXT_PUBLIC_FACEBOOK_URL ?? "",
  },
} as const;
