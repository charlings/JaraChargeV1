import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { Availability } from "@/features/catalog/types";

/*
 * Admin reads. They use the signed-in user's session, so row-level security decides what comes
 * back: staff never receive supplier or cost rows even if a page asks for them.
 * Not cached: the admin always sees the latest data.
 */

export type ProductStatus = "draft" | "published" | "archived";

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_path: string | null;
  sort_order: number;
  is_active: boolean;
  productCount: number;
};

export async function listCategories(): Promise<AdminCategory[]> {
  const db = await createClient();
  const { data, error } = await db
    .from("categories")
    .select("id, name, slug, description, image_path, sort_order, is_active, products(count)")
    .order("sort_order")
    .order("name");
  if (error) throw new Error(`categories: ${error.message}`);
  return (data as (Omit<AdminCategory, "productCount"> & { products: { count: number }[] })[]).map(
    ({ products, ...c }) => ({ ...c, productCount: products?.[0]?.count ?? 0 }),
  );
}

export async function getCategory(id: string) {
  const db = await createClient();
  const { data } = await db
    .from("categories")
    .select("id, name, slug, description, image_path, sort_order, is_active")
    .eq("id", id)
    .maybeSingle();
  return data as Omit<AdminCategory, "productCount"> | null;
}

export type AdminProductRow = {
  id: string;
  sku: string;
  name: string;
  slug: string;
  price_ngn: number;
  availability: Availability;
  stock_qty: number | null;
  lead_time_days: number | null;
  status: ProductStatus;
  is_featured: boolean;
  updated_at: string;
  category: { id: string; name: string } | null;
  image: string | null;
};

export type ProductFilters = {
  q?: string;
  category?: string;
  status?: string;
  availability?: string;
};

const LIST_LIMIT = 200;

