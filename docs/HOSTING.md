# Hosting & public deploy

This is a **full Next.js application** (frontend + API + database). It is not a static HTML zip. Deploy to a Node-capable host.

## Option A — Cursor / Grok Build (recommended in this workspace)

1. Confirm the publish proposal for `astronaut-platform`
2. Choose **public** visibility if you want anyone with the URL
3. Add secrets in App Secrets when ready (AI/email/payments)
4. Postgres is provisioned automatically via `cursor-app.json`

## Option B — Vercel

1. Import the GitHub repo
2. Framework: Next.js (see `vercel.json`)
3. Add Postgres (`DATABASE_URL`) and secrets from `.env.example`
4. Deploy — build runs migrations + seed

## Option C — Docker VPS / any Linux host

```bash
docker compose up -d --build
```

App: http://YOUR_SERVER:3000  
DB: Postgres 16 with migrate/seed on build/start path

Or manually:

```bash
npm ci
export DATABASE_URL=postgresql://...
npm run build   # migrate + seed
npm run start
```

Put Nginx/Caddy TLS in front of port 3000.

## After go-live checklist

- Set `SEED_ADMIN_PASSWORD` (and optional `SEED_CLIENT_PASSWORD`) as app secrets before first seed/build if you need a bootstrap admin
- Set `NEXT_PUBLIC_APP_URL` to your public domain
- Bind AI + email secrets for production messaging
- Point WordPress plugin API URLs (Mode B) at this deployment if used
