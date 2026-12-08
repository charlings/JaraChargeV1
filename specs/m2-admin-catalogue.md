# M2 — Admin catalogue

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

## Done when
- [ ] The owner can create the 15 launch products with photos in under an hour.
- [ ] Staff can change availability but cannot see costs or edit prices (UI and DB).
- [ ] A published product appears in a public `select` within a minute; a draft never does.
