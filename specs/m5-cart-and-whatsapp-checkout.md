# M5 — Cart and WhatsApp checkout

## Already built (ahead of M5)
- Cart drawer (`CartDrawer`): opens from the header and after every add to cart; quantity, remove,
  suggestions, order note (`useOrderNote`, send it as `notes` with the order), subtotal, Checkout link.
- Quick view popup on product cards.

## Build
- `/cart` page using `useCart` (same contents as the drawer): image, name, unit price,
  quantity stepper (1 to `maxQuantity`), remove, subtotal, "Delivery fee confirmed on WhatsApp".
- On opening the cart and on `/checkout`, re-check lines with a Server Action
  `refreshCart(lines)` → current price, availability, max quantity. Show changes
  ("Price changed from ₦X to ₦Y", "No longer available — removed") before continuing.
- `/checkout` form (react-hook-form + zod): full name, WhatsApp number (normalise with
  `normalizeNigerianPhone`), email (optional), address, city, state (36 states + FCT),
  notes, policy consent checkbox, hidden honeypot field. Order summary beside it.
- Server Action `placeOrder`: honeypot → reject quietly; validate; call `create_order` with the
  secret key; map DB errors to friendly messages; on success clear the cart and
  `redirect('/order/' + reference)`.
- `/order/[reference]`: server-loads the order via the secret key **only by reference**, shows
  items and next steps, calls `mark_whatsapp_opened`, and a small client component sets
  `window.location.href = waLink(settings.whatsapp_number, buildOrderMessage(...))` once.
  Big "Open WhatsApp" button as fallback. Show only first name and items, not address/phone.
- `/track`: form (reference + phone) → `track_order` → status timeline. Rate-limit by IP
  (e.g. 10/min) in the Server Action.
- Playwright: product → add → cart → checkout → order page has a correct `wa.me` link.

## Done when
- [ ] Playwright test passes end to end against a Supabase preview database.
- [ ] Editing the price in localStorage does not change the saved order total.
- [ ] Works on a real Android phone: WhatsApp opens with the message ready to send.
