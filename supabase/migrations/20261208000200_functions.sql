-- JaraCharge v1 database functions and guard triggers.
-- Spec: specs/00-overview.md → "Database functions", "Order statuses", "Rules the admin enforces".
--
-- Errors are raised with a short machine-readable message (e.g. 'ITEM_UNAVAILABLE') that the
-- app maps to friendly text. The detail field carries the offending id or field where useful.

-- ─── Roles ───────────────────────────────────────────────────────────────────

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()));
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.profiles where id = (select auth.uid()) and role = 'owner');
$$;

-- ─── Inspection checklist keys (used by set_order_status and the admin UI) ───

create or replace function public.inspection_keys()
returns text[]
language sql
immutable
set search_path = ''
as $$
  select array[
    'supplier_confirmed',
    'correct_model',
    'no_damage',
    'tested',
    'accessories_complete',
    'photographed',
    'payment_confirmed',
    'delivery_verified',
    'packaged_labelled'
  ];
$$;

-- ─── create_order: the only way an order is created ──────────────────────────
-- Called by the checkout Server Action with the service-role key. Never by the browser.
-- Re-prices everything from the database; client prices are ignored.
--
-- payload = {
--   "customer": { "name", "phone" (234…), "email"?, "address", "city", "state", "notes"? },
--   "items": [ { "type": "product" | "bundle", "id": uuid, "quantity": int }, … ]
-- }

