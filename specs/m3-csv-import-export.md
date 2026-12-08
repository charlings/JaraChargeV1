# M3 — CSV import and export

Upsert by `sku`. Never deletes. Export uses the same columns, so export → edit in Sheets → import works.

| Column | Required | Format |
| --- | --- | --- |
| sku | yes | `^[A-Za-z0-9][A-Za-z0-9-]{1,39}$`, unique |
| name | yes | 2–160 chars |
| category | yes | existing category slug |
| price_ngn | yes | whole number ≥ 0 |
| availability | yes | in_stock / limited_stock / on_order / out_of_stock |
| status | no (draft) | draft / published / archived |
| brand, short_description (≤160), description | no | text |
| specs | no | `Key: value; Key: value` |
| compare_at_price_ngn | no | whole number > price |
| stock_qty, lead_time_days | no | whole numbers (blank stock = not tracked) |
| tags | no | separated by `\|` |
| image_urls | no | URLs separated by `\|`, first = primary |
| featured | no | true / false |
| supplier, supplier_cost_ngn | no, owner only | existing supplier name; whole number |

## Flow
1. `/admin/import`: download template (with 2 example rows), choose file (≤ 1,000 rows).
2. Parse in the browser with Papa Parse; validate each row with the product Zod schema.
3. Preview: counts to create / update / with errors; error table "Row 14 · category · 'power' does not exist".
4. Import (Server Action, batches of 50): upsert products, supplier costs.
5. Images: a Server Action downloads each URL (timeout 10 s, ≤ 5 MB, image types only),
   converts to WebP (sharp), uploads to Storage, creates `product_images`. Failures listed; product still imports.
6. Summary + `updateTag('products')`.
7. `/admin/products` → Export CSV (owner includes supplier columns, staff does not).

## Done when
- [ ] Export → edit 10 rows → import updates exactly those 10.
- [ ] A file with 3 bad rows shows 3 clear errors and imports nothing until fixed or skipped.
- [ ] Unit tests for the CSV row parser (specs, tags, booleans, numbers).
