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
  /** Longer text for the category page banner. */
  description: string;
  imageUrl: string | null;
};

/** A product with the extra fields the shop needs to search, filter and sort. */
export type BrowseProduct = ProductSummary & {
  brand: string | null;
  tags: string[];
  categoryName: string;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
};

export type ContentPage = { slug: string; title: string; body: string; updatedAt: string };

export type PublicSettings = {
  storeName: string;
  whatsappNumber: string | null;
  announcement: string | null;
  deliveryNote: string | null;
  socials: Record<string, string>;
};

export type BundleSummary = {
  id: string;
  updatedAt?: string;
  slug: string;
  name: string;
  description: string;
  /** Wide lifestyle photo used behind the combo in the home-page carousel. */
  imageUrl: string | null;
  price: number;
  itemsTotal: number;
  items: {
    name: string;
    slug: string;
    quantity: number;
    price: number;
    imageUrl: string | null;
    availability: Availability;
  }[];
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
