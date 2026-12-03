-- Evora seed: the 8 current scents, exactly as hardcoded in the site today.
-- Run this in the Supabase SQL editor right after products.sql (once).
-- Safe to re-run: ON CONFLICT updates the row instead of duplicating it.
-- Per-size prices use the site's own formula (30 ml = 50 ml x 0.75,
-- 100 ml = 50 ml x 1.6, rounded to the nearest Rs. 50 minus 1).

insert into public.products
  (id, name, insp, fam, who, img, price_30, price_50, price_100, was, badge, tag, "desc", top, heart, base, longevity, sillage)
values
  ('baccarat', 'Baccarat Rouge', 'Maison Francis Kurkdjian · Baccarat Rouge 540', 'Oriental', 'Unisex', '/images/baccarat.jpg', 2599, 3499, 5599, 4499, 'Bestseller',
   'Saffron, ambergris and a whisper of jasmine — the glow everyone asks about.',
   'The icon. Airy jasmine and fiery saffron melt into warm amberwood and fir resin, leaving the famous luminous trail that strangers stop you to ask about.',
   'Saffron · Jasmine', 'Amberwood · Ambergris', 'Fir Resin · Cedar', 90, 85),
  ('aventus', 'Creed Aventus', 'Creed · Aventus', 'Woody', 'For Him', '/images/aventus.webp', 2449, 3299, 5299, 4199, 'Bestseller',
   'Smoky pineapple and birch — the scent of success.',
   'A bold opening of pineapple, blackcurrant and bergamot over smoky birch and patchouli, drying down to musk, oakmoss and vanilla. Power, bottled.',
   'Pineapple · Bergamot · Blackcurrant · Apple', 'Birch · Patchouli · Jasmine · Rose', 'Musk · Oakmoss · Ambergris · Vanilla', 88, 82),
  ('cherry', 'Lost Cherry', 'Tom Ford · Lost Cherry', 'Oriental', 'Unisex', '/images/cherry.webp', 2399, 3199, 5099, 3999, 'New',
   'Black cherry liqueur and bitter almond — sweet, dark, addictive.',
   'Ripe black cherry soaked in liqueur with a bite of bitter almond, softened by Turkish rose and plum, and warmed through with tonka bean and sandalwood.',
   'Black Cherry · Cherry Liqueur · Bitter Almond', 'Turkish Rose · Jasmine · Plum', 'Tonka Bean · Vanilla · Peru Balsam · Sandalwood', 80, 78),
  ('desire', 'Dunhill Desire', 'Dunhill · Desire Red', 'Woody', 'For Him', '/images/desire.webp', 1849, 2499, 3999, 3199, '',
   'Warm apple, rose and vanilla — pure evening magnetism.',
   'A warm, confident classic: crisp apple and citrus over rose and teak wood, settling into smooth vanilla and musk. Made for dinners that run late.',
   'Apple · Lemon · Neroli · Bergamot', 'Rose · Teak Wood · Patchouli', 'Vanilla · Musk · Labdanum', 76, 72),
  ('coolwater', 'Cool Water', 'Davidoff · Cool Water', 'Fresh & Aquatic', 'For Him', '/images/coolwater.webp', 1699, 2299, 3699, 2899, '',
   'Sea water, mint and lavender — a cold wave on hot skin.',
   'The original aquatic: sea water, mint and lavender crashing over sandalwood and neroli, with a clean musky base. Fresh enough for the gym, sharp enough for the office.',
   'Sea Water · Lavender · Mint · Rosemary · Coriander', 'Sandalwood · Jasmine · Neroli · Geranium', 'Musk · Oakmoss · Cedar · Amber', 70, 66),
  ('office', 'Office for Men', 'Fragrance One · Office for Men', 'Woody', 'For Him', '/images/office.webp', 2149, 2899, 4649, 3599, 'Office Pick',
   'Crisp bergamot and ambroxan — compliments between meetings.',
   'Engineered for the workplace: bright bergamot and ambrette over iris and patchouli, powered by a clean ambroxan-musk base that projects politely all day.',
   'Bergamot · Ambrette · Citrus', 'Iris · Patchouli', 'Ambroxan · Musk · Amber', 84, 75),
  ('poison', 'Dior Poison', 'Dior · Poison', 'Oriental', 'For Her', '/images/poison.webp', 2099, 2799, 4499, 3499, '',
   'Dark plum, tuberose and incense — dangerously beautiful.',
   'A hypnotic oriental: dark plum and wild berries spiced with coriander, a heart of tuberose, honey and incense, and a base of vanilla and amber that smoulders for hours.',
   'Plum · Wild Berries · Coriander · Anise', 'Tuberose · Incense · White Honey · Cinnamon · Rose', 'Vanilla · Amber · Sandalwood · Musk · Vetiver', 92, 88),
  ('crystal', 'Bright Crystal', 'Versace · Bright Crystal', 'Floral', 'For Her', '/images/crystal.webp', 1949, 2599, 4149, 3299, '',
   'Yuzu, peony and lotus — light you can wear.',
   'Sparkling yuzu and pomegranate over a bouquet of peony, lotus and magnolia, resting on soft musk and amber. Bright, feminine, effortlessly pretty.',
   'Yuzu · Pomegranate · Ice Accord', 'Peony · Lotus · Magnolia', 'Musk · Mahogany · Amber', 68, 62)
on conflict (id) do update set
  name = excluded.name,
  insp = excluded.insp,
  fam = excluded.fam,
  who = excluded.who,
  img = excluded.img,
  price_30 = excluded.price_30,
  price_50 = excluded.price_50,
  price_100 = excluded.price_100,
  was = excluded.was,
  badge = excluded.badge,
  tag = excluded.tag,
  "desc" = excluded."desc",
  top = excluded.top,
  heart = excluded.heart,
  base = excluded.base,
  longevity = excluded.longevity,
  sillage = excluded.sillage;
