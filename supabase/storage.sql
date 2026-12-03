-- Evora product-images storage bucket. Run this in the Supabase SQL editor (once).
-- Public READ so product photos load on the shop. There is NO upload
-- policy for anon/authenticated — uploads go through the admin API route
-- with the service-role key only.

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

drop policy if exists "public_read_product_images" on storage.objects;
create policy "public_read_product_images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'product-images');