create or replace function public.create_order(payload jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  c jsonb := coalesce(payload -> 'customer', '{}'::jsonb);
  v_name text := btrim(coalesce(c ->> 'name', ''));
  v_phone text := btrim(coalesce(c ->> 'phone', ''));
  v_email text := nullif(btrim(coalesce(c ->> 'email', '')), '');
  v_address text := btrim(coalesce(c ->> 'address', ''));
  v_city text := btrim(coalesce(c ->> 'city', ''));
  v_state text := btrim(coalesce(c ->> 'state', ''));
  v_notes text := nullif(btrim(coalesce(c ->> 'notes', '')), '');
  v_year integer := extract(year from (now() at time zone 'Africa/Lagos'))::integer;
  v_number integer;
  v_reference text;
  v_customer_id uuid;
  v_order_id uuid;
  v_subtotal integer := 0;
  v_lines jsonb := '[]'::jsonb;
  v_components jsonb;
  r record;
  p record;
  b record;
begin
  -- Customer details
  if char_length(v_name) not between 2 and 80 then
    raise exception using errcode = 'P0001', message = 'INVALID_NAME';
  end if;
  if v_phone !~ '^234[789][0-9]{9}$' then
    raise exception using errcode = 'P0001', message = 'INVALID_PHONE';
  end if;
  if v_email is not null and (char_length(v_email) > 200 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$') then
    raise exception using errcode = 'P0001', message = 'INVALID_EMAIL';
  end if;
  if char_length(v_address) not between 5 and 300 then
    raise exception using errcode = 'P0001', message = 'INVALID_ADDRESS';
  end if;
  if char_length(v_city) not between 2 and 80 then
    raise exception using errcode = 'P0001', message = 'INVALID_CITY';
  end if;
  if char_length(v_state) not between 2 and 40 then
    raise exception using errcode = 'P0001', message = 'INVALID_STATE';
  end if;
  if v_notes is not null and char_length(v_notes) > 500 then
    raise exception using errcode = 'P0001', message = 'INVALID_NOTES';
  end if;

  -- Items
  if jsonb_typeof(payload -> 'items') is distinct from 'array'
     or jsonb_array_length(payload -> 'items') not between 1 and 30 then
    raise exception using errcode = 'P0001', message = 'INVALID_ITEMS';
  end if;

  -- Simple abuse limit: at most 5 orders per phone per hour.
  if (select count(*) from public.orders o
      where o.customer_phone = v_phone and o.created_at > now() - interval '1 hour') >= 5 then
    raise exception using errcode = 'P0001', message = 'RATE_LIMITED';
  end if;

  for r in
    select e.val ->> 'type' as item_type,
           (e.val ->> 'id')::uuid as item_id,
           sum((e.val ->> 'quantity')::integer)::integer as quantity
    from jsonb_array_elements(payload -> 'items') with ordinality as e (val, ord)
    group by 1, 2
    order by min(e.ord)
  loop
    if r.item_type is null or r.item_type not in ('product', 'bundle') or r.item_id is null then
      raise exception using errcode = 'P0001', message = 'INVALID_ITEMS';
    end if;
    if r.quantity is null or r.quantity not between 1 and 10 then
      raise exception using errcode = 'P0001', message = 'INVALID_QUANTITY', detail = r.item_id::text;
    end if;

    if r.item_type = 'product' then
      select pr.id, pr.name, pr.sku, pr.price_ngn, pr.availability, pr.stock_qty
        into p
      from public.products pr
      join public.categories cat on cat.id = pr.category_id
      where pr.id = r.item_id and pr.status = 'published' and cat.is_active;

      if not found or p.availability = 'out_of_stock' then
        raise exception using errcode = 'P0001', message = 'ITEM_UNAVAILABLE', detail = r.item_id::text;
      end if;
      if p.stock_qty is not null and p.availability in ('in_stock', 'limited_stock') and r.quantity > p.stock_qty then
        raise exception using errcode = 'P0001', message = 'INSUFFICIENT_STOCK', detail = r.item_id::text;
      end if;

      v_lines := v_lines || jsonb_build_object(
        'item_type', 'product', 'product_id', p.id, 'bundle_id', null,
        'name', p.name, 'sku', p.sku, 'unit_price_ngn', p.price_ngn,
        'quantity', r.quantity, 'components', null
      );
      v_subtotal := v_subtotal + p.price_ngn * r.quantity;
    else
      select bu.id, bu.name, bu.price_ngn into b
      from public.bundles bu
      where bu.id = r.item_id and bu.status = 'published';

      if not found then
        raise exception using errcode = 'P0001', message = 'ITEM_UNAVAILABLE', detail = r.item_id::text;
      end if;
      if exists (
        select 1
        from public.bundle_items bi
        join public.products pr on pr.id = bi.product_id
        join public.categories cat on cat.id = pr.category_id
        where bi.bundle_id = b.id
          and (pr.status <> 'published' or not cat.is_active or pr.availability = 'out_of_stock')
      ) then
        raise exception using errcode = 'P0001', message = 'ITEM_UNAVAILABLE', detail = r.item_id::text;
      end if;

      select jsonb_agg(jsonb_build_object('name', pr.name, 'quantity', bi.quantity) order by pr.name)
        into v_components
      from public.bundle_items bi
      join public.products pr on pr.id = bi.product_id
      where bi.bundle_id = b.id;

      if v_components is null then
        raise exception using errcode = 'P0001', message = 'ITEM_UNAVAILABLE', detail = r.item_id::text;
      end if;

      v_lines := v_lines || jsonb_build_object(
        'item_type', 'bundle', 'product_id', null, 'bundle_id', b.id,
        'name', b.name, 'sku', null, 'unit_price_ngn', b.price_ngn,
        'quantity', r.quantity, 'components', v_components
      );
      v_subtotal := v_subtotal + b.price_ngn * r.quantity;
    end if;
  end loop;

  -- Customer: matched by phone.
  insert into public.customers as cu (name, phone, email)
  values (v_name, v_phone, v_email)
  on conflict (phone) do update
    set name = excluded.name,
        email = coalesce(excluded.email, cu.email)
  returning cu.id into v_customer_id;

  -- Reference: JC-YYYY-NNNN, gap-free per year (row lock on the counter).
  insert into public.order_counters as oc (year, last_number)
  values (v_year, 1)
  on conflict (year) do update set last_number = oc.last_number + 1
  returning oc.last_number into v_number;
  v_reference := format('JC-%s-%s', v_year, lpad(v_number::text, 4, '0'));

  insert into public.orders (
    reference, customer_id, customer_name, customer_phone, customer_email,
    address, city, state, notes, subtotal_ngn
  ) values (
    v_reference, v_customer_id, v_name, v_phone, v_email,
    v_address, v_city, v_state, v_notes, v_subtotal
  )
  returning id into v_order_id;

  insert into public.order_items (
    order_id, item_type, product_id, bundle_id, name, sku, unit_price_ngn, quantity, components
  )
  select v_order_id, l.item_type, l.product_id, l.bundle_id, l.name, l.sku, l.unit_price_ngn, l.quantity, l.components
  from jsonb_to_recordset(v_lines) as l (
    item_type text, product_id uuid, bundle_id uuid, name text, sku text,
    unit_price_ngn integer, quantity integer, components jsonb
  );

  insert into public.order_events (order_id, from_status, to_status, note)
  values (v_order_id, null, 'pending_confirmation', 'Order placed on the website');

  return jsonb_build_object(
    'order_id', v_order_id,
    'reference', v_reference,
    'subtotal_ngn', v_subtotal,
    'items', (
      select jsonb_agg(jsonb_build_object(
        'name', oi.name, 'quantity', oi.quantity, 'line_total_ngn', oi.line_total_ngn,
        'components', oi.components
      ) order by oi.created_at, oi.id)
      from public.order_items oi where oi.order_id = v_order_id
    )
  );
end;
$$;

-- ─── Order guard: what may change directly on an order row ───────────────────
-- Status changes go through set_order_status(); a few fields can be edited directly
-- by admins, each only at the right stage.

create or replace function public.orders_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_changed text[];
  -- total_ngn is a generated column: it isn't computed yet in a BEFORE trigger, so it always
  -- looks "changed" here, but it can never be set directly.
  v_allowed text[] := array['notes', 'delivery_fee_ngn', 'inspection', 'address', 'city', 'state', 'updated_at', 'total_ngn'];
  k text;
begin
  if coalesce(current_setting('jaracharge.trusted_update', true), '') = 'on' then
    return new;
  end if;

  select coalesce(array_agg(n.key), '{}')
    into v_changed
  from jsonb_each(to_jsonb(new)) as n
  where n.value is distinct from (to_jsonb(old) -> n.key);

  foreach k in array v_changed loop
    if not (k = any (v_allowed)) then
      raise exception using errcode = 'P0001', message = 'FIELD_NOT_EDITABLE', detail = k;
    end if;
  end loop;

  if old.status in ('delivered', 'cancelled')
     and exists (select 1 from unnest(v_changed) x where x not in ('notes', 'updated_at', 'total_ngn')) then
    raise exception using errcode = 'P0001', message = 'ORDER_LOCKED';
  end if;
  if 'delivery_fee_ngn' = any (v_changed) and old.status not in ('pending_confirmation', 'awaiting_payment') then
    raise exception using errcode = 'P0001', message = 'FIELD_NOT_EDITABLE', detail = 'delivery_fee_ngn';
  end if;
  if 'inspection' = any (v_changed) and old.status not in ('paid', 'processing') then
    raise exception using errcode = 'P0001', message = 'FIELD_NOT_EDITABLE', detail = 'inspection';
  end if;
  if v_changed && array['address', 'city', 'state'] and old.status in ('shipped', 'delivered', 'cancelled') then
    raise exception using errcode = 'P0001', message = 'FIELD_NOT_EDITABLE', detail = 'address';
  end if;

  return new;
end;
$$;

create trigger orders_guard
before update on public.orders
for each row execute function public.orders_guard();

-- ─── set_order_status: the only way an order's status changes ────────────────

create or replace function public.set_order_status(
  p_order_id uuid,
  p_to public.order_status,
  p_note text default null,
  p_payment_reference text default null
)
returns public.orders
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order public.orders;
  v_from public.order_status;
  v_allowed public.order_status[];
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_payref text := nullif(btrim(coalesce(p_payment_reference, '')), '');
  v_complete boolean;
begin
  if not public.is_admin() then
    raise exception using errcode = '42501', message = 'NOT_AUTHORIZED';
  end if;

  select * into v_order from public.orders where id = p_order_id for update;
  if not found then
    raise exception using errcode = 'P0001', message = 'ORDER_NOT_FOUND';
  end if;
  v_from := v_order.status;

  v_allowed := case v_order.status
    when 'pending_confirmation' then array['awaiting_payment', 'cancelled']::public.order_status[]
    when 'awaiting_payment'     then array['pending_confirmation', 'paid', 'cancelled']::public.order_status[]
    when 'paid'                 then array['processing', 'cancelled']::public.order_status[]
    when 'processing'           then array['ready_for_dispatch', 'cancelled']::public.order_status[]
    when 'ready_for_dispatch'   then array['processing', 'shipped', 'cancelled']::public.order_status[]
    when 'shipped'              then array['delivered']::public.order_status[]
    else array[]::public.order_status[]
  end;

  if not (p_to = any (v_allowed)) then
    raise exception using errcode = 'P0001', message = 'TRANSITION_NOT_ALLOWED',
      detail = format('%s -> %s', v_order.status, p_to);
  end if;

  if p_to = 'awaiting_payment' and v_order.delivery_fee_ngn is null then
    raise exception using errcode = 'P0001', message = 'DELIVERY_FEE_REQUIRED';
  end if;
  if p_to = 'paid' and coalesce(v_payref, v_order.payment_reference) is null then
    raise exception using errcode = 'P0001', message = 'PAYMENT_REFERENCE_REQUIRED';
  end if;
  if p_to = 'ready_for_dispatch' then
    select bool_and(coalesce((v_order.inspection ->> k)::boolean, false))
      into v_complete
    from unnest(public.inspection_keys()) as k;
    if not v_complete then
      raise exception using errcode = 'P0001', message = 'INSPECTION_INCOMPLETE';
    end if;
  end if;
  if p_to = 'cancelled' and v_note is null then
    raise exception using errcode = 'P0001', message = 'CANCEL_REASON_REQUIRED';
  end if;

  perform set_config('jaracharge.trusted_update', 'on', true);

  update public.orders
  set status = p_to,
      payment_reference = case when p_to = 'paid' then coalesce(v_payref, payment_reference) else payment_reference end,
      paid_at = case when p_to = 'paid' then now() else paid_at end,
      cancel_reason = case when p_to = 'cancelled' then v_note else cancel_reason end
  where id = p_order_id
  returning * into v_order;

  perform set_config('jaracharge.trusted_update', 'off', true);

  insert into public.order_events (order_id, from_status, to_status, note, actor_id)
  values (p_order_id, v_from, p_to, coalesce(v_note, case when p_to = 'paid' then 'Payment ref: ' || v_order.payment_reference end),
          (select auth.uid()));

  return v_order;
end;
$$;

-- ─── mark_whatsapp_opened: called by the confirmation page (server side) ─────

create or replace function public.mark_whatsapp_opened(p_reference text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform set_config('jaracharge.trusted_update', 'on', true);
  update public.orders
  set whatsapp_opened_at = now()
  where reference = p_reference and whatsapp_opened_at is null;
  perform set_config('jaracharge.trusted_update', 'off', true);
end;
$$;

-- ─── track_order: public status lookup, needs reference AND phone ────────────

create or replace function public.track_order(p_reference text, p_phone text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'reference', o.reference,
    'status', o.status,
    'created_at', o.created_at,
    'subtotal_ngn', o.subtotal_ngn,
    'delivery_fee_ngn', o.delivery_fee_ngn,
    'total_ngn', o.total_ngn,
    'items', (
      select jsonb_agg(jsonb_build_object('name', oi.name, 'quantity', oi.quantity) order by oi.created_at, oi.id)
      from public.order_items oi where oi.order_id = o.id
    ),
    'timeline', (
      select jsonb_agg(jsonb_build_object('status', e.to_status, 'at', e.created_at) order by e.created_at, e.id)
      from public.order_events e where e.order_id = o.id
    )
  )
  from public.orders o
  where o.reference = upper(btrim(p_reference))
    and o.customer_phone = btrim(p_phone);
$$;

-- ─── public_settings: the safe subset of settings for the storefront ─────────

create or replace function public.public_settings()
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'store_name', s.store_name,
    'whatsapp_number', s.whatsapp_number,
    'announcement', s.announcement,
    'delivery_note', s.delivery_note,
    'socials', s.socials
  )
  from public.settings s
  where s.id;
$$;

-- ─── Staff may only change stock fields on products ──────────────────────────

create or replace function public.products_staff_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  k text;
begin
  -- Owners, and server code using the secret key (no auth.uid()), may change anything.
  if (select auth.uid()) is null or public.is_owner() then
    return new;
  end if;

  for k in
    select n.key from jsonb_each(to_jsonb(new)) as n
    where n.value is distinct from (to_jsonb(old) -> n.key)
  loop
    if k not in ('availability', 'stock_qty', 'lead_time_days', 'updated_at') then
      raise exception using errcode = '42501', message = 'NOT_AUTHORIZED', detail = k;
    end if;
  end loop;
  return new;
end;
$$;

create trigger products_staff_guard
before update on public.products
for each row execute function public.products_staff_guard();

-- ─── Who may call what ───────────────────────────────────────────────────────

revoke execute on function public.create_order(jsonb) from public, anon, authenticated;
revoke execute on function public.mark_whatsapp_opened(text) from public, anon, authenticated;
revoke execute on function public.set_order_status(uuid, public.order_status, text, text) from public, anon;
revoke execute on function public.orders_guard() from public, anon, authenticated;
revoke execute on function public.products_staff_guard() from public, anon, authenticated;

grant execute on function public.create_order(jsonb) to service_role;
grant execute on function public.mark_whatsapp_opened(text) to service_role;
grant execute on function public.set_order_status(uuid, public.order_status, text, text) to authenticated;
grant execute on function public.track_order(text, text) to anon, authenticated, service_role;
grant execute on function public.public_settings() to anon, authenticated, service_role;
grant execute on function public.is_admin() to anon, authenticated, service_role;
grant execute on function public.is_owner() to anon, authenticated, service_role;
grant execute on function public.inspection_keys() to anon, authenticated, service_role;
