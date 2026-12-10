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
- [x] Report profit matches a hand calculation for 5 test orders.
- [x] Changing the WhatsApp number changes checkout links without a deploy.

## Built
- Profit = what the customer paid (items + delivery fee) − Σ(unit cost × qty) − packaging − delivery
  paid. This counts the delivery fee charged as income, so it matches the "Costs and profit" panel on
  each order (the formula above leaves the fee out). Orders count once paid, on the Lagos day they were
  marked paid. Pure maths in `src/features/admin/report.ts`, checked against a hand calculation of
  5 orders in `src/lib/__tests__/report.test.ts` and again in the browser.
- `/admin` overview: orders today and this month, a "Needs you" list (new orders, not confirmed after
  2 h, unpaid after 24 h, paid and waiting to be processed, ready to ship), orders by status, paid
  sales this month. The owner also sees profit this month; lines without a cost are estimated from
  the preferred supplier price (a setup from its items) and the tile says so.
- `/admin/reports` (owner): last 30 days by day, 12 weeks by week (Monday start), 12 months by month.
  Sales, paid orders, average order, profit and margin; sales (bars) and profit (line) chart with
  Recharts and a table view; paid orders missing costs listed with links; top products and categories.
- `/admin/settings` (owner): store name (used in WhatsApp messages), WhatsApp number (any Nigerian
  format, stored as 234…), bank name, account name, 10-digit account number, announcement (`|`
  splits it), delivery note, social links (checked against each site; shown in the footer).
  Checkout reads the number per request, so a change applies to the next order without a deploy.
- Admin users: add someone by name, email and role. Instead of relying on Supabase's invite email
  (which needs template changes for this app's sign-in route), the owner gets a one-time sign-in link
  to copy or send on WhatsApp; it opens "Set your password". "Sign-in link" makes a fresh one.
  Owners can't change their own role or remove themselves, so there is always an owner. Removing
  someone deletes their login.
- `/admin/pages` (owner): edit each page's title and Markdown with a live preview (side by side on
  wide screens, tabs on phones). Pages still starting with "Draft" are marked.
- No new migrations.
