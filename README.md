# Evora — Next.js

Luxury perfume ecommerce site (Dark Purple #3E1F47 + Butter Yellow #F3E3A0), converted from the single-file build with **no design or behaviour changes**.

- `app/page.jsx` — the site markup (client component; the original script runs once on mount)
- `app/layout.jsx` — metadata, viewport, Google Fonts links (plain `<link>`, no next/font)
- `app/globals.css` — the original stylesheet, unchanged
- `lib/evora-site.js` — the original site script (catalogue, orbit stage, cart, checkout, cursor FX)
- `public/images/` — the 9 product/hero images, extracted from data URIs

## Run

```bash
npm install
npm run dev    # http://localhost:3000
npm run build  # production build
npm start      # serve the production build
```

Checkout is on-screen only (COD / bank transfer, Rs. 250 delivery, free over Rs. 5,000) — orders are not sent to a phone or email yet.
