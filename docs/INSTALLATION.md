# Installation

## Prerequisites

- Node.js 20+
- npm 10+
- Optional: PostgreSQL 15+ for production-like local DB
- Optional: WordPress 6.4+ / PHP 8.2+ for Mode B

## Local (Mode A)

```bash
npm install
# leave DATABASE_URL unset to use PGlite
# Passwords are never committed — provide them only via environment variables:
SEED_ADMIN_PASSWORD='your-strong-password' \
SEED_CLIENT_PASSWORD='your-client-password' \
npm run seed
npm run dev
```

Open http://127.0.0.1:3000

Default seed emails (override with `SEED_ADMIN_EMAIL` / `SEED_CLIENT_EMAIL`):
`admin@astronautsolutions.com` and `client@example.com`.

## Environment

Copy `.env.example` to your secret manager / Cursor App Secrets. Do not commit real keys.

Required for full AI replies: `OPENAI_API_KEY` or `GEMINI_API_KEY`.
Without keys, the assistant runs in knowledge fallback mode.

## WordPress (Mode B)

1. Install theme from `wordpress/theme/astronaut`
2. Install ZIPs from `wordpress/dist/`:
   - astronaut-ai-assistant.zip
   - astronaut-portfolio-manager.zip
   - astronaut-client-portal.zip
   - astronaut-automation-engine.zip
3. Activate plugins and set API URL to your Next.js deployment
4. Use shortcodes / Gutenberg blocks as documented in each plugin `readme.txt`

## Production build

```bash
npm run build
npm run start
```

Published Cursor apps with `cursor-app.json` receive `DATABASE_URL` automatically; migrations run after build via `scripts/migrate.mjs`.
