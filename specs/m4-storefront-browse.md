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
- [x] Matches the reference design at 390 px and 1366 px.
- [x] Lighthouse mobile ≥ 90 on home and a product page (see note under Built; re-check on the live site in M8).
- [x] Editing a product in admin shows on the store within a minute.
- [x] Draft/archived products and hidden categories never appear (including sitemap and search).

## Follow-up found in M2
- `/product/[slug]` reads `params` outside `<Suspense>`. Products added after a deploy aren't
  prerendered, so their pages can't stream instantly (Next.js warns in dev). Wrap the page body in
  `<Suspense>` with a product skeleton, or add a `loading.tsx` for the route.

## Built
- `getCatalog()` loads every product on sale once (cached, tagged `products` + `categories`).
  `src/features/catalog/browse.ts` searches, filters, sorts and pages it in memory instead of a
  database query per filter combination. Fine for hundreds of products; revisit past a few thousand.
- Search: every word typed must start a word in the name, brand, SKU, tags, short description or
  category ("stands" finds "stand", "usbc" finds "USB-C"; one- or two-letter words must match whole).
  Name matches rank first.
- Filters in the URL: `q`, `category`, `brand` (repeatable), `stock` (`ready`, `order`), `min`, `max`,
  `sort` (`featured`, `newest`, `price-asc`, `price-desc`), `page` (24 per page). Facet counts ignore
  their own selection. Out-of-stock items sort last except in price sorts. Filters work without
  JavaScript (plain GET form); with it, boxes tick at once and results follow. Phones get a bottom sheet.
- `/category/[slug]`: banner (photo or category icon) and the same listing. Header, footer, mobile menu
  and home tiles all read categories from the database, so a hidden category disappears everywhere.
- `/bundles` and `/bundles/[slug]` (called "Setups" in the store): contents, price vs bought separately.
  A setup with an unpublished item is hidden; one with an out-of-stock item can't be added.
- `/policies/[slug]`, `/about`, `/faq` from `pages` (Markdown via react-markdown, raw HTML ignored);
  `/contact` with the WhatsApp number from `public_settings()`. Product descriptions render as Markdown.
- Announcement bar from settings (`|` separates parts shown on wider screens).
- `sitemap.xml` (products, categories, setups, pages) and `robots.txt` (blocks admin, cart, checkout, order pages).
- Product, category, setup and policy pages stream behind a skeleton for slugs added after a deploy
  (fixes the M2 follow-up). Unknown slugs show the not-found page with `noindex`.
- Lighthouse (mobile, local production build): with applied throttling home 94, product 95, shop 96;
  accessibility 100 on home and shop. Lighthouse's default simulated mode scores 80–91 locally
  because every script finishes before first paint on localhost; check PageSpeed on the live site.
