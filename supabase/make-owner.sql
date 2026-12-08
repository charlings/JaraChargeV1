-- Run ONCE in the Supabase SQL editor after you've created your own login
-- (Authentication → Users → Add user). Replace the email with yours.
insert into public.profiles (id, full_name, role)
select id, 'Charles Udeh', 'owner'
from auth.users
where email = 'YOUR-EMAIL@example.com'
on conflict (id) do update set role = 'owner';
