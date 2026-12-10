import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { hasSupabaseEnv } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import { sampleBrowseProducts, sampleBundles, sampleCategories, sampleProducts } from "./sample-catalog";
import { launchCategories } from "./categories";
import { STANDALONE_PAGES } from "./pages";
import {
  resolveImageUrl,
  type BrowseProduct,
  type BundleSummary,
  type CategorySummary,
  type ContentPage,
  type ProductDetail,
  type ProductSummary,
  type PublicSettings,
} from "./types";

/**
 * Public catalogue reads. Cached; admin writes call updateTag('products' | 'categories' | 'bundles').
 * The anonymous client means RLS only ever returns published products in active categories and
 * published bundles, so drafts can't leak into the store, the sitemap or search.
 * Without a Supabase project configured, these return the sample catalogue so the storefront
 * can be designed and reviewed.
 */

type ImageRow = { storage_path: string; alt: string; is_primary: boolean; sort_order: number };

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
  categories: { slug: string; name?: string } | null;
  product_images: ImageRow[];
};

const productSelect =
  "id, sku, slug, name, short_description, price_ngn, compare_at_price_ngn, availability, stock_qty, lead_time_days, categories(slug), product_images(storage_path, alt, is_primary, sort_order)";

function sortImages<T extends { is_primary: boolean; sort_order: number }>(images: T[] | null | undefined) {
  return [...(images ?? [])].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order,
  );
}

function toSummary(row: ProductRow): ProductSummary {
  const images = sortImages(row.product_images);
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
    secondImageUrl: resolveImageUrl(images[1]?.storage_path),
  };
}

/* ─── Categories ───────────────────────────────────────────────────────────── */

export async function getCategories(): Promise<CategorySummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("categories");
  if (!hasSupabaseEnv()) return sampleCategories;

  const { data, error } = await createPublicClient()
    .from("categories")
    .select("slug, name, description, image_path")
    .order("sort_order")
    .order("name");
  if (error) throw error;

  return data.map((c) => ({
    slug: c.slug,
    name: c.name,
    blurb: launchCategories.find((l) => l.slug === c.slug)?.blurb ?? c.description ?? "",
    description: c.description ?? "",
    imageUrl: resolveImageUrl(c.image_path, "product-images"),
  }));
}

export async function getCategory(slug: string): Promise<CategorySummary | null> {
  return (await getCategories()).find((c) => c.slug === slug) ?? null;
}

/* ─── Products ─────────────────────────────────────────────────────────────── */

type BrowseRow = ProductRow & {
  brand: string | null;
  tags: string[] | null;
  is_featured: boolean;
  created_at: string;
  updated_at: string;
};

/**
 * Every product on sale, once. The shop searches, filters, sorts and pages this list in memory:
 * a store this size (hundreds of products, not tens of thousands) is faster served from one
 * cached list than from a database query per filter combination.
 */
export async function getCatalog(): Promise<BrowseProduct[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  cacheTag("categories");
  if (!hasSupabaseEnv()) return sampleBrowseProducts;

  const { data, error } = await createPublicClient()
    .from("products")
    .select(
      `${productSelect.replace("categories(slug)", "categories(slug, name)")}, brand, tags, is_featured, created_at, updated_at`,
    )
    .order("created_at", { ascending: false })
    .limit(2000)
    .overrideTypes<BrowseRow[], { merge: false }>();
  if (error) throw error;

  return data.map((row) => ({
    ...toSummary(row),
    brand: row.brand?.trim() || null,
    tags: row.tags ?? [],
    categoryName: row.categories?.name ?? "",
    isFeatured: row.is_featured,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }));
}

export async function getFeaturedProducts(limit = 8): Promise<ProductSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  cacheTag("categories");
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

type ProductDetailRow = ProductRow & {
  brand: string | null;
  description: string | null;
  specs: { key: string; value: string }[] | null;
  seo_title: string | null;
  seo_description: string | null;
};

export async function getProductSlugs(): Promise<string[]> {
  return (await getCatalog()).map((p) => p.slug);
}

export async function getProductBySlug(
  slug: string,
): Promise<(ProductDetail & { seoTitle: string | null; seoDescription: string | null }) | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  cacheTag("categories");
  if (!hasSupabaseEnv()) {
    const p = sampleProducts.find((x) => x.slug === slug);
    return p ? { ...p, seoTitle: null, seoDescription: null } : null;
  }

  const { data, error } = await createPublicClient()
    .from("products")
    .select(
      `${productSelect.replace("categories(slug)", "categories(slug, name)")}, brand, description, specs, seo_title, seo_description`,
    )
    .eq("slug", slug)
    .maybeSingle()
    .overrideTypes<ProductDetailRow | null, { merge: false }>();
  if (error) throw error;
  if (!data) return null;

  const images = sortImages(data.product_images)
    .map((img) => ({ url: resolveImageUrl(img.storage_path)!, alt: img.alt || data.name }))
    .filter((img) => img.url);

  return {
    ...toSummary(data),
    brand: data.brand,
    categoryName: data.categories?.name ?? "",
    description: data.description,
    specs: data.specs ?? [],
    images,
    seoTitle: data.seo_title,
    seoDescription: data.seo_description,
  };
}

