-- Removes the sample products and setups that supabase/sample-data.sql added, before launch.
-- Run once in the Supabase SQL editor on the production project. Safe to run more than once.
--
-- Kept on purpose:
--   - the six categories and the pages (they come from seed.sql, not the sample data)
--   - any sample product or setup you've already made real by uploading your own photo
--   - orders: their lines keep the name and price they were bought at
--
-- Category tiles that still show a sample photo go back to their icon until you upload one.

begin;

create temporary table sample_skus (sku text primary key) on commit drop;
insert into sample_skus values
  ('JC-AV-HEADSET-01'), ('JC-AV-MIC-01'), ('JC-AV-WEBCAM-01'), ('JC-CN-HDMI-01'), ('JC-CN-HUB-01'),
  ('JC-LS-BAG-01'), ('JC-LS-LAMP-01'), ('JC-PW-BANK-01'), ('JC-PW-SURGE-01'), ('JC-PW-UPS-01'),
  ('JC-ST-SSD-01'), ('JC-WS-COMBO-01'), ('JC-WS-KEYB-01'), ('JC-WS-MOUSE-01'), ('JC-WS-STAND-01');

-- Sample products with no photo of yours.
create temporary table doomed_products on commit drop as
select p.id
from public.products p
join sample_skus s on s.sku = p.sku
where not exists (
  select 1 from public.product_images i where i.product_id = p.id and i.storage_path not like '/sample/%'
);

-- Sample setups still on their Unsplash photo.
create temporary table doomed_bundles on commit drop as
select b.id
from public.bundles b
where b.slug in ('jaracharge-starter', 'jaracharge-professional', 'jaracharge-productivity', 'power-backup-kit')
  and (b.image_path is null or b.image_path like 'https://images.unsplash.com/%');

-- A setup you keep can't point at a product being removed.
do $$
declare
  n integer;
begin
  select count(*) into n
  from public.bundle_items bi
  where bi.product_id in (select id from doomed_products)
    and bi.bundle_id not in (select id from doomed_bundles);
  if n > 0 then
    raise exception 'A setup you kept still contains sample products. Remove those items from it in the admin first.';
  end if;
end;
$$;

delete from public.bundles where id in (select id from doomed_bundles);          -- items go with them
delete from public.products where id in (select id from doomed_products);        -- photos and supplier prices go with them
update public.categories set image_path = null where image_path like '/sample/%';

select
  (select count(*) from doomed_products) as sample_products_removed,
  (select count(*) from doomed_bundles) as sample_setups_removed,
  (select count(*) from public.products) as products_left;

commit;
