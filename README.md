# OneStore Clone — Supabase Version

This version replaces Local Storage with Supabase so products persist properly and update across devices.

## What changed
- Storefront reads products from `public.products`
- Admin page requires Supabase Auth sign-in
- Product CRUD happens in Supabase
- Optional live updates are enabled through Supabase Realtime

## Files
- `index.html` — public storefront
- `admin.html` — authenticated product management
- `styles.css` — shared styling
- `config.example.js` — copy to `config.js` and fill in your project values
- `data.js` — shared Supabase API layer
- `store.js` — storefront UI and realtime refresh
- `admin.js` — auth + product CRUD
- `supabase.sql` — database schema + RLS policies

## Setup
1. In Supabase, open the SQL editor and run `supabase.sql`.
2. In Supabase Auth, create your admin user.
3. Copy `config.example.js` to `config.js`.
4. Paste your Supabase project URL and anon key into `config.js`.
5. Commit and push the project to GitHub.
6. Redeploy your static host.

## Auth notes
- `admin.html` requires a signed-in user.
- The anon key is safe to expose in frontend code when you use Row Level Security.
- The storefront only reads products whose `status = 'active'`.

## Realtime notes
- The storefront subscribes to changes on `products`.
- The admin table also refreshes when products change.
- Realtime works best after `alter publication supabase_realtime add table public.products;` has been run.

## Suggested deployment
This project works well on GitHub Pages, Netlify, Vercel, or Cloudflare Pages.

## Important
Do not forget to actually create `config.js`. The project intentionally ships with `config.example.js` so you do not accidentally commit secrets without reviewing them.
