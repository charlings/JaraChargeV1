-- Newsletter sign-ups from the footer and the newsletter popup.
-- Inserted only through subscribe_newsletter() by server code; only the owner can read the list.

create table public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique
    check (email = lower(email) and char_length(email) <= 200 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  source text not null default 'footer' check (source in ('footer', 'popup')),
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;

create policy "newsletter: owner reads" on public.newsletter_subscribers
  for select to authenticated
  using ((select public.is_owner()));

create policy "newsletter: owner deletes" on public.newsletter_subscribers
  for delete to authenticated
  using ((select public.is_owner()));

-- Returns true for a new sign-up, false if the email was already on the list.
create or replace function public.subscribe_newsletter(p_email text, p_source text default 'footer')
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_id uuid;
begin
  if char_length(v_email) > 200 or v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    raise exception using errcode = 'P0001', message = 'INVALID_EMAIL';
  end if;
  insert into public.newsletter_subscribers (email, source)
  values (v_email, case when p_source = 'popup' then 'popup' else 'footer' end)
  on conflict (email) do nothing
  returning id into v_id;
  return v_id is not null;
end;
$$;

revoke execute on function public.subscribe_newsletter(text, text) from public, anon, authenticated;
grant execute on function public.subscribe_newsletter(text, text) to service_role;
