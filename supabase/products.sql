-- Evora products table. Run this in the Supabase SQL editor (once).
-- The catalogue lives here from Step 3 on: the shop reads products from
-- this table, and the admin panel adds/edits/deletes them. Prices are
-- stored per size (30/50/100 ml) so the admin can set each one exactly;
-- `was` is the 50 ml compare-at price (30/100 ml compare prices are
-- derived the same way the site always did: x0.75 for 30 ml, x1.6 for
-- 100 ml, rounded to the nearest Rs. 50 minus 1).
-- RLS: anyone may READ products (public shop). Nobody may write through
-- the anon/authenticated keys — writes go through the server API routes
-- with the service-role key only.

create table if not exists public.products (
  id text primary key,
  name text not null,
  insp text not null default '',
  fam text not null default 'Oriental',
  who text not null default 'Unisex',
  img text not null default '',
  price_30 int not null,
  price_50 int not null,
  price_100 int not null,
  was int not null default 0,
  badge text not null default '',
  tag text not null default '',
  "desc" text not null default '',
  top text not null default '',
  heart text not null default '',
  base text not null default '',
  longevity int not null default 80,
  sillage int not null default 75,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

-- Public read for the shop (anon + signed-in customers).
drop policy if exists "public_read_products" on public.products;
create policy "public_read_products"
  on public.products
  for select
  to anon, authenticated
  using (true);

-- No INSERT / UPDATE / DELETE policy for anon or authenticated:
-- writes are done by the service-role key only (admin API routes).
