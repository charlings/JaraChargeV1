# M1 — Database and admin auth ✅

## Done
- Migrations: schema, functions, RLS, storage bucket (`supabase/migrations`).
- `supabase/seed.sql` (categories, settings row, draft policy pages) and
  `supabase/sample-data.sql` (15 sample products, 3 bundles — dev/preview only).
- `tests/db/run.sh`: 9 test groups covering anon/staff/owner access, order creation,
  re-pricing, stock limits, tracking, every status rule, rate limit.

## Built (admin auth)
- `/admin/login`: email + password via a Server Action, "Forgot password?" sends a reset link
  (same answer whether or not the email exists). `/admin/auth/confirm` handles email links
  (`?code=` and `?token_hash=`), `/admin/update-password` sets the new password.
- `src/proxy.ts`: refreshes the session and redirects signed-out visitors to
  `/admin/login?next=…`; signed-in visitors skip the login page. `next` only ever points inside `/admin`.
- `src/lib/auth.ts`: `getSession()` (once per request), `requireUser()`, `requireAdmin()`,
  `requireOwner()`. No profile → `/admin/no-access`; staff on an owner page →
  `/admin/no-access?reason=owner`.
- Admin shell in `src/app/admin/(dashboard)`: grouped sidebar (Sell, Catalogue, Owner), drawer menu
  on phones, user card with sign-out. Owner links hidden for staff (`navForRole`). Placeholder
  pages for every section say which milestone fills them. Admin pages are `noindex`.
- Each admin page wraps its session check in `<Suspense>` so navigation stays instant
  (`loading.tsx` covers the rest).

## Still to do
- **Generated types** once the Supabase project exists:
  `npx supabase gen types typescript --project-id <id> > src/types/database.ts`, then type the clients.

## Original brief
1. **Admin login** at `/admin/login`: email + password with Supabase Auth (browser client),
   then redirect to `/admin`. "Forgot password" sends a reset email. No sign-up page.
2. **`src/proxy.ts`**: for `/admin/:path*` (except `/admin/login`), refresh the Supabase
   session cookie and redirect to `/admin/login` if there is no user. Read
   `node_modules/next/dist/docs/app/api-reference/file-conventions/proxy.md` first.
3. **`requireAdmin()` / `requireOwner()`** in `src/lib/auth.ts`: server helpers that load the
   user and their `profiles.role`, and `redirect('/admin/login')` or throw if not allowed.
   Call at the top of every admin page and every admin Server Action.
4. **Admin shell** `src/app/admin/(dashboard)/layout.tsx`: sidebar (Overview, Orders,
   Products, Categories, Inventory, Import, Bundles, Suppliers*, Customers, Reports*,
   Settings*; *owner only), top bar with user name and sign-out. Not indexed by search engines.
5. **Generated types**: `npx supabase gen types typescript --project-id <id> > src/types/database.ts`
   and type the Supabase clients with it.

## Done when
- [x] Signed out, `/admin` redirects to `/admin/login`.
- [x] A signed-in user without a `profiles` row sees "No access" and can sign out.
- [x] Staff do not see Suppliers, Reports or Settings in the sidebar, and the pages refuse them.
- [x] `npm run test:db` still passes.
