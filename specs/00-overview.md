# JaraCharge — overview and rules (read before every milestone)

JaraCharge is a curated Nigerian online store for remote workers, freelancers and tech
professionals. One Next.js app holds the **storefront** and a private **admin dashboard**
at `/admin`, sharing one Supabase database.

This file is the build-facing summary of the product requirements.

## How an order works (v1)

1. Customer builds a cart (browser, localStorage).
2. Checkout posts to a **Server Action** → validates with Zod → calls the database function
   `create_order(payload)` with the **secret key**. The function re-prices everything from the
   database, saves customer + order + items + first event, and returns a reference `JC-YYYY-NNNN`.
3. Browser is redirected to `/order/[reference]`, which sets `window.location.href` to a
   `wa.me` link with the prefilled order message (and shows an "Open WhatsApp" button).
   Never call `window.open` after an `await` — pop-up blockers stop it.
4. Owner confirms stock + delivery fee on WhatsApp, sends bank details from the admin
   ("Send payment details" builds a `wa.me` link to the customer), verifies the transfer in
   the bank app, marks the order Paid, buys from the supplier, inspects, ships.

No payment gateway, no WhatsApp API in v1. Both are deliberate (cost).

## Non-negotiable rules

- **Never trust prices from the browser.** Only `create_order` sets order prices.
- **Never expose supplier costs or profit** outside the owner's admin views.
  Costs live in `product_suppliers`, `order_costs`, `order_item_costs` (owner-only RLS).
- **Never use the secret key** (`createAdminClient`) for anything except: `create_order`,
  `mark_whatsapp_opened`, server-side image fetching for CSV import. Admin reads/writes use the
  signed-in session (`createClient` in `src/lib/supabase/server.ts`) so RLS applies.
- **Status changes only via `set_order_status()`**. The `orders_guard` trigger blocks direct
  status/price edits; only `notes`, `delivery_fee_ngn`, `inspection`, `address/city/state`
  are directly editable, each at the right stage.
- **Never call a supplier-backed product "In stock".** Use `on_order` + `lead_time_days`.
- Money is whole naira `integer`, columns end in `_ngn`. Format with `src/lib/money.ts`.
- Phones are stored as `234XXXXXXXXXX`. Normalise with `src/lib/phone.ts`.
- WhatsApp text comes only from `src/lib/whatsapp.ts` (tested). Use "N", not "₦", in messages.
- Every image has alt text. Mobile first. Keyboard accessible.

## Stack and conventions

| Area | Choice |
| --- | --- |
| Framework | Next.js 16 App Router, TypeScript, Turbopack. **Read `node_modules/next/dist/docs/` before using an API** — this version differs from older training data (see AGENTS.md). |
| Rendering | `cacheComponents: true`. Cache catalogue reads with `"use cache"` + `cacheLife` + `cacheTag('products' \| 'categories' \| 'bundles')` using `createPublicClient()` (no cookies). After admin writes call `updateTag(...)` in the Server Action. Wrap uncached/request data in `<Suspense>`. |
| Request interception | `src/proxy.ts` (Next 16 renamed middleware → proxy). Optimistic admin redirect only; real checks happen in each Server Action. |
| UI | Tailwind v4 with brand tokens in `src/app/globals.css` (`bg-navy`, `text-blue`, `bg-offwhite`, `text-slate`, `border-line`, `font-display`, `rounded-card`, `rounded-control`). Components in `src/components/ui` (shadcn style, hand-written). Icons: lucide-react. Toasts: sonner. |
| Forms | react-hook-form + zod. One Zod schema per entity in `src/features/<feature>/schema.ts`, shared by form, Server Action and CSV import. |
| State | Cart: zustand `persist` in `src/features/cart/store.ts`. Render counts only after hydration (`useHydrated`). |
| Data | Supabase Postgres. **Migrations in `supabase/migrations` are the source of truth for the data model.** New change = new migration file; never edit an applied one. |
| Tests | `npm test` (Vitest, pure logic), `npm run test:db` (migrations + RLS + order rules on a throwaway Postgres). Add a DB test for every new rule. Playwright for end-to-end from M5. |
| Fonts | `@fontsource-variable/inter` and `manrope` (no network fetch at build). |

## Data model (summary — see migrations)

