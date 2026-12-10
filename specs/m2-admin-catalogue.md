# M2 — Admin catalogue ✅

## Build
- **Categories** (owner): list with drag or arrow reorder (`sort_order`), create/edit (name, slug
  auto from name, description, image, active). Hidden category hides its products in the store.
- **Products** (owner): table (image, name, SKU, category, price, availability, status, featured)
  with search and filters. Create/edit form, fields per `products` table. Specs as key–value rows.
  Slug auto-generated, editable. Duplicate and Archive actions. Status draft/published/archived.
- **Product images**: upload many to bucket `product-images` at `products/<product_id>/<uuid>.webp`.
  Resize in the browser to max 1600 px and convert to WebP (~300 KB) before upload. Reorder,
  set primary, edit alt text (required), delete (removes the storage object too).
- **Inventory** (staff + owner): one table, inline edit of availability, stock count, lead time.
  Bulk "set availability". Staff can only change these fields (DB enforces it).
- **Suppliers** (owner): CRUD with score 0–100. On the product form, an owner-only panel links
  suppliers with cost, preferred flag, last quoted date, and shows margin %.
- **Bundles** (owner): name, slug, description, image, items with quantities, price; show the
  items' total and the saving.
- After every write: `updateTag('products' | 'categories' | 'bundles')`.

## Built
- Admin kit: `src/components/admin/ui.tsx` (buttons, inputs, naira input, badges, table),
  `ConfirmButton`, `ImageField`, `ListFilters` (search + filters kept in the URL).
- Schemas in `src/features/admin/schemas.ts` (shared by forms and Server Actions); amounts can be
  typed with commas. Errors come back per field; unique clashes are read from the constraint name
  (RLS hides the clashing value).
- Reads in `src/features/admin/queries.ts` use the signed-in session, so RLS decides what staff see.
- Actions in `src/features/admin/actions/*`: categories, products, images, suppliers, combos. Each
  checks the role, validates, writes with the session client and calls `updateTag`.
- Categories: list with up/down reorder, create/edit with photo, show/hide, delete when empty.
- Products: list (search, category, status, availability; archived hidden by default), duplicate as
  draft, archive/restore. Form: details, specs rows, SEO preview, status, featured, price and
  compare-at, availability/stock/lead time, category, SKU, brand, tags, sticky save bar.
- Photos: resized in the browser to ≤1600 px WebP (banners ≤2400 px), photos under 800 px are
  refused, stored at `products/<product_id>/<uuid>.webp`; reorder, main photo, alt text, delete
  (removes the file too, next photo becomes main).
- Inventory (owner and staff): inline availability/stock/lead time, bulk availability.
- Suppliers (owner): list, create/edit with score, delete; product page panel with cost, preferred,
  last quoted, margin badge and profit per unit.
- Combos: items picker with quantities, items total, saving (amount and %), background photo,
  status. `set_bundle_items()` (migration `20261210000100`) replaces items in one step.
- Staff menu hides Categories, Suppliers, Reports and Settings.

## Done when
- [x] The owner can create products with photos (tested end to end: create, validate, photos,
  costs, publish, duplicate, archive, combo).
- [x] Staff can change availability but cannot see costs or edit prices (UI refuses the editor;
  the database refuses price changes with `NOT_AUTHORIZED`).
- [x] A published product appears in a public `select` straight away; a draft never does.
- [ ] Time the 15 launch products with real photos (needs the real catalogue).
