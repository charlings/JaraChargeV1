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
