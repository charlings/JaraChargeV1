# M5 — Cart and WhatsApp checkout

## Already built (ahead of M5)
- Cart drawer (`CartDrawer`): opens from the header and after every add to cart; quantity, remove,
  suggestions, order note (`useOrderNote`, send it as `notes` with the order), subtotal, Checkout link.
- Quick view popup on product cards.

## Built
- `/cart`: lines with quantity and remove, order note, summary. `checkCart` (Server Action) re-checks
  price and availability when the cart or checkout opens; `useCartCheck` applies it and shows
  "Your cart was updated" notices. Store `sync()` applies the result.
- `/checkout`: react-hook-form + `checkoutSchema` (shared with the server). Name, WhatsApp number,
  optional email, address, city, state (36 + FCT), note, consent, hidden honeypot. Details are
  remembered on the device for the next order.
- `placeOrder` (Server Action): validates, calls `create_order` with the secret key, maps database
  errors to friendly text, removes a sold-out item from the cart, returns the order page path.
- `/order/[reference]?k=…`: `k` is an HMAC of the reference (made with `SUPABASE_SECRET_KEY`, or
  `ORDER_LINK_SECRET` if set). Without a valid `k` the page shows nothing private, because
  references are sequential. Shows first name, items (combo contents listed), city and next steps.
- `/order/[reference]/whatsapp?k=…`: records `whatsapp_opened_at`, then 303s to `wa.me` with the
  order typed out. The order page sends the browser there once, 0.9 s after loading (same tab, so
  no pop-up blocker), and always shows an "Open WhatsApp" button.
- `/track`: order number + phone → `track_order` → status timeline, items, delivery fee and total once
  set. Rate limited to 10 lookups a minute per IP (per server instance).
- WhatsApp message lists what each combo contains.

## Setup
- Set the store's WhatsApp number (until Settings arrives in M7):
  `update public.settings set whatsapp_number = '234XXXXXXXXXX' where id;`

## Done when
- [x] Product → cart → checkout → saved order with the right total and a correct `wa.me` link.
  Tested end to end with Playwright against the real migrations and database functions on a local
  Postgres (29 checks). Re-run against a Supabase preview project once one exists.
- [x] Editing the price in localStorage does not change the saved order total.
- [ ] Works on a real Android phone: WhatsApp opens with the message ready to send.

## Notes
- Order items have no position column, so items with the same timestamp can list in any order.
