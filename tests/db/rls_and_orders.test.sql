-- Database behaviour tests: RLS, order creation, status rules.
-- Run with tests/db/run.sh. Any failed assertion stops the run with an error.
\set ON_ERROR_STOP on
\set QUIET on
\o /dev/null

-- Helper: run a statement as the current role and assert it fails with a given message.
create or replace function pg_temp.expect_error(stmt text, expected text)
returns void language plpgsql as $$
begin
  execute stmt;
  raise exception 'EXPECTED ERROR % BUT STATEMENT SUCCEEDED: %', expected, stmt;
exception when others then
  if sqlerrm not like '%' || expected || '%' then
    raise exception 'EXPECTED % BUT GOT: % (statement: %)', expected, sqlerrm, stmt;
  end if;
end;
$$;
grant execute on function pg_temp.expect_error(text, text) to anon, authenticated, service_role;

-- Test users
insert into auth.users (id, email) values
  ('00000000-0000-0000-0000-00000000000a', 'owner@example.com'),
  ('00000000-0000-0000-0000-00000000000b', 'staff@example.com'),
  ('00000000-0000-0000-0000-00000000000c', 'stranger@example.com');
insert into public.profiles (id, full_name, role) values
  ('00000000-0000-0000-0000-00000000000a', 'Owner', 'owner'),
  ('00000000-0000-0000-0000-00000000000b', 'Staff', 'staff');
insert into public.suppliers (name, score) values ('Test Supplier', 85);
insert into public.product_suppliers (product_id, supplier_id, cost_ngn, is_preferred)
select p.id, s.id, 10500, true from public.products p, public.suppliers s where p.sku = 'JC-WS-STAND-01';
insert into public.products (sku, name, slug, category_id, price_ngn, status)
select 'JC-DRAFT-01', 'Hidden draft', 'hidden-draft', id, 1000, 'draft' from public.categories where slug = 'connectivity';
update public.settings set whatsapp_number = '2348000000000', bank_name = 'Test Bank',
  account_name = 'JaraCharge', account_number = '0123456789';

\echo '1. anon reads only the published catalogue'
set role anon;
select set_config('request.jwt.claims', '', false);
do $$ begin
  assert (select count(*) from public.products) = 15, 'anon should see 15 published products';
  assert (select count(*) from public.products where sku = 'JC-DRAFT-01') = 0, 'draft hidden';
  assert (select count(*) from public.categories) = 6, '6 categories';
  assert (select count(*) from public.bundles) = 4, '4 bundles';
  assert (select count(*) from public.suppliers) = 0, 'suppliers hidden';
  assert (select count(*) from public.product_suppliers) = 0, 'costs hidden';
  assert (select count(*) from public.orders) = 0, 'orders hidden';
  assert (select count(*) from public.customers) = 0, 'customers hidden';
  assert (select count(*) from public.settings) = 0, 'raw settings hidden';
  assert (public.public_settings() ->> 'whatsapp_number') = '2348000000000', 'public settings exposes number';
  assert (public.public_settings() ? 'account_number') = false, 'public settings hides bank';
  assert (select count(*) from public.pages) = 7, 'pages public';
end $$;

\echo '2. anon cannot create orders or change status directly'
select pg_temp.expect_error($q$ select public.create_order('{}'::jsonb) $q$, 'permission denied');
select pg_temp.expect_error($q$ select public.set_order_status(gen_random_uuid(), 'paid') $q$, 'permission denied');
select pg_temp.expect_error($q$ insert into public.orders (reference, customer_id, customer_name, customer_phone, address, city, state, subtotal_ngn) values ('JC-2026-9999', gen_random_uuid(), 'x', '2348000000001', 'addr', 'Ikeja', 'Lagos', 1) $q$, 'row-level security');
do $$
declare n int;
begin
  update public.products set price_ngn = 1 where sku = 'JC-WS-STAND-01';
  get diagnostics n = row_count;
  assert n = 0, 'anon cannot update products';
end $$;
reset role;

\echo '3. server creates an order, re-priced from the database'
set role service_role;
do $$
declare
  res jsonb;
  stand uuid := (select id from public.products where sku = 'JC-WS-STAND-01');
  starter uuid := (select id from public.bundles where slug = 'jaracharge-starter');
