# JaraCharge

Online store for remote-work equipment in Nigeria: storefront + admin dashboard in one
Next.js app, Supabase database, WhatsApp checkout, bank-transfer payment.

- Specs: [`specs/`](specs/) — start with `00-overview.md`
- Status: built (M0 to M8). Going live: follow **Launch** below. See `specs/m*.md`.

## Setup (once)

### 1. Supabase

1. Create a project at supabase.com (region closest to Nigeria, e.g. EU West / Frankfurt).
2. Open **SQL Editor** and run these files in order, pasting each one:
   1. `supabase/migrations/20261208000100_schema.sql`
   2. `supabase/migrations/20261208000200_functions.sql`
   3. `supabase/migrations/20261208000300_rls.sql`
   4. `supabase/migrations/20261209000100_newsletter.sql`
   5. `supabase/migrations/20261210000100_bundle_items.sql`
   6. `supabase/migrations/20261211000100_admin_directory.sql`
   7. `supabase/seed.sql`
   8. `supabase/sample-data.sql` — **only** for a test/preview project (sample products and prices).
   9. `supabase/policy-drafts.sql` — first drafts of the policy, About and FAQ pages. Read and edit
      them in Admin → Pages before launch.
3. **Authentication → Sign In / Providers**: turn off "Allow new users to sign up".
4. **Authentication → Users → Add user**: your email and a strong password.
5. Edit the email in `supabase/make-owner.sql`, then run it in the SQL Editor.
6. **Authentication → URL Configuration**: set Site URL to the store's address and add
   `<site>/admin/auth/confirm` and `http://localhost:3000/admin/auth/confirm` as redirect URLs
   (password reset links land there).
7. **Project Settings → API Keys**: copy the URL, the publishable key and the secret key.

8. After the first deploy, sign in at `/admin` and open **Settings**: add the store's WhatsApp number
   (checkout opens WhatsApp to it) and the bank details sent with payment instructions. Add staff there
   too: each new admin gets a one-time sign-in link you send them yourself.

Then sign in at `/admin/login`.

### 2. Vercel

1. Import this GitHub repo.
2. Add environment variables from `.env.example`
   (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`).
3. Deploy. The Hobby plan is fine while building; it doesn't allow commercial use, so move to
   Pro (or another host) before taking real orders.

## Launch

Do these in order. Each one is a few minutes.

1. **Production Supabase project.** Use a fresh project for the live store (keep the test one for
   trying things). Run the setup steps above, **without** `sample-data.sql`. If the live project
   already has the sample products, run `supabase/remove-sample-data.sql` once.
2. **Vercel Pro.** Hobby doesn't allow commercial use. Upgrade the project's team to Pro (custom
   analytics events also need it).
3. **Environment variables** (Vercel → Project → Settings → Environment Variables, Production):
   `NEXT_PUBLIC_SITE_URL` (your domain, e.g. `https://jaracharge.ng`), the three Supabase values,
   and `NEXT_PUBLIC_WHATSAPP_NUMBER` (234…, used only on error pages if the database is down).
   Redeploy after changing them: `NEXT_PUBLIC_*` values are built into the site.
4. **Domain.** Vercel → Project → Settings → Domains → add it, then set the DNS records Vercel shows at
   your registrar. Put the same address in Supabase → Authentication → URL Configuration (Site URL and
   `https://<domain>/admin/auth/confirm` as a redirect URL).
5. **Analytics.** Vercel → Project → Analytics → Enable. Page views, Add to cart, Checkout started and
   Order placed show there (no cookies, no personal data; admin pages are never counted).
6. **Settings and pages.** Sign in at `/admin`: fill in Settings (WhatsApp number, bank details,
   announcement), then read every page in Pages and remove "Draft" text.
7. **Products.** Add real products and photos (Products, or Import with a CSV).
8. **Test order.** On your phone, on mobile data: place a small order, open WhatsApp, pay a small amount
   by transfer, and take it from Pending to Delivered in the admin. Then run PageSpeed Insights
   (pagespeed.web.dev, mobile) on the home page and a product page.
9. **Supabase Pro** once orders are regular: daily backups, and the project never pauses.

If spam orders start, add Cloudflare Turnstile to checkout (not needed until then).

## Develop

```bash
npm install
cp .env.example .env.local   # fill in Supabase values
npm run dev                  # http://localhost:3000
npm run check                # lint + typecheck + unit tests
npm run test:db              # migrations + security rules on a throwaway Postgres (needs Postgres 15+)
```

## Layout

```
specs/                 build specs per milestone
supabase/migrations/   schema, functions, RLS (source of truth for the data model)
supabase/seed.sql      categories, settings, draft policy pages
supabase/sample-data.sql  sample catalogue for preview only
src/app/(store)/       storefront routes
src/app/admin/         admin dashboard (from M1)
src/components/        ui/ (buttons etc.), store/ (header, footer)
src/features/          cart/, catalog/, checkout/, orders/, csv/
src/lib/               money, phone, whatsapp, supabase clients
tests/db/              database tests
```
