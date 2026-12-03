-- Evora newsletter subscribers table. Run this in the Supabase SQL editor (once).
-- Stores emails from the footer newsletter form and from the "Email me with
-- news and offers" checkbox on the order confirmation screen. The public
-- /api/newsletter route writes with the service-role key (upsert on email,
-- so signing up twice is not an error); the anon key may only INSERT rows.
-- Subscribers are read from the Supabase dashboard / service-role key only,
-- or from the Admin panel via /api/admin/newsletter.

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text unique not null,
  source text not null default 'website',
  created_at timestamptz not null default now()
);

alter table public.newsletter_subscribers enable row level security;

-- Anon role: INSERT only. No SELECT / UPDATE / DELETE policy for anon.
drop policy if exists "anon_insert_newsletter_subscribers" on public.newsletter_subscribers;
create policy "anon_insert_newsletter_subscribers"
  on public.newsletter_subscribers
  for insert
  to anon
  with check (true);
