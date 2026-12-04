-- Evora backfill: create a profiles row for every Supabase Auth user
-- that does not have one yet. Run this in the Supabase SQL editor (once).
-- Why it is needed: the profiles row is created by the handle_new_user()
-- trigger (profiles.sql) at signup. An account created BEFORE that
-- trigger existed (or before profiles.sql was run) has an auth.users row
-- but no profiles row, so it never shows in Admin → Accounts. This query
-- fills those gaps from auth.users (email) and raw_user_meta_data
-- (name/phone from the signup form). Safe to run repeatedly — it only
-- inserts rows that are missing (ON CONFLICT DO NOTHING).

insert into public.profiles (id, email, name, phone)
select
  u.id,
  u.email,
  coalesce(u.raw_user_meta_data ->> 'name', ''),
  coalesce(u.raw_user_meta_data ->> 'phone', '')
from auth.users u
left join public.profiles p on p.id = u.id
where p.id is null
on conflict (id) do nothing;
