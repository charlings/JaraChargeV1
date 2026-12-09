"use server";

import { z } from "zod";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import { sampleBundles, sampleProducts } from "@/features/catalog/sample-catalog";
import type { Availability } from "@/features/catalog/types";
import { MAX_LINE_QUANTITY, type CartCheckResult } from "./shared";

const linesSchema = z
  .array(z.object({ key: z.string().max(80), type: z.enum(["product", "bundle"]), id: z.string().max(80) }))
  .max(30);

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function maxFor(availability: Availability, stockQty: number | null): number {
  const tracked = stockQty !== null && (availability === "in_stock" || availability === "limited_stock");
  return tracked ? Math.min(stockQty, MAX_LINE_QUANTITY) : MAX_LINE_QUANTITY;
}

/**
 * Current price and availability for each cart line. The cart page and checkout call this on
 * open, so customers see price changes and sold-out items before they place the order.
 * (create_order re-prices again when the order is saved; this is only for showing it early.)
 */
export async function checkCart(input: unknown): Promise<CartCheckResult[]> {
  const parsed = linesSchema.safeParse(input);
  if (!parsed.success) return [];
  const lines = parsed.data;

  if (!hasSupabaseEnv()) return checkAgainstSamples(lines);

  const productIds = lines.filter((l) => l.type === "product" && UUID.test(l.id)).map((l) => l.id);
  const bundleIds = lines.filter((l) => l.type === "bundle" && UUID.test(l.id)).map((l) => l.id);
  const db = createPublicClient();

  const [products, bundles] = await Promise.all([
    productIds.length
      ? db
          .from("products")
          .select("id, name, price_ngn, availability, stock_qty, categories(is_active)")
          .in("id", productIds)
          .eq("status", "published")
          .overrideTypes<
            {
              id: string;
              name: string;
              price_ngn: number;
              availability: Availability;
              stock_qty: number | null;
              categories: { is_active: boolean } | null;
            }[],
            { merge: false }
          >()
      : { data: [], error: null },
    bundleIds.length
      ? db
          .from("bundles")
          .select("id, name, price_ngn, bundle_items(products(availability))")
          .in("id", bundleIds)
          .eq("status", "published")
          .overrideTypes<
            {
              id: string;
              name: string;
              price_ngn: number;
              bundle_items: { products: { availability: Availability } | null }[];
            }[],
            { merge: false }
          >()
      : { data: [], error: null },
  ]);

  // If the check itself fails, change nothing: the order is re-priced on save anyway.
  if (products.error || bundles.error) return [];

  return lines.map((l): CartCheckResult => {
    if (l.type === "product") {
      const p = products.data?.find((x) => x.id === l.id);
      if (!p || !p.categories?.is_active || p.availability === "out_of_stock")
        return { key: l.key, available: false };
      const max = maxFor(p.availability, p.stock_qty);
      if (max < 1) return { key: l.key, available: false };
      return { key: l.key, available: true, name: p.name, price: p.price_ngn, maxQuantity: max };
    }
    const b = bundles.data?.find((x) => x.id === l.id);
    const broken =
      !b ||
      b.bundle_items.length === 0 ||
      b.bundle_items.some((i) => !i.products || i.products.availability === "out_of_stock");
    if (broken) return { key: l.key, available: false };
    return { key: l.key, available: true, name: b.name, price: b.price_ngn, maxQuantity: MAX_LINE_QUANTITY };
  });
}

function checkAgainstSamples(lines: z.infer<typeof linesSchema>): CartCheckResult[] {
  return lines.map((l): CartCheckResult => {
    if (l.type === "product") {
      const p = sampleProducts.find((x) => x.id === l.id);
      if (!p || p.availability === "out_of_stock") return { key: l.key, available: false };
      return {
        key: l.key,
        available: true,
        name: p.name,
        price: p.price,
        maxQuantity: maxFor(p.availability, p.stockQty),
      };
    }
    const b = sampleBundles.find((x) => x.id === l.id);
    if (!b) return { key: l.key, available: false };
    return { key: l.key, available: true, name: b.name, price: b.price, maxQuantity: MAX_LINE_QUANTITY };
  });
}
