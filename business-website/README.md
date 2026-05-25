# PickyPal — Business Website

Marketing site for Wati / Meta verification. **React + Vite + Tailwind CSS v4 + Framer Motion.**

## Languages

English, Urdu, Punjabi, Pashto — switch via header dropdown (RTL for Urdu and Pashto).

## Environment variables

Copy `.env.example` to `.env` and fill in:

- `VITE_SUPABASE_URL` — Supabase project URL
- `VITE_SUPABASE_ANON_KEY` — Supabase anon key
- `VITE_MAKECOM_WEBHOOK_URL` — Make.com webhook for order/menu events

## Restaurant portal

Routes under `/restaurant/*`:

- `/restaurant/login` — owner login
- `/restaurant/apply` — partner application
- `/restaurant/dashboard` — stats & open/closed toggle
- `/restaurant/orders` — live orders (Supabase Realtime)
- `/restaurant/menu` — menu management
- `/restaurant/payments` — revenue & CSV export

Run the SQL migration in `supabase/migrations/20250526120000_restaurant_portal.sql` against your Supabase project.

## Before deploy

1. Copy your logo to `public/logo.png` (falls back to `logo.svg` if missing).
2. Edit `src/config.js`:
   - `whatsappNumber` — e.g. `923001234567` (no `+`)
   - `email` / `emailDisplay`

## Run locally

```bash
cd business-website
npm install
npm run dev
```

Open http://localhost:5173

## Build for production

```bash
npm run build
```

Output in `dist/` — deploy to Netlify, Vercel, or GitHub Pages.

### Netlify

- Build command: `npm run build`
- Publish directory: `dist`

### Vercel

- Root: `business-website`
- Framework: Vite

## Paste URL in Wati / Meta

Use your live URL (e.g. `https://pickypal.netlify.app`) as your business website.
