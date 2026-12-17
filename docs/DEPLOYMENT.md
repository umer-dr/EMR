# Deployment

## Cursor / Grok Build apps

1. Ensure `cursor-app.json` contains `{ "database": "postgres" }`
2. Bind secrets: `OPENAI_API_KEY` or `GEMINI_API_KEY`, `RESEND_API_KEY`, `EMAIL_FROM`, `CONTACT_TO_EMAIL`, public WhatsApp/calendar URLs as needed
3. Publish the app folder (repo root)
4. Confirm migrations applied on first build

## Generic Node host

1. Provision PostgreSQL
2. Set `DATABASE_URL`
3. `npm ci && npm run build && npm run seed` (seed only for empty DB / carefully)
4. `npm run start`
5. Put TLS termination and backups in front of Postgres

## Remaining configuration

- AI provider keys for non-fallback responses
- Resend (or swap email adapter) for notifications
- WhatsApp + calendar public URLs
- Stripe keys if enabling invoice checkout
- Bootstrap admin via `SEED_ADMIN_PASSWORD` secret (no default password in source)
