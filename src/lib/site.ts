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
} as const;
