export type Availability = "in_stock" | "limited_stock" | "on_order" | "out_of_stock";

export type ProductSummary = {
  id: string;
  sku: string;
  slug: string;
  name: string;
  shortDescription: string | null;
  categorySlug: string;
  price: number;
  compareAtPrice: number | null;
  availability: Availability;
  stockQty: number | null;
  leadTimeDays: number | null;
  imageUrl: string | null;
  imageAlt: string;
  /** Shown on hover when the product has a second photo. */
  secondImageUrl?: string | null;
};

export type ProductDetail = ProductSummary & {
  brand: string | null;
  categoryName: string;
  description: string | null;
  specs: { key: string; value: string }[];
  images: { url: string; alt: string }[];
};

export type CategorySummary = {
  slug: string;
  name: string;
  blurb: string;
  imageUrl: string | null;
};

export type BundleSummary = {
  id: string;
  slug: string;
  name: string;
  description: string;
  /** Wide lifestyle photo used behind the combo in the home-page carousel. */
  imageUrl: string | null;
  price: number;
  itemsTotal: number;
  items: { name: string; quantity: number; imageUrl: string | null }[];
};

/**
 * Image references in the database are either a Supabase Storage path
 * ("products/<id>/<file>.webp", uploaded in the admin) or an absolute URL
 * or a site path like "/sample/laptop-stand.webp" (placeholder photos in sample data).
 */
export function resolveImageUrl(
  pathOrUrl: string | null | undefined,
  bucket = "product-images",
): string | null {
  if (!pathOrUrl) return null;
  if (/^https?:\/\//.test(pathOrUrl) || pathOrUrl.startsWith("/")) return pathOrUrl;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return base ? `${base}/storage/v1/object/public/${bucket}/${pathOrUrl}` : null;
}
