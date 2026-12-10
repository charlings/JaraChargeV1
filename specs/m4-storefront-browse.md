# M4 — Storefront browse

## Already built (ahead of M4)
- Home page in the studio style, reading categories/featured/bundles through cached queries.
- `/product/[slug]`: gallery, price, charge meter, quantity + add to cart, sticky buy bar, specs,
  description, related products, Product JSON-LD, `generateStaticParams`.

## Build
- Data layer `src/features/catalog/queries.ts`: `"use cache"` + `cacheLife('hours')` + `cacheTag`,
  using `createPublicClient()`. Image URLs from Storage public URLs.
- `/shop`: grid, search (`q`, Postgres full-text on `products.search`, fallback `ilike`),
  filters (category, price range, availability, brand), sort (featured, newest, price ↑, price ↓),
  pagination (24/page). Filters live in the URL.
- `/category/[slug]`: same grid filtered, banner with description. `generateStaticParams`.
- `/product/[slug]`: gallery, name, brand, price (+ struck-through compare-at), availability badge
  ("In stock", "Limited stock", "Available on order · ships in N days", "Out of stock"), quantity,
  Add to cart (disabled when out of stock), specs table, description (Markdown), "Inspected
  before dispatch" note, related products (same category). Product JSON-LD, OG image, metadata.
- `/bundles`, `/bundles/[slug]`: contents with images, bundle price vs items' total.
- Home: replace static category tiles with DB categories; add Featured products and Bundles rows;
  announcement from `public_settings()`.
- `/policies/[slug]`, `/about`, `/faq`, `/contact` from `pages` (Markdown). Contact shows the
  WhatsApp number from settings as a `wa.me` link.
- `sitemap.ts`, `robots.ts` (disallow `/admin`).
- Product card component reused everywhere.

## Done when
- [ ] Matches the reference design at 390 px and 1366 px.
- [ ] Lighthouse mobile ≥ 90 on home and a product page.
- [ ] Editing a product in admin shows on the store within a minute.
- [ ] Draft/archived products and hidden categories never appear (including sitemap and search).

## Follow-up found in M2
- `/product/[slug]` reads `params` outside `<Suspense>`. Products added after a deploy aren't
  prerendered, so their pages can't stream instantly (Next.js warns in dev). Wrap the page body in
  `<Suspense>` with a product skeleton, or add a `loading.tsx` for the route.
