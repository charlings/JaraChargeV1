# M0 — Foundation ✅ done

## Delivered
- Next.js 16 + TypeScript + Tailwind v4 app, brand tokens, Inter/Manrope via fontsource.
- Store layout: announcement bar, header (desktop nav, mobile menu, search, cart count), footer.
- Home page: hero with category tiles, how ordering works, why JaraCharge, help band.
- Helpers with tests: `money.ts`, `phone.ts`, `whatsapp.ts`; cart store.
- Supabase clients: `server.ts` (session), `public.ts` (cached catalogue), `admin.ts` (secret key), `client.ts` (browser).
- CI: lint, typecheck, unit tests, build, database tests.

## Done when
- [x] `npm run build` passes with no env vars set.
- [x] Home page renders correctly at 390 px and 1366 px.
- [ ] Vercel preview deploy from `main` (needs the owner to connect the repo).
