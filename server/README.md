# PickyPal — Wati webhook server

Auto-replies on WhatsApp via **Wati** + **Supabase** (hardcoded bot, no OpenAI yet).

## Setup

1. Copy env file and fill secrets (never commit `.env`):

```bash
cd server
copy .env.example .env
```

```env
WATI_API_URL=https://live-mt-server.wati.io/10165282
WATI_TOKEN=your_token
SUPABASE_URL=https://jaueikacjfxaegwhzvnk.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
PORT=3000
```

2. Install and run:
le
```bash
npm install
npm start
```

3. Expose with ngrok (second terminal):

```bash
ngrok http 3000
```

4. **Wati → Connectors → Webhooks → Add**

| Field | Value |
|-------|--------|
| URL | `https://YOUR-NGROK.ngrok-free.app/webhook/wati` |
| Events | **Message received** (and optionally new contact) |

5. Test from **another phone** → message **+92 337 4250111** → `salam`  
   Do **not** reply manually in Wati Inbox — bot should answer.

## Commands (after onboarding)

| User sends | Bot does |
|------------|----------|
| (first message) | Onboarding: name, city, diet, allergies, spice |
| `menu` | Lists safe restaurants from Supabase view |
| `profile` | Shows saved preferences |
| `help` | Command list |

## Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/health` | Health check |
| POST | `/webhook/wati` | Wati incoming messages |

## Notes

- Onboarding state is **in memory** — restart server clears in-progress signups.
- Rotate keys if they were ever pasted in chat.
- Production: deploy to Railway/Render and use a fixed webhook URL instead of ngrok.
