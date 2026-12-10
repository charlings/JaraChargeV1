-- Names of the people who run the store, for order timelines ("Marked paid by Ada").
-- Staff can't read other profiles directly (RLS), so this returns only id, name and role,
-- and only to signed-in admins.

create or replace function public.admin_directory()
returns table (id uuid, full_name text, role public.admin_role)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, coalesce(nullif(btrim(p.full_name), ''), u.email, 'Admin'), p.role
  from public.profiles p
  join auth.users u on u.id = p.id
  where public.is_admin();
$$;

revoke execute on function public.admin_directory() from public, anon;
grant execute on function public.admin_directory() to authenticated;
