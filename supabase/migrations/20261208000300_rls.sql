-- JaraCharge v1 Row Level Security and storage.
-- Spec: specs/00-overview.md → "Security and access".
--
-- Public visitors (anon) can read the published catalogue and pages, nothing else.
-- Orders are created only through create_order() by server code.
-- Staff: orders and stock. Owner: everything, including supplier costs and profit.

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.suppliers enable row level security;
alter table public.product_suppliers enable row level security;
alter table public.bundles enable row level security;
alter table public.bundle_items enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_events enable row level security;
alter table public.order_costs enable row level security;
alter table public.order_item_costs enable row level security;
alter table public.order_counters enable row level security; -- no policies: nobody but functions
alter table public.settings enable row level security;
alter table public.pages enable row level security;

-- ─── profiles ────────────────────────────────────────────────────────────────

create policy "profiles: read own or owner" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or (select public.is_owner()));

create policy "profiles: owner manages" on public.profiles
  for all to authenticated
  using ((select public.is_owner()))
  with check ((select public.is_owner()));

-- ─── catalogue ───────────────────────────────────────────────────────────────

create policy "categories: public reads active" on public.categories
  for select to anon, authenticated
  using (is_active or (select public.is_admin()));

create policy "categories: owner writes" on public.categories
  for all to authenticated
  using ((select public.is_owner()))
  with check ((select public.is_owner()));

create policy "products: public reads published" on public.products
  for select to anon, authenticated
  using (
    (status = 'published' and exists (
      select 1 from public.categories c where c.id = category_id and c.is_active
    ))
    or (select public.is_admin())
  );

create policy "products: owner inserts" on public.products
  for insert to authenticated
  with check ((select public.is_owner()));

-- Staff may update, but products_staff_guard limits them to stock fields.
create policy "products: admins update" on public.products
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "products: owner deletes" on public.products
  for delete to authenticated
  using ((select public.is_owner()));

create policy "product_images: public reads for visible products" on public.product_images
  for select to anon, authenticated
  using (
    exists (
      select 1 from public.products p
      join public.categories c on c.id = p.category_id
      where p.id = product_id and p.status = 'published' and c.is_active
    )
    or (select public.is_admin())
  );

create policy "product_images: owner writes" on public.product_images
  for all to authenticated
  using ((select public.is_owner()))
  with check ((select public.is_owner()));

create policy "bundles: public reads published" on public.bundles
  for select to anon, authenticated
  using (status = 'published' or (select public.is_admin()));

create policy "bundles: owner writes" on public.bundles
  for all to authenticated
  using ((select public.is_owner()))
  with check ((select public.is_owner()));

create policy "bundle_items: public reads published" on public.bundle_items
  for select to anon, authenticated
  using (
    exists (select 1 from public.bundles b where b.id = bundle_id and b.status = 'published')
    or (select public.is_admin())
  );

create policy "bundle_items: owner writes" on public.bundle_items
  for all to authenticated
  using ((select public.is_owner()))
  with check ((select public.is_owner()));

-- ─── suppliers and costs: owner only ─────────────────────────────────────────

create policy "suppliers: owner only" on public.suppliers
  for all to authenticated
  using ((select public.is_owner()))
  with check ((select public.is_owner()));

create policy "product_suppliers: owner only" on public.product_suppliers
  for all to authenticated
  using ((select public.is_owner()))
  with check ((select public.is_owner()));

create policy "order_costs: owner only" on public.order_costs
  for all to authenticated
  using ((select public.is_owner()))
  with check ((select public.is_owner()));

create policy "order_item_costs: owner only" on public.order_item_costs
  for all to authenticated
  using ((select public.is_owner()))
  with check ((select public.is_owner()));

-- ─── customers and orders: admins only ───────────────────────────────────────

create policy "customers: admins read" on public.customers
  for select to authenticated
  using ((select public.is_admin()));

create policy "customers: admins update notes" on public.customers
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "orders: admins read" on public.orders
  for select to authenticated
  using ((select public.is_admin()));

-- orders_guard limits which columns can change and when; status goes via set_order_status().
create policy "orders: admins update" on public.orders
  for update to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "order_items: admins read" on public.order_items
  for select to authenticated
  using ((select public.is_admin()));

create policy "order_events: admins read" on public.order_events
  for select to authenticated
  using ((select public.is_admin()));

-- ─── settings and pages ──────────────────────────────────────────────────────

create policy "settings: admins read" on public.settings
  for select to authenticated
  using ((select public.is_admin()));

create policy "settings: owner updates" on public.settings
  for update to authenticated
  using ((select public.is_owner()))
  with check ((select public.is_owner()));

create policy "pages: public reads" on public.pages
  for select to anon, authenticated
  using (true);

create policy "pages: owner writes" on public.pages
  for all to authenticated
  using ((select public.is_owner()))
  with check ((select public.is_owner()));

-- ─── storage: product images ─────────────────────────────────────────────────
-- Public bucket: anyone can load images by URL. Only the owner can upload or delete.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

create policy "product-images: owner reads" on storage.objects
  for select to authenticated
  using (bucket_id = 'product-images' and (select public.is_owner()));

create policy "product-images: owner uploads" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'product-images' and (select public.is_owner()));

create policy "product-images: owner updates" on storage.objects
  for update to authenticated
  using (bucket_id = 'product-images' and (select public.is_owner()))
  with check (bucket_id = 'product-images' and (select public.is_owner()));

create policy "product-images: owner deletes" on storage.objects
  for delete to authenticated
  using (bucket_id = 'product-images' and (select public.is_owner()));
