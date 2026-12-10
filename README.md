# JaraCharge

Online store for remote-work equipment in Nigeria: storefront + admin dashboard in one
Next.js app, Supabase database, WhatsApp checkout, bank-transfer payment.

- Specs: [`specs/`](specs/) — start with `00-overview.md`
- Status: M0, M1, M2, M3, M5 and M6 done (admin catalogue, CSV import/export, cart, checkout, WhatsApp hand-off, tracking, admin orders and customers); home and product pages built. See `specs/m*.md`.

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
3. **Authentication → Sign In / Providers**: turn off "Allow new users to sign up".
4. **Authentication → Users → Add user**: your email and a strong password.
5. Edit the email in `supabase/make-owner.sql`, then run it in the SQL Editor.
6. **Authentication → URL Configuration**: set Site URL to the store's address and add
   `<site>/admin/auth/confirm` and `http://localhost:3000/admin/auth/confirm` as redirect URLs
   (password reset links land there).
7. **Project Settings → API Keys**: copy the URL, the publishable key and the secret key.

8. Set the store's WhatsApp number in the SQL Editor (orders open WhatsApp to this number):
   `update public.settings set whatsapp_number = '234XXXXXXXXXX' where id;`
9. Set the bank details sent to customers with payment instructions (until the Settings page lands in M7):
   `update public.settings set bank_name = 'Bank', account_name = 'JaraCharge', account_number = '0123456789' where id;`

Then sign in at `/admin/login`.

### 2. Vercel
1. Import this GitHub repo.
2. Add environment variables from `.env.example`
   (`NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`).
3. Deploy. The Hobby plan is fine while building; it doesn't allow commercial use, so move to
   Pro (or another host) before taking real orders.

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