export async function listProducts(filters: ProductFilters = {}): Promise<AdminProductRow[]> {
  const db = await createClient();
  let query = db
    .from("products")
    .select(
      "id, sku, name, slug, price_ngn, availability, stock_qty, lead_time_days, status, is_featured, updated_at, category:categories(id, name), product_images(storage_path, is_primary, sort_order)",
    )
    .order("updated_at", { ascending: false })
    .limit(LIST_LIMIT);

  const q = filters.q
    ?.trim()
    .replace(/[,()%*\\]/g, " ")
    .trim();
  if (q) query = query.or(`name.ilike.*${q}*,sku.ilike.*${q}*,brand.ilike.*${q}*`);
  if (filters.category) query = query.eq("category_id", filters.category);
  if (filters.status && ["draft", "published", "archived"].includes(filters.status)) {
    query = query.eq("status", filters.status);
  } else {
    query = query.neq("status", "archived");
  }
  if (
    filters.availability &&
    ["in_stock", "limited_stock", "on_order", "out_of_stock"].includes(filters.availability)
  ) {
    query = query.eq("availability", filters.availability);
  }

  const { data, error } = await query;
  if (error) throw new Error(`products: ${error.message}`);
  type Row = Omit<AdminProductRow, "image"> & {
    product_images: { storage_path: string; is_primary: boolean; sort_order: number }[];
  };
  return (data as unknown as Row[]).map(({ product_images, ...p }) => {
    const sorted = [...(product_images ?? [])].sort(
      (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order,
    );
    return { ...p, image: sorted[0]?.storage_path ?? null };
  });
}

export type AdminProduct = {
  id: string;
  sku: string;
  name: string;
  slug: string;
  category_id: string;
  brand: string | null;
  short_description: string | null;
  description: string | null;
  specs: { key: string; value: string }[];
  tags: string[];
  price_ngn: number;
  compare_at_price_ngn: number | null;
  availability: Availability;
  stock_qty: number | null;
  lead_time_days: number | null;
  is_featured: boolean;
  status: ProductStatus;
  seo_title: string | null;
  seo_description: string | null;
  images: { id: string; storage_path: string; alt: string; sort_order: number; is_primary: boolean }[];
};

export async function getProduct(id: string): Promise<AdminProduct | null> {
  const db = await createClient();
  const { data } = await db
    .from("products")
    .select(
      "id, sku, name, slug, category_id, brand, short_description, description, specs, tags, price_ngn, compare_at_price_ngn, availability, stock_qty, lead_time_days, is_featured, status, seo_title, seo_description, images:product_images(id, storage_path, alt, sort_order, is_primary)",
    )
    .eq("id", id)
    .maybeSingle();
  if (!data) return null;
  const p = data as unknown as AdminProduct;
  return {
    ...p,
    images: [...p.images].sort((a, b) => a.sort_order - b.sort_order || a.id.localeCompare(b.id)),
  };
}

/** Owner only (RLS returns nothing to staff). */
export async function getProductSuppliers(productId: string) {
  const db = await createClient();
  const { data } = await db
    .from("product_suppliers")
    .select("supplier_id, cost_ngn, is_preferred, last_quoted_at, supplier:suppliers(name)")
    .eq("product_id", productId)
    .order("is_preferred", { ascending: false });
  return (data ?? []) as unknown as {
    supplier_id: string;
    cost_ngn: number;
    is_preferred: boolean;
    last_quoted_at: string | null;
    supplier: { name: string } | null;
  }[];
}

export type AdminSupplier = {
  id: string;
  name: string;
  contact_name: string | null;
  phone: string | null;
  whatsapp: string | null;
  location: string | null;
  notes: string | null;
  score: number | null;
  is_active: boolean;
};

export async function listSuppliers() {
  const db = await createClient();
  const { data, error } = await db
    .from("suppliers")
    .select(
      "id, name, contact_name, phone, whatsapp, location, notes, score, is_active, product_suppliers(count)",
    )
    .order("is_active", { ascending: false })
    .order("name");
  if (error) throw new Error(`suppliers: ${error.message}`);
  return (data as (AdminSupplier & { product_suppliers: { count: number }[] })[]).map(
    ({ product_suppliers, ...s }) => ({
      ...s,
      productCount: product_suppliers?.[0]?.count ?? 0,
    }),
  );
}

export async function getSupplier(id: string) {
  const db = await createClient();
  const { data } = await db
    .from("suppliers")
    .select(
      "id, name, contact_name, phone, whatsapp, location, notes, score, is_active, product_suppliers(cost_ngn, is_preferred, last_quoted_at, product:products(id, name, sku, price_ngn))",
    )
    .eq("id", id)
    .maybeSingle();
  return data as unknown as
    | (AdminSupplier & {
        product_suppliers: {
          cost_ngn: number;
          is_preferred: boolean;
          last_quoted_at: string | null;
          product: { id: string; name: string; sku: string; price_ngn: number } | null;
        }[];
      })
    | null;
}

export type AdminBundle = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_path: string | null;
  price_ngn: number;
  status: ProductStatus;
  items: {
    product_id: string;
    quantity: number;
    product: { name: string; price_ngn: number; availability: Availability } | null;
  }[];
};

export async function listBundles(): Promise<AdminBundle[]> {
  const db = await createClient();
  const { data, error } = await db
    .from("bundles")
    .select(
      "id, name, slug, description, image_path, price_ngn, status, items:bundle_items(product_id, quantity, product:products(name, price_ngn, availability))",
    )
    .order("created_at");
  if (error) throw new Error(`bundles: ${error.message}`);
  return data as unknown as AdminBundle[];
}

export async function getBundle(id: string): Promise<AdminBundle | null> {
  const db = await createClient();
  const { data } = await db
    .from("bundles")
    .select(
      "id, name, slug, description, image_path, price_ngn, status, items:bundle_items(product_id, quantity, product:products(name, price_ngn, availability))",
    )
    .eq("id", id)
    .maybeSingle();
  return (data as unknown as AdminBundle | null) ?? null;
}

/** Light list for pickers (combo items). */
export async function productOptions() {
  const db = await createClient();
  const { data } = await db
    .from("products")
    .select("id, name, sku, price_ngn, availability, status")
    .neq("status", "archived")
    .order("name");
  return (data ?? []) as {
    id: string;
    name: string;
    sku: string;
    price_ngn: number;
    availability: Availability;
    status: ProductStatus;
  }[];
}
