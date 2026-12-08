-- SAMPLE products and bundles for local development and preview deployments.
-- Prices are placeholders, NOT supplier quotes. Do not run this on the production database;
-- the real catalogue comes in through the admin dashboard or CSV import.

with cat as (select id, slug from public.categories)
insert into public.products
  (sku, name, slug, category_id, short_description, specs, tags, price_ngn, compare_at_price_ngn,
   availability, stock_qty, lead_time_days, is_featured, status)
values
  ('JC-WS-STAND-01', 'Adjustable Aluminium Laptop Stand', 'adjustable-aluminium-laptop-stand',
   (select id from cat where slug = 'workspace-essentials'), 'Raises your screen to eye level and folds flat for travel.',
   '[{"key":"Material","value":"Aluminium"},{"key":"Fits","value":"10–17 inch laptops"}]', '{ergonomic,aluminium}',
   15000, 18000, 'in_stock', 3, null, true, 'published'),
  ('JC-WS-COMBO-01', 'Wireless Keyboard and Mouse Combo', 'wireless-keyboard-and-mouse-combo',
   (select id from cat where slug = 'workspace-essentials'), 'Full-size quiet keyboard and mouse on one USB receiver.',
   '[{"key":"Connection","value":"2.4 GHz USB receiver"}]', '{keyboard,mouse}',
   16500, null, 'on_order', null, 2, true, 'published'),
  ('JC-WS-MOUSE-01', 'Ergonomic Vertical Wireless Mouse', 'ergonomic-vertical-wireless-mouse',
   (select id from cat where slug = 'workspace-essentials'), 'Keeps your wrist in a natural handshake position.',
   '[{"key":"Connection","value":"Bluetooth + USB receiver"}]', '{ergonomic,mouse}',
   14000, null, 'on_order', null, 2, false, 'published'),
  ('JC-WS-MAT-01', 'Large Desk Mat (90 × 40 cm)', 'large-desk-mat-90x40',
   (select id from cat where slug = 'workspace-essentials'), 'Smooth surface for keyboard and mouse, protects your desk.',
   '[{"key":"Size","value":"90 × 40 cm"}]', '{desk}',
   9000, null, 'on_order', null, 2, false, 'published'),
  ('JC-AV-HEADSET-01', 'USB Headset with Noise-Cancelling Mic', 'usb-headset-noise-cancelling-mic',
   (select id from cat where slug = 'audio-video'), 'Clear voice for calls, support shifts and meetings.',
   '[{"key":"Connection","value":"USB-A"},{"key":"Mic","value":"Noise-cancelling boom"}]', '{headset,calls}',
   34000, null, 'limited_stock', 2, null, true, 'published'),
  ('JC-AV-WEBCAM-01', '1080p Webcam with Microphone', '1080p-webcam-with-microphone',
   (select id from cat where slug = 'audio-video'), 'Sharp video for interviews and meetings; clips on any laptop.',
   '[{"key":"Resolution","value":"1920 × 1080"}]', '{webcam,video}',
   28000, null, 'on_order', null, 3, true, 'published'),
  ('JC-AV-MIC-01', 'USB Condenser Microphone', 'usb-condenser-microphone',
   (select id from cat where slug = 'audio-video'), 'Plug-and-play mic for calls, voice-overs and content.',
   '[{"key":"Connection","value":"USB"}]', '{microphone}',
   32000, null, 'on_order', null, 3, false, 'published'),
  ('JC-CN-HUB-01', '6-in-1 USB-C Hub', '6-in-1-usb-c-hub',
   (select id from cat where slug = 'connectivity'), 'HDMI, USB-A, SD and pass-through charging from one port.',
   '[{"key":"Ports","value":"HDMI 4K, 2 × USB-A, SD, microSD, USB-C PD"}]', '{hub,usb-c}',
   19500, null, 'in_stock', 4, null, true, 'published'),
  ('JC-CN-HDMI-01', 'USB-C to HDMI Adapter (4K)', 'usb-c-to-hdmi-adapter-4k',
   (select id from cat where slug = 'connectivity'), 'Connect your laptop to a monitor or TV.',
   '[{"key":"Output","value":"4K @ 60 Hz"}]', '{adapter,hdmi}',
   9500, null, 'on_order', null, 2, false, 'published'),
  ('JC-PW-UPS-01', 'Mini DC UPS for Wi-Fi Router', 'mini-dc-ups-for-wifi-router',
   (select id from cat where slug = 'power-charging'), 'Keeps your router online during power cuts.',
   '[{"key":"Outputs","value":"5V / 9V / 12V DC"}]', '{ups,router,backup}',
   29000, null, 'on_order', null, 2, true, 'published'),
  ('JC-PW-BANK-01', '20,000 mAh Laptop Power Bank (65 W)', '20000mah-laptop-power-bank-65w',
   (select id from cat where slug = 'power-charging'), 'Charges USB-C laptops and phones on the go.',
   '[{"key":"Capacity","value":"20,000 mAh"},{"key":"Max output","value":"65 W USB-C"}]', '{power-bank,laptop}',
   48000, null, 'on_order', null, 3, false, 'published'),
  ('JC-PW-SURGE-01', 'Surge Protector Extension (6 Way)', 'surge-protector-extension-6-way',
   (select id from cat where slug = 'power-charging'), 'Protects your laptop and router from power surges.',
   '[{"key":"Sockets","value":"6"}]', '{surge,extension}',
   12000, null, 'on_order', null, 2, false, 'published'),
  ('JC-ST-SSD-01', 'Portable SSD 500 GB (USB-C)', 'portable-ssd-500gb-usb-c',
   (select id from cat where slug = 'storage-memory'), 'Fast backups and file transfers in your pocket.',
   '[{"key":"Capacity","value":"500 GB"},{"key":"Interface","value":"USB 3.2 Gen 2"}]', '{ssd,storage}',
   65000, null, 'on_order', null, 3, false, 'published'),
  ('JC-LS-LAMP-01', 'LED Desk Lamp with USB Port', 'led-desk-lamp-with-usb-port',
   (select id from cat where slug = 'workspace-lifestyle'), 'Dimmable light with warm and cool modes.',
   '[{"key":"Modes","value":"3 colour temperatures"}]', '{lamp,lighting}',
   15000, null, 'on_order', null, 2, false, 'published'),
  ('JC-LS-BAG-01', 'Professional Laptop Backpack', 'professional-laptop-backpack',
   (select id from cat where slug = 'workspace-lifestyle'), 'Padded laptop sleeve and organiser pockets.',
   '[{"key":"Fits","value":"Up to 15.6 inch"}]', '{bag,travel}',
   28000, null, 'out_of_stock', null, null, false, 'published')
