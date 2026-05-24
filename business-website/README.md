# PickyPal — Business Website

Marketing site for Wati / Meta verification. **React + Vite + Tailwind CSS v4 + Framer Motion.**

## Languages

English, Urdu, Punjabi, Pashto, Sindhi, Saraiki, Hindko, Balochi — switch via header dropdown (RTL for regional scripts).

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