Tables: `profiles` (admin users: owner/staff), `categories`, `products`, `product_images`,
`suppliers`, `product_suppliers` (costs), `bundles`, `bundle_items`, `customers`, `orders`,
`order_items`, `order_events`, `order_costs`, `order_item_costs`, `order_counters`, `settings`
(single row), `pages` (policies, about, FAQ), `newsletter_subscribers` (via `subscribe_newsletter()`).

Functions: `create_order(jsonb)`, `set_order_status(order_id, to, note, payment_reference)`,
`track_order(reference, phone)`, `mark_whatsapp_opened(reference)`, `public_settings()`,
`is_admin()`, `is_owner()`, `inspection_keys()`.

Order statuses: `pending_confirmation → awaiting_payment → paid → processing →
ready_for_dispatch → shipped → delivered`, `cancelled` from any state before `shipped`.
Rules: awaiting_payment needs a delivery fee; paid needs a payment reference; ready_for_dispatch
needs all nine inspection keys true; cancelled needs a reason.

Error messages raised by the database (map these to friendly text in the UI):
`INVALID_NAME`, `INVALID_PHONE`, `INVALID_EMAIL`, `INVALID_ADDRESS`, `INVALID_CITY`,
`INVALID_STATE`, `INVALID_NOTES`, `INVALID_ITEMS`, `INVALID_QUANTITY`, `ITEM_UNAVAILABLE`,
`INSUFFICIENT_STOCK`, `RATE_LIMITED`, `NOT_AUTHORIZED`, `ORDER_NOT_FOUND`,
`TRANSITION_NOT_ALLOWED`, `DELIVERY_FEE_REQUIRED`, `PAYMENT_REFERENCE_REQUIRED`,
`INSPECTION_INCOMPLETE`, `CANCEL_REASON_REQUIRED`, `FIELD_NOT_EDITABLE`, `ORDER_LOCKED`.

## Brand and design

Navy `#14243A`, blue `#3978F6`, night `#06080C` (hero), stage grey `#F1F3F6` (product tiles),
slate `#687789`, ok `#1F9D61`, warn `#E08A12`. Headings Manrope ExtraBold, body Inter.
Tagline: "Everything your workspace needs." Hero line: "Fully charged."

- **Studio look** (reference: premium electronics stores): black hero with a cut-out product on a
  pedestal and a blue light streak; dark feature bar; uppercase nav, section titles and buttons;
  every product sits alone on a soft grey stage (`bg-stage`), never on a busy photo.
- **Product photos must be cut-outs or shot on plain white.** Cut-outs (transparent WebP/PNG) sit on
  the grey directly; white-background photos blend in via `mix-blend-multiply`. Lifestyle photos are
  only for banners.
- **Charge meter** (`AvailabilityMeter`) replaces star ratings: four bars show how ready an item is to
  ship. We have no reviews yet, so we never show stars or review counts.
- Reuse `ProductCard`, `AddToCartButton`, `AvailabilityMeter`, `ProductGallery`, `ProductPurchase`,
  `QuickView`, `CartDrawer`, `ComboCarousel`, `NewsletterForm`.
- **Image quality**: product images use `quality={92}`, big photos `quality={85}` (allowed values in
  `next.config.ts` → `images.qualities`). Always pass an accurate `sizes`. Upload product photos at least
  1200 px on the long side so they stay sharp on retina screens.
- **Motion**: product images "breathe" on hover (`.breathe`), sections ease in on scroll (`.reveal`),
  combos autoplay; everything stops under `prefers-reduced-motion`.
- **Popups**: quick view, cart drawer, newsletter popup (once, after 25 s, never on checkout) are native
  `<dialog>`s. No fake "someone just bought…" notifications and no fake countdown timers.
- Sample imagery: `/public/sample/*.webp` (Unsplash photos with backgrounds removed, free licence) and
  a few Unsplash CDN banners (`src/features/catalog/photos.ts`). Without Supabase env vars, catalogue
  queries return `sample-catalog.ts`.

## Definition of done (every milestone)

- `npm run check` and `npm run build` pass; `npm run test:db` passes if SQL changed.
- Works at 390 px and 1366 px wide; no console errors on the pages touched.
- The milestone's "Done when" checks are met and noted in the PR description.
- `specs/` updated if behaviour changed.
