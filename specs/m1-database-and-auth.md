# M1 — Database and admin auth (database ✅, auth to do)

## Done
- Migrations: schema, functions, RLS, storage bucket (`supabase/migrations`).
- `supabase/seed.sql` (categories, settings row, draft policy pages) and
  `supabase/sample-data.sql` (15 sample products, 3 bundles — dev/preview only).
- `tests/db/run.sh`: 9 test groups covering anon/staff/owner access, order creation,
  re-pricing, stock limits, tracking, every status rule, rate limit.

## To build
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
- [ ] Signed out, `/admin` redirects to `/admin/login`.
- [ ] A signed-in user without a `profiles` row sees "No access" and can sign out.
- [ ] Staff do not see Suppliers, Reports or Settings in the sidebar, and the pages refuse them.
- [ ] `npm run test:db` still passes.
