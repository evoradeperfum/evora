-- Evora contact messages table. Run this in the Supabase SQL editor (once).
-- The anon key may only INSERT rows; it cannot read, update or delete them,
-- so customer names, phone numbers and messages stay private. Messages are
-- read from the Supabase dashboard / service-role key only.
-- NOTE: /api/contact now saves server-side with the service-role key first
-- (anon insert is only a fallback), but this table must still exist —
-- without it both save paths fail and the form honestly reports that
-- the message was not saved.

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  message text not null,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

-- Anon role: INSERT only. No SELECT / UPDATE / DELETE policy for anon.
drop policy if exists "anon_insert_contact_messages" on public.contact_messages;
create policy "anon_insert_contact_messages"
  on public.contact_messages
  for insert
  to anon
  with check (true);
