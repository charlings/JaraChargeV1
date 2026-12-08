import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import { sampleBundles, sampleCategories, sampleProducts } from "./sample-catalog";
import { launchCategories } from "./categories";
import { resolveImageUrl, type BundleSummary, type CategorySummary, type ProductSummary } from "./types";

/**
 * Public catalogue reads. Cached; admin writes call updateTag('products' | 'categories' | 'bundles').
 * Without a Supabase project configured, these return the sample catalogue so the storefront
 * can be designed and reviewed.
 */

type ProductRow = {
  id: string;
  sku: string;
  slug: string;
  name: string;
  short_description: string | null;
  price_ngn: number;
  compare_at_price_ngn: number | null;
  availability: ProductSummary["availability"];
  stock_qty: number | null;
  lead_time_days: number | null;
  categories: { slug: string } | null;
  product_images: { storage_path: string; alt: string; is_primary: boolean; sort_order: number }[];
};

const productSelect =
  "id, sku, slug, name, short_description, price_ngn, compare_at_price_ngn, availability, stock_qty, lead_time_days, categories(slug), product_images(storage_path, alt, is_primary, sort_order)";

function toSummary(row: ProductRow): ProductSummary {
  const images = [...(row.product_images ?? [])].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order,
  );
  const primary = images[0];
  return {
    id: row.id,
    sku: row.sku,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    categorySlug: row.categories?.slug ?? "",
    price: row.price_ngn,
    compareAtPrice: row.compare_at_price_ngn,
    availability: row.availability,
    stockQty: row.stock_qty,
    leadTimeDays: row.lead_time_days,
    imageUrl: resolveImageUrl(primary?.storage_path),
    imageAlt: primary?.alt || row.name,
  };
}

export async function getCategories(): Promise<CategorySummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");
  if (!hasSupabaseEnv()) return sampleCategories;

  const { data, error } = await createPublicClient()
    .from("categories")
    .select("slug, name, description, image_path")
    .order("sort_order");
  if (error) throw error;

  return data.map((c) => ({
    slug: c.slug,
    name: c.name,
    blurb: launchCategories.find((l) => l.slug === c.slug)?.blurb ?? c.description ?? "",
    imageUrl: resolveImageUrl(c.image_path, "product-images"),
  }));
}

export async function getFeaturedProducts(limit = 8): Promise<ProductSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  if (!hasSupabaseEnv()) return sampleProducts.slice(0, limit);

  const { data, error } = await createPublicClient()
    .from("products")
    .select(productSelect)
    .eq("is_featured", true)
    .neq("availability", "out_of_stock")
    .order("updated_at", { ascending: false })
    .limit(limit)
    .overrideTypes<ProductRow[], { merge: false }>();
  if (error) throw error;
  return data.map(toSummary);
}

export async function getBundles(): Promise<BundleSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("bundles");
  cacheTag("products");
  if (!hasSupabaseEnv()) return sampleBundles;

  const { data, error } = await createPublicClient()
    .from("bundles")
    .select(
      "id, slug, name, description, price_ngn, bundle_items(quantity, products(name, price_ngn, product_images(storage_path, is_primary, sort_order)))",
    )
    .order("price_ngn")
    .overrideTypes<
      {
        id: string;
        slug: string;
        name: string;
        description: string | null;
        price_ngn: number;
        bundle_items: {
          quantity: number;
          products: {
            name: string;
            price_ngn: number;
            product_images: { storage_path: string; is_primary: boolean; sort_order: number }[];
          } | null;
        }[];
      }[],
      { merge: false }
    >();
  if (error) throw error;

  return data.map((b) => {
    const items = b.bundle_items.filter((i) => i.products);
    return {
      id: b.id,
      slug: b.slug,
      name: b.name,
      description: b.description ?? "",
      price: b.price_ngn,
      itemsTotal: items.reduce((n, i) => n + i.products!.price_ngn * i.quantity, 0),
      items: items.map((i) => {
        const img = [...i.products!.product_images].sort(
          (x, y) => Number(y.is_primary) - Number(x.is_primary) || x.sort_order - y.sort_order,
        )[0];
        return { name: i.products!.name, quantity: i.quantity, imageUrl: resolveImageUrl(img?.storage_path) };
      }),
    };
  });
}
