-- First drafts of the store's policy pages, written for how JaraCharge actually works
-- (WhatsApp orders, bank transfer, inspection before dispatch). Run once in the Supabase SQL editor,
-- then read every page in Admin → Pages and change anything that doesn't match what you'll do.
-- Only pages that still start with "Draft" are filled in; anything you've written is left alone.
--
-- Numbers to confirm before launch: delivery times, the 7-day return window, the 30-day
-- JaraCharge warranty, and the refund time. These are drafts, not legal advice.

update public.pages set body = v.body
from (values
('delivery', $md$
We deliver across Nigeria. Every order is checked and tested before it leaves us.

## How it works

1. You place your order on the website and send it to us on WhatsApp.
2. We confirm stock and tell you the delivery fee for your address. Nothing is charged until you agree.
3. You pay by bank transfer. We start once the payment shows in our account.
4. We buy, check and test your items, then pack and send them. You get a WhatsApp message when it's on the way.

## How long it takes

- **Lagos:** usually 1–2 working days after payment.
- **Other states:** usually 2–5 working days after payment.
- Items marked **"Ships in N days"** take that long to reach us from our supplier first.

We'll tell you if anything will take longer, before you pay.

## Delivery fees

The fee depends on your address and the size of the order. We confirm it on WhatsApp before you pay, and it's shown separately in your total.

## If a delivery fails

If the rider can't reach you, we'll call and WhatsApp you to arrange a new time. A second attempt to the same address is free. If you change the address after dispatch, a new delivery fee may apply.

## Check your order at delivery

Please open the package and check it before the rider leaves if you can. If anything is damaged or missing, tell us on WhatsApp the same day with a photo.
$md$),
('returns', $md$
We check every item before it ships, but if something isn't right, we'll fix it.

## Damaged, faulty or wrong items

Tell us on WhatsApp within **7 days** of delivery, with your order number and a photo or short video of the problem. We'll replace the item or refund you, and we pay for the return delivery.

## Changed your mind

You can return an unused item in its original, unopened packaging within **7 days** of delivery. You pay for the return delivery, and we refund the item price once it reaches us and we've checked it.

We can't take back items that have been opened or used for hygiene reasons (headsets, earphones) unless they're faulty.

## Refunds

Refunds go back to you by bank transfer within **5 working days** of us approving them. Delivery fees are refunded when the return is our fault.

## How to start a return

Message us on WhatsApp with your order number, the item and what went wrong. We'll reply with the next steps.

These terms don't affect your rights under the Federal Competition and Consumer Protection Act.
$md$),
('warranty', $md$
## JaraCharge warranty

Every item we sell is covered by us for **30 days** from delivery against faults that aren't caused by misuse, accidents, water or power surges. If an item stops working in that time, we'll repair, replace or refund it.

## Manufacturer warranty

Many products also carry the manufacturer's warranty, which can be longer. Where it applies we'll say so on the product page, and we'll help you make the claim.

## What isn't covered

- Damage from drops, liquid, power surges or using the wrong charger
- Normal wear, like scratches or worn ear cushions
- Items that have been opened up or repaired by someone else

## Making a claim

Message us on WhatsApp with your order number and a short video of the problem. Keep the box and accessories if you can.
$md$),
('terms', $md$
These terms apply when you order from JaraCharge.

## Orders

Placing an order on the website sends us your request; it isn't confirmed until we reply on WhatsApp with stock, the delivery fee and the total. We may decline an order, for example if an item is no longer available.

## Prices and payment

Prices are in naira and include any taxes. Delivery is added separately once we know your address. Payment is by bank transfer to the account we send you on WhatsApp. **We only ever send bank details from our official WhatsApp number, and we never ask for card details or passwords.**

## Stock and timing

Items marked "In stock" are with us. Items marked "Ships in N days" come from our suppliers and take that long to reach us first. If anything changes after you pay, we'll offer you a new date or a full refund.

## Inspection

We open, check and where possible test items before dispatch, and may photograph them for you. Seals may be opened for this.

## Returns and warranty

See our [returns policy](/policies/returns) and [warranty](/policies/warranty).

## Contact

Questions about an order: message us on WhatsApp from the [contact page](/contact).
$md$),
('privacy', $md$
This explains what personal data JaraCharge collects and what we do with it, in line with the Nigeria Data Protection Act 2023.

## What we collect

When you place an order: your name, phone number, delivery address, and email if you give it. We also keep the order itself (items, amounts, transfer reference) and our messages with you on WhatsApp.

If you sign up for the newsletter: your email address.

## Why

- To confirm, deliver and support your order, and to keep records we're required to keep.
- To send the newsletter, only if you signed up. Every email has a way to unsubscribe.

We don't sell your data, and we don't use it for advertising.

## Who sees it

Our team, the delivery company carrying your order (name, phone and address only), and the services that run our website and database. They only use it to provide their service to us.

## How long we keep it

Order records are kept for 6 years for accounting. Newsletter emails are kept until you unsubscribe.

## Your rights

You can ask to see the data we hold about you, correct it, or have it deleted where we don't need to keep it. Message us on WhatsApp from the [contact page](/contact) and we'll reply within 30 days.

## Visits to the website

We count page visits with Vercel Web Analytics, which doesn't use cookies or identify you.

## On this device

The website remembers your cart and your last delivery details on this device so you don't have to type them again. They stay in your browser and you can clear them at any time.
$md$),
('about', $md$
JaraCharge sells the gear people need to work well from home, a hub or anywhere with Wi-Fi: laptop stands, headsets, webcams, USB-C hubs, backup power and more.

## Why we started

Buying tech online in Nigeria too often means the wrong model, a missing cable or something that doesn't work when it arrives. So we check every order before it ships: the right model, nothing missing, and tested where it can be.

## How we work

- You order on the website and send it to us on WhatsApp.
- We confirm stock and delivery before you pay anything.
- You pay by bank transfer. No card needed.
- We check, pack and deliver, and keep you updated on WhatsApp.

Not sure what you need? Tell us how you work and your budget on [WhatsApp](/contact) and we'll suggest a setup.
$md$),
('faq', $md$
## How do I order?

Add items to your cart and check out. Your order opens in WhatsApp, already typed out. Send it, and we'll confirm stock and the delivery fee.

## How do I pay?

By bank transfer, after we've confirmed your order on WhatsApp. Use your order number as the narration. We only send bank details from our official WhatsApp number.

## Can I pay on delivery?

Not at the moment. Paying by transfer before dispatch lets us buy and test your items for you.

## How much is delivery?

It depends on where you are. We tell you the exact fee on WhatsApp before you pay. See the [delivery policy](/policies/delivery).

## What does "Ships in 3 days" mean?

The item comes from one of our suppliers and takes about that long to reach us before we check and send it.

## Do you test the items?

Yes. Before dispatch we check it's the right model, nothing is missing and, where it can be, that it powers on and works.

## Where's my order?

Use [Track order](/track) with your order number and phone number, or message us on WhatsApp.

## Something's wrong with my order

Message us on WhatsApp within 7 days with your order number and a photo. See [returns](/policies/returns).
$md$)
) as v(slug, body)
where public.pages.slug = v.slug
  and public.pages.body ~* '^\s*draft';

select slug, title, left(body, 60) as starts_with from public.pages order by slug;
