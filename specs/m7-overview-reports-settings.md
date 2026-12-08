# M7 — Overview, reports, settings

## Build
- `/admin` overview: orders today / this month, orders by status, paid revenue this month,
  estimated gross profit (owner), "needs attention" list.
- `/admin/reports` (owner): range picker (day/week/month); revenue and profit chart (Recharts);
  top products and categories; average order value. Profit = Σ(unit price − unit cost) × qty
  − packaging − delivery cost paid, for paid-or-later orders; orders without costs are flagged.
- `/admin/settings` (owner): store name, WhatsApp number (normalised), bank name, account name,
  10-digit account number, announcement, delivery note, socials, admin users (invite by email,
  set role, remove). `updateTag` for anything the store shows.
- `/admin/pages` (owner): edit policies/about/FAQ in Markdown with preview.

## Done when
- [ ] Report profit matches a hand calculation for 5 test orders.
- [ ] Changing the WhatsApp number changes checkout links without a deploy.
