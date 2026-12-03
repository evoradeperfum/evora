-- Evora orders table. Run this in the Supabase SQL editor (once).
-- Re-pushed 2026-12-03 after the repo was made public, so Vercel deploys it.
-- The anon key may only INSERT rows; it cannot read, update or delete them,
-- so customer names and phone numbers stay private. Orders are read from
-- the Supabase dashboard / service-role key only.

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_no text unique not null,
  customer_name text not null,
  phone text not null,
  city text not null,
  postcode text,
  address text not null,
  email text,
  note text,
  payment_method text not null,
  items jsonb not null default '[]'::jsonb,
  subtotal int not null,
  delivery_fee int not null,
  total int not null,
  status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- Safe to re-run on a table created before the postcode column existed.
alter table public.orders add column if not exists postcode text;

alter table public.orders enable row level security;

-- Anon role: INSERT only. No SELECT / UPDATE / DELETE policy for anon.
drop policy if exists "anon_insert_orders" on public.orders;
create policy "anon_insert_orders"
  on public.orders
  for insert
  to anon
  with check (true);
