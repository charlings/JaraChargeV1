-- JaraCharge v1 schema: enums, tables, indexes, triggers.
-- Spec: specs/00-overview.md → "Data model".
-- Money columns are whole naira (integer). IDs are UUIDs.

-- ─── Enums ───────────────────────────────────────────────────────────────────

create type public.availability as enum ('in_stock', 'limited_stock', 'on_order', 'out_of_stock');
create type public.product_status as enum ('draft', 'published', 'archived');
create type public.order_status as enum (
  'pending_confirmation',
  'awaiting_payment',
  'paid',
  'processing',
  'ready_for_dispatch',
  'shipped',
  'delivered',
  'cancelled'
);
create type public.admin_role as enum ('owner', 'staff');

-- ─── Helpers ─────────────────────────────────────────────────────────────────

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ─── Admin users ─────────────────────────────────────────────────────────────

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role public.admin_role not null default 'staff',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ─── Catalogue ───────────────────────────────────────────────────────────────

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 60),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  image_path text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique check (sku ~ '^[A-Za-z0-9][A-Za-z0-9-]{1,39}$'),
  name text not null check (char_length(name) between 2 and 160),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category_id uuid not null references public.categories (id) on delete restrict,
  brand text,
  short_description text check (char_length(short_description) <= 160),
  description text,
  -- [{ "key": "Material", "value": "Aluminium" }, …]
  specs jsonb not null default '[]'::jsonb check (jsonb_typeof(specs) = 'array'),
  tags text[] not null default '{}',
  price_ngn integer not null check (price_ngn >= 0),
  compare_at_price_ngn integer check (compare_at_price_ngn is null or compare_at_price_ngn > price_ngn),
  availability public.availability not null default 'on_order',
  stock_qty integer check (stock_qty is null or stock_qty >= 0), -- null = not tracked
  lead_time_days integer check (lead_time_days is null or lead_time_days between 0 and 60),
  is_featured boolean not null default false,
  status public.product_status not null default 'draft',
  seo_title text,
  seo_description text,
  search tsvector,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index products_category_idx on public.products (category_id);
create index products_status_idx on public.products (status);
create index products_featured_idx on public.products (is_featured) where is_featured;
create index products_search_idx on public.products using gin (search);

create or replace function public.products_set_search()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.search :=
    setweight(to_tsvector('simple'::regconfig, coalesce(new.name, '')), 'A') ||
    setweight(to_tsvector('simple'::regconfig, coalesce(new.brand, '') || ' ' || coalesce(new.sku, '')), 'B') ||
    setweight(to_tsvector('simple'::regconfig, array_to_string(new.tags, ' ')), 'B') ||
    setweight(to_tsvector('simple'::regconfig, coalesce(new.short_description, '')), 'C');
  return new;
end;
$$;

create trigger products_search
before insert or update of name, brand, sku, tags, short_description on public.products
for each row execute function public.products_set_search();

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products (id) on delete cascade,
  storage_path text not null,
  alt text not null default '',
  sort_order integer not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index product_images_product_idx on public.product_images (product_id, sort_order);
create unique index product_images_one_primary on public.product_images (product_id) where is_primary;

-- ─── Suppliers (owner only) ──────────────────────────────────────────────────

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  contact_name text,
  phone text,
  whatsapp text,
  location text,
  notes text,
  score integer check (score is null or score between 0 and 100),
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.product_suppliers (
  product_id uuid not null references public.products (id) on delete cascade,
  supplier_id uuid not null references public.suppliers (id) on delete cascade,
  cost_ngn integer not null check (cost_ngn >= 0),
  is_preferred boolean not null default false,
  last_quoted_at date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (product_id, supplier_id)
);

create unique index product_suppliers_one_preferred on public.product_suppliers (product_id) where is_preferred;

-- ─── Bundles ─────────────────────────────────────────────────────────────────