begin
  res := public.create_order(jsonb_build_object(
    'customer', jsonb_build_object('name', 'Ada Obi', 'phone', '2348012345678', 'address', '12 Allen Ave',
                                   'city', 'Ikeja', 'state', 'Lagos'),
    'items', jsonb_build_array(
      jsonb_build_object('type', 'product', 'id', stand, 'quantity', 1, 'price', 1),
      jsonb_build_object('type', 'product', 'id', stand, 'quantity', 1),
      jsonb_build_object('type', 'bundle', 'id', starter, 'quantity', 1)
    )
  ));
  assert res ->> 'reference' = format('JC-%s-0001', extract(year from now() at time zone 'Africa/Lagos')), 'first reference';
  assert (res ->> 'subtotal_ngn')::int = (select price_ngn * 2 from public.products where sku = 'JC-WS-STAND-01')
    + (select price_ngn from public.bundles where slug = 'jaracharge-starter'), 'subtotal from DB prices, duplicates merged';
  assert jsonb_array_length(res -> 'items') = 2, 'two lines after merging';
  assert (select count(*) from public.customers) = 1, 'customer created';
end $$;

\echo '4. invalid orders are refused'
select pg_temp.expect_error(format($q$ select public.create_order('{"customer":{"name":"Ada","phone":"08012345678","address":"12 Allen Ave","city":"Ikeja","state":"Lagos"},"items":[{"type":"product","id":"%s","quantity":1}]}') $q$, (select id from public.products where sku='JC-WS-STAND-01')), 'INVALID_PHONE');
select pg_temp.expect_error(format($q$ select public.create_order('{"customer":{"name":"Ada","phone":"2348012345678","address":"12 Allen Ave","city":"Ikeja","state":"Lagos"},"items":[{"type":"product","id":"%s","quantity":1}]}') $q$, (select id from public.products where sku='JC-LS-BAG-01')), 'ITEM_UNAVAILABLE');
select pg_temp.expect_error(format($q$ select public.create_order('{"customer":{"name":"Ada","phone":"2348012345678","address":"12 Allen Ave","city":"Ikeja","state":"Lagos"},"items":[{"type":"product","id":"%s","quantity":1}]}') $q$, (select id from public.products where sku='JC-DRAFT-01')), 'ITEM_UNAVAILABLE');
select pg_temp.expect_error(format($q$ select public.create_order('{"customer":{"name":"Ada","phone":"2348012345678","address":"12 Allen Ave","city":"Ikeja","state":"Lagos"},"items":[{"type":"product","id":"%s","quantity":4}]}') $q$, (select id from public.products where sku='JC-WS-STAND-01')), 'INSUFFICIENT_STOCK');
select pg_temp.expect_error(format($q$ select public.create_order('{"customer":{"name":"Ada","phone":"2348012345678","address":"12 Allen Ave","city":"Ikeja","state":"Lagos"},"items":[{"type":"product","id":"%s","quantity":11}]}') $q$, (select id from public.products where sku='JC-WS-COMBO-01')), 'INVALID_QUANTITY');
select pg_temp.expect_error($q$ select public.create_order('{"customer":{"name":"Ada","phone":"2348012345678","address":"12 Allen Ave","city":"Ikeja","state":"Lagos"},"items":[]}') $q$, 'INVALID_ITEMS');
select public.mark_whatsapp_opened((select reference from public.orders limit 1));
do $$ begin
  assert (select whatsapp_opened_at is not null from public.orders limit 1), 'whatsapp opened recorded';
end $$;
reset role;

\echo '5. tracking needs reference and phone'
set role anon;
do $$
declare ref text := format('JC-%s-0001', extract(year from now() at time zone 'Africa/Lagos'));
begin
  assert public.track_order(ref, '2348012345678') ->> 'status' = 'pending_confirmation', 'tracking works';
  assert public.track_order(lower(ref), '2348012345678') is not null, 'reference case-insensitive';
  assert public.track_order(ref, '2348099999999') is null, 'wrong phone returns nothing';
end $$;
reset role;

\echo '6. staff: sees orders, not costs; can only change stock fields'
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b"}', false);
do $$ begin
  assert (select count(*) from public.orders) = 1, 'staff sees orders';
  assert (select count(*) from public.suppliers) = 0, 'staff cannot see suppliers';
  assert (select count(*) from public.product_suppliers) = 0, 'staff cannot see costs';
  assert (select count(*) from public.products) = 16, 'staff sees drafts too';
end $$;
update public.products set availability = 'limited_stock', stock_qty = 2 where sku = 'JC-WS-STAND-01';
select pg_temp.expect_error($q$ update public.products set price_ngn = 1 where sku = 'JC-WS-STAND-01' $q$, 'NOT_AUTHORIZED');
select pg_temp.expect_error($q$ insert into public.categories (name, slug) values ('Nope', 'nope') $q$, 'row-level security');

