-- Evora "Build Your Tester Set" product. Run this once in the Supabase
-- SQL editor so the tester set exists in the products table and can be
-- edited in Admin -> Products.
--
-- price_50 is the PER-TESTER price (placeholder Rs. 500 — change it in
-- Admin -> Products -> Build Your Tester Set -> "Price per tester").
-- price_30 / price_100 are set to the same value only because the
-- table requires them; the site never uses them for this product.
-- The set total is: chosen tester quantity (5-10) x price_50.
--
-- Safe to re-run: ON CONFLICT DO NOTHING means it never overwrites a
-- price or text you later edit in the admin panel.

insert into public.products
  (id, name, insp, fam, who, img, price_30, price_50, price_100, was,
   badge, tag, "desc", top, heart, base, longevity, sillage)
values
  ('tester-set',
   'Build Your Tester Set',
   'Choose 5–10 fragrances · 5 ml testers',
   'Tester Set',
   'Unisex',
   '/images/story-baccarat-silk.jpg',
   500, 500, 500, 0,
   'Build Your Set',
   'Pick 5, 6, 7, 8, 9 or 10 different Evora fragrances — each tester is 5 ml — and build your own tester set.',
   'Not sure which Evora scent is yours yet? Build a tester set of 5 to 10 different fragrances, wear each one properly, then come back for the full bottle you love most. Each tester is a 5 ml vial. The price shown is per tester — choose how many testers you want and select your fragrances below.',
   'Your choice',
   '5–10 different 5 ml testers',
   'Your personal discovery set',
   80, 75)
on conflict (id) do nothing;
