-- Evora product reviews table. Run this in the Supabase SQL editor (once).
-- Customers write reviews (name + star rating + text) from the product
-- page — no login needed. Reviews are public to read, and the admin
-- panel lists them all and can delete any of them (service-role key).
-- RLS: anyone may READ reviews (public product pages) and INSERT one
-- (guest review form). Nobody may update or delete through the anon or
-- authenticated keys — deletes go through the admin API route with the
-- service-role key only.

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  product_id text not null,
  customer_name text not null,
  email text,
  rating int not null check (rating >= 1 and rating <= 5),
  review text not null,
  images text[] not null default '{}',
  created_at timestamptz not null default now()
);

-- Safety: if the table was already created without the images column.
alter table public.reviews add column if not exists images text[] not null default '{}';

alter table public.reviews enable row level security;

-- Public read for the product pages (anon + signed-in customers).
drop policy if exists "public_read_reviews" on public.reviews;
create policy "public_read_reviews"
  on public.reviews
  for select
  to anon, authenticated
  using (true);

-- Public submit from the guest review form (anon + signed-in customers).
drop policy if exists "public_insert_reviews" on public.reviews;
create policy "public_insert_reviews"
  on public.reviews
  for insert
  to anon, authenticated
  with check (true);

-- No UPDATE / DELETE policy for anon or authenticated:
-- deletes are done by the service-role key only (admin API route).
