# M6 — Admin orders

## Build
- `/admin/orders`: tabs per status with counts; search by reference, name, phone; date filter.
  Flag rows: "WhatsApp not opened", pending > 2 h, awaiting payment > 24 h.
- `/admin/orders/[id]`:
  - Customer block (name, phone, address) with **Message customer** (`wa.me` to their number).
  - Items (frozen prices), subtotal, delivery fee input (editable while pending/awaiting), total.
  - Actions follow `set_order_status` rules: Confirm & send payment details (requires fee; opens
    `buildPaymentDetailsMessage` link, then moves to awaiting_payment), Mark paid (requires transfer
    reference), Start processing, Ready for dispatch (requires checklist), Shipped, Delivered, Cancel (reason).
    One-tap WhatsApp templates for Paid / Shipped / Delivered.
  - Inspection checklist: 9 checkboxes (`inspection_keys()`), editable while paid/processing.
  - Timeline from `order_events` with actor names.
  - Owner only: per-line purchase cost + supplier, packaging cost, delivery cost paid, actual profit.
  - Notes (always editable).
- `/admin/customers`: list (orders, total spent, last order), detail with order history and notes.

## Done when
- [x] A test order moves pending → delivered with every event logged and the right actor.
- [x] Each blocked transition shows the reason in plain words.
- [x] Staff never see the cost panel.

## Built
- Migration `20261211000100_admin_directory.sql`: `admin_directory()` gives admins the names of all
  admins (for the timeline) without opening up `profiles`. Staff still read only their own profile.
- `/admin/orders`: status tabs with counts, search (reference, name, phone; `080…` matches `23480…`),
  date filter (today / 7 days / 30 days, Lagos time), flags for WhatsApp not opened, pending over 2 h and
  awaiting payment over 24 h (from the last move to awaiting payment).
- `/admin/orders/[id]`: one "Next step" card per status. Sending payment details opens WhatsApp with
  `buildPaymentDetailsMessage` and moves the order to awaiting payment; it's blocked with a reason until a
  delivery fee is saved and bank details are set. Mark paid needs the transfer reference. Every database
  refusal (`orderErrorMessage`) shows in plain words and the page refreshes to the latest state.
  One-tap messages for paid, shipped and delivered (`buildStatusMessage`).
- Inspection ticks save straight away; Ready for dispatch stays disabled until all 9 are ticked.
- Owner-only costs: unit cost and supplier per line (suggested from the preferred supplier), packaging,
  delivery paid, live profit and margin.
- Timeline with names ("Customer" for the order itself), order notes always editable.
- `/admin/customers`: search, orders, total spent (paid onwards), last order; detail with history, notes
  and a WhatsApp link.
- Checked in a browser against a local database: an order goes pending → delivered (owner, then staff),
  events logged with the right person, a check unticked by someone else is refused with the reason,
  staff get no cost panel and no cost rows, cancelling needs a reason.
