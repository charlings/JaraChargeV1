# M8 — Launch hardening

## Build / do
- Error and loading states on every route; `error.tsx` with a WhatsApp fallback.
- Analytics (Vercel Analytics or GA4): page views, add to cart, checkout started, order placed.
- Open Graph images for home, categories, products.
- Security headers (CSP allowing Supabase storage and wa.me), `robots` blocks `/admin`.
- Cloudflare Turnstile on checkout if spam appears.
- Real policy text in `pages`; remove `sample-data.sql` products from production.
- Hosting: move off Vercel Hobby (non-commercial only) to Vercel Pro or another host before
  real orders. Supabase: upgrade to Pro once orders are regular (backups, no pausing).
- Custom domain + `NEXT_PUBLIC_SITE_URL`.

## Done when
- [ ] A real low-value test order is placed from a phone on mobile data, paid by transfer and
      taken all the way to Delivered in the admin.
- [ ] No console errors on the main paths; Lighthouse mobile ≥ 90 on home and product pages.

## Built
- `error.tsx` for the store (try again, or order on WhatsApp; the cart is kept) and the admin
  (try again, with the error code for Vercel logs); `global-error.tsx` for when even the layout fails,
  with plain inline styles. `NEXT_PUBLIC_WHATSAPP_NUMBER` lets error pages link straight to WhatsApp
  if the database is down. Store `loading.tsx` for pages that aren't prebuilt.
- Vercel Web Analytics with events "Add to cart", "Checkout started", "Order placed" (amounts and
  counts only). Admin pages are never sent; order and tracking links lose their query string.
- Link-preview images (1200 × 630) for home, categories and products, in the brand style, with the
  product photo and price. Fonts in `assets/fonts` (OFL); WebP photos are converted with sharp.
- Security headers: Content-Security-Policy without nonces (keeps pages prebuilt) limited to this site,
  Supabase and Unsplash, `frame-ancestors 'none'`, `form-action` allowing wa.me; nosniff,
  Referrer-Policy, Permissions-Policy, HSTS. `robots.txt` already blocks `/admin`.
- `supabase/remove-sample-data.sql`: removes sample products and setups, keeps any you've given your
  own photo, keeps categories, pages and order history.
- `supabase/policy-drafts.sql`: first drafts of delivery, returns, warranty, terms, privacy (NDPA
  2023), about and FAQ. Only fills pages still marked "Draft".
- Launch checklist in the README (hosting, domain, env vars, analytics, test order).
- Turnstile: not added; only if spam appears.
- The two "Done when" checks happen on the live site, so they're left for launch day.
