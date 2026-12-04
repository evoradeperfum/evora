-- Evora review-images storage bucket. Run this in the Supabase SQL editor (once).
-- Public READ so review photos load on the product pages and in the admin.
-- There is NO upload policy for anon/authenticated — uploads go through
-- the public review-upload API route with the service-role key only.
-- Only the photo URL is stored in the reviews table (images column);
-- image bytes never go in the database, so the site stays fast.

insert into storage.buckets (id, name, public)
values ('review-images', 'review-images', true)
on conflict (id) do nothing;

drop policy if exists "public_read_review_images" on storage.objects;
create policy "public_read_review_images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'review-images');
