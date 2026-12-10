-- Replace a combo's items in one step, so a failed save never leaves a combo half-empty.
-- Runs as the caller (security invoker): row-level security still decides who may write.

create or replace function public.set_bundle_items(p_bundle_id uuid, p_items jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) < 2 then
    raise exception using errcode = 'P0001', message = 'INVALID_ITEMS';
  end if;

  delete from public.bundle_items where bundle_id = p_bundle_id;

  insert into public.bundle_items (bundle_id, product_id, quantity)
  select p_bundle_id, i.product_id, i.quantity
  from jsonb_to_recordset(p_items) as i (product_id uuid, quantity integer);
end;
$$;

revoke execute on function public.set_bundle_items(uuid, jsonb) from public, anon;
grant execute on function public.set_bundle_items(uuid, jsonb) to authenticated;
