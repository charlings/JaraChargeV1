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
- [ ] A test order moves pending → delivered with every event logged and the right actor.
- [ ] Each blocked transition shows the reason in plain words.
- [ ] Staff never see the cost panel.
