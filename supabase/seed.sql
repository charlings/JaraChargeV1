-- JaraCharge base data. Safe to run on production: categories, the settings row and
-- policy pages only. Sample products live in supabase/sample-data.sql (dev/preview only).

insert into public.categories (name, slug, description, sort_order) values
  ('Workspace Essentials', 'workspace-essentials', 'Laptop stands, keyboards, mice and desk mats for a comfortable setup.', 1),
  ('Audio & Video', 'audio-video', 'Headsets, webcams and microphones for clear calls and meetings.', 2),
  ('Connectivity', 'connectivity', 'USB-C hubs, adapters and docking stations to connect everything.', 3),
  ('Power & Charging', 'power-charging', 'Mini UPS, power banks and surge protectors to keep you working through outages.', 4),
  ('Storage & Memory', 'storage-memory', 'External SSDs and flash drives for backups and big files.', 5),
  ('Workspace Lifestyle', 'workspace-lifestyle', 'Desk lamps, laptop bags and organisers for a workspace you enjoy.', 6)
on conflict (slug) do nothing;

insert into public.settings (id, store_name, announcement, delivery_note)
values (
  true,
  'JaraCharge',
  'Nationwide delivery · Every order inspected before dispatch',
  'Delivery fee and final total are confirmed on WhatsApp before you pay.'
)
on conflict (id) do nothing;

insert into public.pages (slug, title, body) values
  ('delivery', 'Delivery policy', 'Draft. Write before launch: delivery areas, fees, timelines, what happens if a delivery fails.'),
  ('returns', 'Returns and refunds', 'Draft. Write before launch: how to report a problem, timelines, refunds and replacements. Must respect consumer rights; no blanket "no refund".'),
  ('warranty', 'Warranty', 'Draft. Write before launch: which products carry a warranty, how long, and who handles claims.'),
  ('privacy', 'Privacy policy', 'Draft. Write before launch: what personal data is collected at checkout, why, how long it is kept (Nigeria Data Protection Act 2023).'),
  ('terms', 'Terms of sale', 'Draft. Write before launch.'),
  ('about', 'About JaraCharge', 'Draft. Write before launch.'),
  ('faq', 'Frequently asked questions', 'Draft. Write before launch.')
on conflict (slug) do nothing;