/** Same category first, then other in-stock picks, so the row is never empty. */
export async function getRelatedProducts(
  categorySlug: string,
  excludeId: string,
  limit = 4,
): Promise<ProductSummary[]> {
  const all = (await getCatalog()).filter((p) => p.id !== excludeId && p.availability !== "out_of_stock");
  const same = all.filter((p) => p.categorySlug === categorySlug);
  const others = all.filter((p) => p.categorySlug !== categorySlug && p.isFeatured);
  return [...same, ...others].slice(0, limit);
}

/* ─── Bundles ──────────────────────────────────────────────────────────────── */

type BundleRow = {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_path: string | null;
  price_ngn: number;
  updated_at: string;
  bundle_items: {
    quantity: number;
    products: {
      slug: string;
      name: string;
      price_ngn: number;
      availability: ProductSummary["availability"];
      product_images: ImageRow[];
    } | null;
  }[];
};

export async function getBundles(): Promise<BundleSummary[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("bundles");
  cacheTag("products");
  cacheTag("categories");
  if (!hasSupabaseEnv()) return sampleBundles;

  const { data, error } = await createPublicClient()
    .from("bundles")
    .select(
      "id, slug, name, description, image_path, price_ngn, updated_at, bundle_items(quantity, products(slug, name, price_ngn, availability, product_images(storage_path, alt, is_primary, sort_order)))",
    )
    .order("price_ngn")
    .overrideTypes<BundleRow[], { merge: false }>();
  if (error) throw error;

  return (
    data
      .map((b) => {
        const items = b.bundle_items.filter((i) => i.products);
        return {
          id: b.id,
          slug: b.slug,
          name: b.name,
          description: b.description ?? "",
          imageUrl: resolveImageUrl(b.image_path),
          price: b.price_ngn,
          updatedAt: b.updated_at,
          itemsTotal: items.reduce((n, i) => n + i.products!.price_ngn * i.quantity, 0),
          // A bundle missing a product (unpublished, or its category hidden) can't be sold as listed.
          complete: items.length === b.bundle_items.length && items.length > 0,
          items: items.map((i) => ({
            name: i.products!.name,
            slug: i.products!.slug,
            quantity: i.quantity,
            price: i.products!.price_ngn,
            availability: i.products!.availability,
            imageUrl: resolveImageUrl(sortImages(i.products!.product_images)[0]?.storage_path),
          })),
        };
      })
      .filter((b) => b.complete)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      .map(({ complete, ...b }) => b)
  );
}

export async function getBundle(slug: string): Promise<BundleSummary | null> {
  return (await getBundles()).find((b) => b.slug === slug) ?? null;
}

/* ─── Pages and settings ───────────────────────────────────────────────────── */

export async function getPage(slug: string): Promise<ContentPage | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("pages");
  if (!hasSupabaseEnv()) return null;

  const { data, error } = await createPublicClient()
    .from("pages")
    .select("slug, title, body, updated_at")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data ? { slug: data.slug, title: data.title, body: data.body, updatedAt: data.updated_at } : null;
}

export async function getPages(): Promise<ContentPage[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("pages");
  if (!hasSupabaseEnv()) return [];

  const { data, error } = await createPublicClient().from("pages").select("slug, title, body, updated_at");
  if (error) throw error;
  return data.map((d) => ({ slug: d.slug, title: d.title, body: d.body, updatedAt: d.updated_at }));
}

export { STANDALONE_PAGES } from "./pages";
const policyOrder = ["delivery", "returns", "warranty", "terms", "privacy"];

export async function getPolicies(): Promise<ContentPage[]> {
  const pages = (await getPages()).filter((p) => !STANDALONE_PAGES.includes(p.slug));
  const rank = (slug: string) => (policyOrder.indexOf(slug) + 100) % 100;
  return pages.sort((a, b) => rank(a.slug) - rank(b.slug) || a.title.localeCompare(b.title));
}

export async function getPublicSettings(): Promise<PublicSettings> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  const empty = {
    storeName: "JaraCharge",
    whatsappNumber: null,
    announcement: null,
    deliveryNote: null,
    socials: {},
  };
  if (!hasSupabaseEnv()) return empty;

  const { data, error } = await createPublicClient().rpc("public_settings");
  if (error) throw error;
  const s = (data ?? {}) as Record<string, string | null> & { socials?: Record<string, string> | null };
  return {
    storeName: s.store_name || empty.storeName,
    whatsappNumber: s.whatsapp_number || null,
    announcement: s.announcement?.trim() || null,
    deliveryNote: s.delivery_note?.trim() || null,
    socials: s.socials ?? {},
  };
}