on conflict (sku) do nothing;

insert into public.bundles (name, slug, description, price_ngn, status) values
  ('Starter Desk', 'jaracharge-starter', 'A comfortable first setup for a new remote job.', 38500, 'published'),
  ('Call Ready', 'jaracharge-professional', 'For support agents and VAs who are on calls all day.', 86000, 'published'),
  ('Developer Desk', 'jaracharge-productivity', 'For developers and designers who plug in a lot of gear.', 62000, 'published')
on conflict (slug) do nothing;

insert into public.bundle_items (bundle_id, product_id, quantity)
select b.id, p.id, 1
from (values
  ('jaracharge-starter', 'JC-WS-STAND-01'),
  ('jaracharge-starter', 'JC-WS-COMBO-01'),
  ('jaracharge-starter', 'JC-WS-MAT-01'),
  ('jaracharge-professional', 'JC-AV-HEADSET-01'),
  ('jaracharge-professional', 'JC-AV-WEBCAM-01'),
  ('jaracharge-professional', 'JC-WS-STAND-01'),
  ('jaracharge-professional', 'JC-WS-MOUSE-01'),
  ('jaracharge-productivity', 'JC-WS-STAND-01'),
  ('jaracharge-productivity', 'JC-CN-HUB-01'),
  ('jaracharge-productivity', 'JC-WS-COMBO-01'),
  ('jaracharge-productivity', 'JC-WS-MOUSE-01')
) as v (bundle_slug, sku)
join public.bundles b on b.slug = v.bundle_slug
join public.products p on p.sku = v.sku
on conflict do nothing;

-- Placeholder photos (Unsplash, free licence). image paths may be absolute URLs; real uploads use
-- Storage paths. Replace with supplier photos through the admin.
insert into public.product_images (product_id, storage_path, alt, sort_order, is_primary)
select p.id, 'https://images.unsplash.com/' || v.photo, p.name, 0, true
from (values
  ('JC-WS-STAND-01', 'photo-1629317480872-45e07211ffd4'),
  ('JC-WS-COMBO-01', 'photo-1677245359931-0bd5993ad965'),
  ('JC-WS-MOUSE-01', 'photo-1602726428221-9af5b227ed5d'),
  ('JC-WS-MAT-01', 'photo-1584727151652-d09b17ebf23f'),
  ('JC-AV-HEADSET-01', 'photo-1553775282-20af80779df7'),
  ('JC-AV-WEBCAM-01', 'photo-1623949556303-b0d17d198863'),
  ('JC-CN-HUB-01', 'photo-1616578273461-3a99ce422de6'),
  ('JC-CN-HDMI-01', 'photo-1760462788271-2909bf082437'),
  ('JC-PW-UPS-01', 'photo-1736516434209-51ece1006788'),
  ('JC-PW-BANK-01', 'photo-1585995603413-eb35b5f4a50b'),
  ('JC-ST-SSD-01', 'photo-1577538926210-fc6cc624fde2'),
  ('JC-LS-LAMP-01', 'photo-1570974802254-4b0ad1a755f5')
) as v (sku, photo)
join public.products p on p.sku = v.sku
where not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.products set is_featured = true
where sku in ('JC-WS-STAND-01','JC-WS-COMBO-01','JC-AV-HEADSET-01','JC-AV-WEBCAM-01','JC-CN-HUB-01','JC-PW-UPS-01','JC-PW-BANK-01','JC-ST-SSD-01');

update public.categories c set image_path = 'https://images.unsplash.com/' || v.photo
from (values
  ('workspace-essentials', 'photo-1623251606108-512c7c4a3507'),
  ('audio-video', 'photo-1583394838336-acd977736f90'),
  ('connectivity', 'photo-1616578273577-5d54546f4dec'),
  ('power-charging', 'photo-1596207891316-23851be3cc20'),
  ('storage-memory', 'photo-1725085815038-279c8139c8a4'),
  ('workspace-lifestyle', 'photo-1526040652367-ac003a0475fe')
) as v (slug, photo)
where c.slug = v.slug and c.image_path is null;
