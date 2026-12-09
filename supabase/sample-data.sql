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
  ('JC-WS-MOUSE-01', 'Ergonomic Trackball Mouse', 'ergonomic-trackball-mouse',
   (select id from cat where slug = 'workspace-essentials'), 'Move the cursor with your thumb, not your wrist.',
   '[{"key":"Connection","value":"Bluetooth + USB receiver"}]', '{ergonomic,mouse}',
   14000, null, 'on_order', null, 2, false, 'published'),
  ('JC-WS-KEYB-01', 'Compact Mechanical Keyboard (65%)', 'compact-mechanical-keyboard-65',
   (select id from cat where slug = 'workspace-essentials'), 'Small footprint, satisfying keys.',
   '[{"key":"Layout","value":"65%"}]', '{keyboard}',
   22000, null, 'on_order', null, 2, false, 'published'),
  ('JC-AV-HEADSET-01', 'Over-Ear Wired Headphones', 'over-ear-wired-headphones',
   (select id from cat where slug = 'audio-video'), 'Soft ear cushions for long listening and focus time.',
   '[{"key":"Connection","value":"3.5 mm jack"},{"key":"Cable","value":"1.2 m"}]', '{headphones}',
   25000, null, 'limited_stock', 2, null, true, 'published'),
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
  ('Starter Desk', 'jaracharge-starter', 'A comfortable first setup for a new remote job.', 49500, 'published'),
  ('Call Ready', 'jaracharge-professional', 'For support agents and VAs who are on calls all day.', 77000, 'published'),
  ('Developer Desk', 'jaracharge-productivity', 'For developers and designers who plug in a lot of gear.', 62000, 'published'),
  ('Power Backup Kit', 'power-backup-kit', 'Keep your router online and your laptop charged when the light goes.', 71000, 'published')
on conflict (slug) do nothing;

update public.bundles b set image_path = 'https://images.unsplash.com/' || v.photo
from (values
  ('jaracharge-starter', 'photo-1623251606108-512c7c4a3507'),
  ('jaracharge-professional', 'photo-1758521541657-fd70465a5c54'),
  ('jaracharge-productivity', 'photo-1542315192-1f61a1792f33'),
  ('power-backup-kit', 'photo-1510519138101-570d1dca3d66')
) as v (slug, photo)
where b.slug = v.slug and b.image_path is null;

insert into public.bundle_items (bundle_id, product_id, quantity)
select b.id, p.id, 1
from (values
  ('jaracharge-starter', 'JC-WS-STAND-01'),
  ('jaracharge-starter', 'JC-WS-COMBO-01'),
  ('jaracharge-starter', 'JC-WS-KEYB-01'),
  ('jaracharge-professional', 'JC-AV-HEADSET-01'),
  ('jaracharge-professional', 'JC-AV-WEBCAM-01'),
  ('jaracharge-professional', 'JC-WS-STAND-01'),
  ('jaracharge-professional', 'JC-WS-MOUSE-01'),
  ('jaracharge-productivity', 'JC-WS-STAND-01'),
  ('jaracharge-productivity', 'JC-CN-HUB-01'),
  ('jaracharge-productivity', 'JC-WS-COMBO-01'),
  ('jaracharge-productivity', 'JC-WS-MOUSE-01'),
  ('power-backup-kit', 'JC-PW-UPS-01'),
  ('power-backup-kit', 'JC-PW-BANK-01')
) as v (bundle_slug, sku)
join public.bundles b on b.slug = v.bundle_slug
join public.products p on p.sku = v.sku
on conflict do nothing;

-- Placeholder product cut-outs (Unsplash photos with the background removed, served from /public/sample).
-- Image paths may be site paths or URLs; real uploads use Storage paths. Replace via the admin.
insert into public.product_images (product_id, storage_path, alt, sort_order, is_primary)
select p.id, '/sample/' || v.file || '.webp', p.name, 0, true
from (values
  ('JC-WS-STAND-01', 'laptop-stand'),
  ('JC-WS-COMBO-01', 'keyboard-mouse-combo'),
  ('JC-WS-MOUSE-01', 'ergonomic-mouse'),
  ('JC-WS-KEYB-01', 'compact-keyboard'),
  ('JC-AV-HEADSET-01', 'headphones-white'),
  ('JC-AV-WEBCAM-01', 'webcam'),
  ('JC-CN-HUB-01', 'usb-c-hub'),
  ('JC-PW-UPS-01', 'mini-ups'),
  ('JC-PW-BANK-01', 'power-banks'),
  ('JC-ST-SSD-01', 'portable-ssd'),
  ('JC-LS-LAMP-01', 'desk-lamp')
) as v (sku, file)
join public.products p on p.sku = v.sku
where not exists (select 1 from public.product_images pi where pi.product_id = p.id);

update public.products set is_featured = true
where sku in ('JC-WS-STAND-01','JC-WS-COMBO-01','JC-AV-HEADSET-01','JC-AV-WEBCAM-01','JC-CN-HUB-01','JC-PW-UPS-01','JC-PW-BANK-01','JC-ST-SSD-01');

update public.categories c set image_path = '/sample/' || v.file || '.webp'
from (values
  ('workspace-essentials', 'laptop-stand'),
  ('audio-video', 'headphones-white'),
  ('connectivity', 'usb-c-hub'),
  ('power-charging', 'power-banks'),
  ('storage-memory', 'portable-ssd'),
  ('workspace-lifestyle', 'desk-lamp')
) as v (slug, file)
where c.slug = v.slug and c.image_path is null;
