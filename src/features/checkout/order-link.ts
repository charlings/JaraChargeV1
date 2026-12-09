import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Order references are sequential (JC-2026-0001, 0002, …), so the order page needs a second,
 * unguessable part before it shows a customer's details. The key is an HMAC of the reference
 * made with the server's secret key, so nothing extra has to be stored.
 */

function secret(): string {
  const value = process.env.ORDER_LINK_SECRET || process.env.SUPABASE_SECRET_KEY;
  if (!value) throw new Error("Missing SUPABASE_SECRET_KEY (used to sign order links).");
  return value;
}

export function orderKey(reference: string): string {
  return createHmac("sha256", secret()).update(`order-link:${reference}`).digest("base64url").slice(0, 24);
}

export function isValidOrderKey(reference: string, key: unknown): boolean {
  if (typeof key !== "string" || key.length !== 24) return false;
  const expected = Buffer.from(orderKey(reference));
  const given = Buffer.from(key);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

export function orderPath(reference: string): string {
  return `/order/${reference}?k=${orderKey(reference)}`;
}

export const REFERENCE_PATTERN = /^JC-\d{4}-\d{4,}$/;
