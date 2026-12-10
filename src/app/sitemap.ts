import type { MetadataRoute } from "next";
import { cacheLife, cacheTag } from "next/cache";
import {
  getBundles,
  getCatalog,
  getCategories,
  getPages,
  STANDALONE_PAGES,
} from "@/features/catalog/queries";
import { siteConfig } from "@/lib/site";

/** Only what the public can see: RLS already hides drafts, archived products and hidden categories. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  cacheTag("categories");
  cacheTag("bundles");
  cacheTag("pages");

  const [products, categories, bundles, pages] = await Promise.all([
    getCatalog(),
    getCategories(),
    getBundles(),
    getPages(),
  ]);
  const url = (path: string) => `${siteConfig.url}${path}`;
  const latest = (dates: (string | undefined)[]) => dates.filter(Boolean).sort().at(-1);

  return [
    { url: url("/"), lastModified: latest(products.map((p) => p.updatedAt)), priority: 1 },
    { url: url("/shop"), lastModified: latest(products.map((p) => p.updatedAt)), priority: 0.9 },
    { url: url("/bundles"), lastModified: latest(bundles.map((b) => b.updatedAt)), priority: 0.7 },
    { url: url("/contact"), priority: 0.5 },
    { url: url("/track"), priority: 0.3 },
    ...categories.map((c) => ({
      url: url(`/category/${c.slug}`),
      lastModified: latest(products.filter((p) => p.categorySlug === c.slug).map((p) => p.updatedAt)),
      priority: 0.8,
    })),
    ...products.map((p) => ({ url: url(`/product/${p.slug}`), lastModified: p.updatedAt, priority: 0.8 })),
    ...bundles.map((b) => ({ url: url(`/bundles/${b.slug}`), lastModified: b.updatedAt, priority: 0.7 })),
    ...pages
      .filter((p) => p.slug !== "contact")
      .map((p) => ({
        url: url(STANDALONE_PAGES.includes(p.slug) ? `/${p.slug}` : `/policies/${p.slug}`),
        lastModified: p.updatedAt,
        priority: 0.4,
      })),
  ];
}