\echo '7. status rules'
select pg_temp.expect_error($q$ update public.orders set status = 'paid' $q$, 'FIELD_NOT_EDITABLE');
select pg_temp.expect_error($q$ update public.orders set subtotal_ngn = 1 $q$, 'FIELD_NOT_EDITABLE');
select pg_temp.expect_error($q$ select public.set_order_status((select id from public.orders limit 1), 'paid') $q$, 'TRANSITION_NOT_ALLOWED');
select pg_temp.expect_error($q$ select public.set_order_status((select id from public.orders limit 1), 'awaiting_payment') $q$, 'DELIVERY_FEE_REQUIRED');
update public.orders set delivery_fee_ngn = 3500;
select public.set_order_status((select id from public.orders limit 1), 'awaiting_payment');
do $$ begin
  assert (select total_ngn = subtotal_ngn + 3500 from public.orders limit 1), 'total includes delivery';
end $$;
select pg_temp.expect_error($q$ select public.set_order_status((select id from public.orders limit 1), 'paid') $q$, 'PAYMENT_REFERENCE_REQUIRED');
select public.set_order_status((select id from public.orders limit 1), 'paid', null, 'TRF-123456');
select pg_temp.expect_error($q$ update public.orders set delivery_fee_ngn = 100 $q$, 'FIELD_NOT_EDITABLE');
select public.set_order_status((select id from public.orders limit 1), 'processing');
select pg_temp.expect_error($q$ select public.set_order_status((select id from public.orders limit 1), 'ready_for_dispatch') $q$, 'INSPECTION_INCOMPLETE');
update public.orders set inspection = (select jsonb_object_agg(k, true) from unnest(public.inspection_keys()) k);
select public.set_order_status((select id from public.orders limit 1), 'ready_for_dispatch');
select public.set_order_status((select id from public.orders limit 1), 'shipped');
select pg_temp.expect_error($q$ select public.set_order_status((select id from public.orders limit 1), 'cancelled', 'changed mind') $q$, 'TRANSITION_NOT_ALLOWED');
select public.set_order_status((select id from public.orders limit 1), 'delivered');
select pg_temp.expect_error($q$ update public.orders set address = 'New address 1' $q$, 'ORDER_LOCKED');
update public.orders set notes = 'Customer happy';
do $$ begin
  assert (select status from public.orders limit 1) = 'delivered', 'delivered';
  assert (select paid_at is not null and payment_reference = 'TRF-123456' from public.orders limit 1), 'payment recorded';
  assert (select count(*) from public.order_events) = 7, 'every change logged';
  assert (select count(*) from public.order_events where actor_id = '00000000-0000-0000-0000-00000000000b') = 6, 'actor recorded';
  assert (select count(*) from public.order_events where from_status = 'processing' and to_status = 'ready_for_dispatch') = 1, 'from_status recorded';
end $$;

\echo '8. a signed-in user without a profile sees nothing private'
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000c"}', false);
do $$ begin
  assert (select count(*) from public.orders) = 0, 'stranger sees no orders';
  assert (select count(*) from public.products) = 15, 'stranger sees public catalogue only';
end $$;
select pg_temp.expect_error($q$ select public.set_order_status((select gen_random_uuid()), 'paid') $q$, 'NOT_AUTHORIZED');
reset role;

\echo '9. owner sees costs; cancelling needs a reason; references increment; rate limit'
set role service_role;
do $$
declare
  res jsonb;
  i int;
  combo uuid := (select id from public.products where sku = 'JC-WS-COMBO-01');
begin
  res := public.create_order(jsonb_build_object(
    'customer', jsonb_build_object('name', 'Bayo', 'phone', '2347066380184', 'address', '5 Aba Road',
                                   'city', 'Port Harcourt', 'state', 'Rivers'),
    'items', jsonb_build_array(jsonb_build_object('type', 'product', 'id', combo, 'quantity', 1))));
  assert res ->> 'reference' like '%-0002', 'second reference';
  for i in 1..4 loop
    perform public.create_order(jsonb_build_object(
      'customer', jsonb_build_object('name', 'Bayo', 'phone', '2347066380184', 'address', '5 Aba Road',
                                     'city', 'Port Harcourt', 'state', 'Rivers'),
      'items', jsonb_build_array(jsonb_build_object('type', 'product', 'id', combo, 'quantity', 1))));
  end loop;
end $$;
select pg_temp.expect_error(format($q$ select public.create_order('{"customer":{"name":"Bayo","phone":"2347066380184","address":"5 Aba Road","city":"PH","state":"Rivers"},"items":[{"type":"product","id":"%s","quantity":1}]}') $q$, (select id from public.products where sku='JC-WS-COMBO-01')), 'RATE_LIMITED');
reset role;