create table public.bundles (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  image_path text,
  price_ngn integer not null check (price_ngn >= 0),
  status public.product_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.bundle_items (
  bundle_id uuid not null references public.bundles (id) on delete cascade,
  product_id uuid not null references public.products (id) on delete restrict,
  quantity integer not null default 1 check (quantity between 1 and 20),
  primary key (bundle_id, product_id)
);

-- ─── Customers and orders ────────────────────────────────────────────────────

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique check (phone ~ '^234[789][0-9]{9}$'),
  email text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (reference ~ '^JC-[0-9]{4}-[0-9]{4,}$'),
  customer_id uuid not null references public.customers (id) on delete restrict,
  -- Copied at order time so the order never changes if the customer record does.
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  address text not null,
  city text not null,
  state text not null,
  notes text,
  status public.order_status not null default 'pending_confirmation',
  subtotal_ngn integer not null check (subtotal_ngn >= 0),
  delivery_fee_ngn integer check (delivery_fee_ngn is null or delivery_fee_ngn >= 0),
  total_ngn integer generated always as (subtotal_ngn + coalesce(delivery_fee_ngn, 0)) stored,
  payment_reference text,
  paid_at timestamptz,
  -- Nine-point inspection checklist: { "supplier_confirmed": true, … }
  inspection jsonb not null default '{}'::jsonb check (jsonb_typeof(inspection) = 'object'),
  cancel_reason text,
  whatsapp_opened_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index orders_status_idx on public.orders (status, created_at desc);
create index orders_customer_idx on public.orders (customer_id);
create index orders_created_idx on public.orders (created_at desc);

create table public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  item_type text not null check (item_type in ('product', 'bundle')),
  product_id uuid references public.products (id) on delete set null,
  bundle_id uuid references public.bundles (id) on delete set null,
  -- Frozen at order time.
  name text not null,
  sku text,
  unit_price_ngn integer not null check (unit_price_ngn >= 0),
  quantity integer not null check (quantity between 1 and 50),
  line_total_ngn integer generated always as (unit_price_ngn * quantity) stored,
  -- For bundles: [{ "name": "…", "quantity": 1 }, …]
  components jsonb,
  created_at timestamptz not null default now(),
  check (not (product_id is not null and bundle_id is not null))
);

create index order_items_order_idx on public.order_items (order_id);
create index order_items_product_idx on public.order_items (product_id);

create table public.order_events (
  id bigint generated always as identity primary key,
  order_id uuid not null references public.orders (id) on delete cascade,
  from_status public.order_status,
  to_status public.order_status not null,
  note text,
  actor_id uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index order_events_order_idx on public.order_events (order_id, created_at);

-- Costs live in their own tables so staff (who can see orders) never see them.
create table public.order_costs (
  order_id uuid primary key references public.orders (id) on delete cascade,
  packaging_cost_ngn integer not null default 0 check (packaging_cost_ngn >= 0),
  delivery_cost_ngn integer not null default 0 check (delivery_cost_ngn >= 0),
  notes text,
  updated_at timestamptz not null default now()
);

create table public.order_item_costs (
  order_item_id uuid primary key references public.order_items (id) on delete cascade,
  unit_cost_ngn integer not null check (unit_cost_ngn >= 0),
  supplier_id uuid references public.suppliers (id) on delete set null,
  updated_at timestamptz not null default now()
);

create table public.order_counters (
  year integer primary key,
  last_number integer not null default 0
);

-- ─── Settings and content ────────────────────────────────────────────────────

create table public.settings (
  id boolean primary key default true check (id),
  store_name text not null default 'JaraCharge',
  whatsapp_number text check (whatsapp_number is null or whatsapp_number ~ '^234[789][0-9]{9}$'),
  bank_name text,
  account_name text,
  account_number text check (account_number is null or account_number ~ '^[0-9]{10}$'),
  announcement text,
  delivery_note text,
  socials jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table public.pages (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title text not null,
  body text not null default '',
  updated_at timestamptz not null default now()
);

-- ─── updated_at triggers ─────────────────────────────────────────────────────

do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'categories', 'products', 'product_images', 'suppliers', 'product_suppliers',
    'bundles', 'customers', 'orders', 'order_costs', 'order_item_costs', 'settings', 'pages'
  ] loop
    execute format(
      'create trigger %I_updated_at before update on public.%I for each row execute function public.set_updated_at()',
      t, t
    );
  end loop;
end;
$$;
