-- Evora customer profiles. Run this in the Supabase SQL editor (once).
-- One row per Supabase Auth user, created automatically by the trigger
-- below when someone signs up (name/phone come from the signup form).
-- RLS: a customer can read and update ONLY their own row. The anon role
-- has no access at all. The admin reads profiles with the service-role
-- key (admin API route), never from the browser.

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  name text not null default '',
  phone text not null default '',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "own_profile_read" on public.profiles;
create policy "own_profile_read"
  on public.profiles
  for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "own_profile_update" on public.profiles;
create policy "own_profile_update"
  on public.profiles
  for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Create the profile row automatically on every new signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, phone)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