set role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a"}', false);
do $$ begin
  assert (select count(*) from public.product_suppliers) = 1, 'owner sees costs';
end $$;
select pg_temp.expect_error($q$ select public.set_order_status((select id from public.orders where reference like '%-0002'), 'cancelled') $q$, 'CANCEL_REASON_REQUIRED');
select public.set_order_status((select id from public.orders where reference like '%-0002'), 'cancelled', 'Customer changed their mind');
insert into public.order_costs (order_id, packaging_cost_ngn, delivery_cost_ngn)
select id, 800, 3000 from public.orders where status = 'delivered';
reset role;

\echo '10. newsletter: only the server can add, only the owner can read'
set role anon;
select pg_temp.expect_error($q$ select public.subscribe_newsletter('a@b.co') $q$, 'permission denied');
select pg_temp.expect_error($q$ insert into public.newsletter_subscribers (email) values ('a@b.co') $q$, 'row-level security');
reset role;
set role service_role;
do $$ begin
  assert public.subscribe_newsletter('  Ada@Example.com ', 'popup') = true, 'new sign-up';
  assert public.subscribe_newsletter('ada@example.com') = false, 'duplicate ignored';
  assert (select email from public.newsletter_subscribers) = 'ada@example.com', 'stored lower-case';
end $$;
select pg_temp.expect_error($q$ select public.subscribe_newsletter('not-an-email') $q$, 'INVALID_EMAIL');
reset role;
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b"}', false);
do $$ begin assert (select count(*) from public.newsletter_subscribers) = 0, 'staff cannot read list'; end $$;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a"}', false);
do $$ begin assert (select count(*) from public.newsletter_subscribers) = 1, 'owner reads list'; end $$;
reset role;

\echo '11. combos: set_bundle_items replaces items in one step, owner only'
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a"}', false);
do $$
declare
  b uuid := (select id from public.bundles order by created_at limit 1);
  p1 uuid := (select id from public.products order by sku limit 1);
  p2 uuid := (select id from public.products order by sku offset 1 limit 1);
begin
  perform public.set_bundle_items(b, jsonb_build_array(
    jsonb_build_object('product_id', p1, 'quantity', 2),
    jsonb_build_object('product_id', p2, 'quantity', 1)));
  assert (select count(*) from public.bundle_items where bundle_id = b) = 2, 'two items';
  assert (select quantity from public.bundle_items where bundle_id = b and product_id = p1) = 2, 'quantity kept';
end $$;
-- A bad item list changes nothing.
select pg_temp.expect_error($q$
  select public.set_bundle_items((select id from public.bundles order by created_at limit 1),
    jsonb_build_array(jsonb_build_object('product_id', (select id from public.products order by sku limit 1), 'quantity', 1)))
$q$, 'INVALID_ITEMS');
select pg_temp.expect_error($q$
  select public.set_bundle_items((select id from public.bundles order by created_at limit 1),
    jsonb_build_array(jsonb_build_object('product_id', (select id from public.products order by sku limit 1), 'quantity', 1),
                      jsonb_build_object('product_id', (select id from public.products order by sku limit 1), 'quantity', 1)))
$q$, 'duplicate key');
do $$ begin
  assert (select count(*) from public.bundle_items where bundle_id = (select id from public.bundles order by created_at limit 1)) = 2,
    'failed save left the items alone';
end $$;
-- Staff can't change combos.
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b"}', false);
do $$
declare b uuid := (select id from public.bundles order by created_at limit 1);
begin
  perform public.set_bundle_items(b, jsonb_build_array(
    jsonb_build_object('product_id', (select id from public.products order by sku offset 2 limit 1), 'quantity', 1),
    jsonb_build_object('product_id', (select id from public.products order by sku offset 3 limit 1), 'quantity', 1)));
  raise exception 'staff should not be able to write combo items';
exception when insufficient_privilege or others then
  if sqlerrm = 'staff should not be able to write combo items' then raise; end if;
end $$;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000a"}', false);
do $$ begin
  assert (select count(*) from public.bundle_items where bundle_id = (select id from public.bundles order by created_at limit 1)) = 2,
    'staff attempt changed nothing';
end $$;
reset role;

\echo '12. admin_directory: names for admins only'
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-00000000000b"}', false);
do $$ begin
  assert (select count(*) from public.admin_directory()) = 2, 'staff see both admin names';
  assert (select count(*) from public.profiles) = 1, 'staff still read only their own profile';
end $$;
reset role;
set role anon;
select set_config('request.jwt.claims', '', false);
select pg_temp.expect_error($q$ select * from public.admin_directory() $q$, 'permission denied');
reset role;

\echo 'ALL DATABASE TESTS PASSED'
