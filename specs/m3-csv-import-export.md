# M3 — CSV import and export ✅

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

## Built
- `src/features/admin/csv.ts` (pure, shared by browser and server): columns, cell parsers, `validateRow(s)`,
  `productToRow`. The browser preview and the server import run the same checks.
- Only the columns present in the file change an existing product (a file with `sku,price_ngn` updates
  prices only). An empty cell in a present column clears it; required fields can't be cleared. An empty
  `status` keeps the current one. Slug and SEO fields are never changed by an import.
- Preview: new / to update / unchanged / with errors, an error table (row · column · problem) and a
  "what will change" table listing changed columns. Import stays disabled while errors remain unless
  "Skip the N rows with errors" is ticked.
- `importBatch` (≤ 50 rows per call, rows carry their spreadsheet row numbers) re-checks against the
  current database, inserts (slug from name, `-2`… if taken) or updates, and saves the supplier in the
  file as the preferred one.
- `importProductImages` runs once per product: downloads only new links (links the product already has
  are skipped), 10 s timeout, ≤ 5 MB, images only, every redirect checked, private/local addresses
  refused (`IMPORT_ALLOW_PRIVATE_URLS=1` lifts this for local tests only), ≥ 800 px, converted to WebP
  ≤ 1600 px with sharp. Failures are listed; the product still imports.
- Export: `/admin/products/export.csv` (owner adds `supplier`, `supplier_cost_ngn` from the preferred
  supplier). UTF-8 with BOM for Excel; cells that look like formulas are escaped with `'`, which the
  importer removes again. Template: `/admin/import/template.csv` with two examples using real categories.
- Import is owner only (menu link hidden for staff).
- Limitation: `;` inside a spec value isn't supported (it separates specs).

## Done when
- [x] Export → edit 10 rows → import updates exactly those 10 (tested end to end; the other rows keep
  their `updated_at`).
- [x] A file with 3 bad rows shows 3 clear errors and imports nothing until fixed or skipped.
- [x] Unit tests for the CSV row parser (specs, tags, booleans, numbers, formulas, merging, errors).
