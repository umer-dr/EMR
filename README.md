# Astronaut Platform

Next-generation AI-powered personal portfolio, MedTech innovation platform, and automated digital agency for **Muhammad Umar** and **Astronaut Solutions**.

> Medical is my Profession. Technology is my Passion.

## What’s included

- Premium Next.js public site (Home, About, Services, Portfolio, Contact, Blog)
- Astronaut AI Assistant (provider abstraction + RAG knowledge base)
- Project intake wizard with AI analysis and human approval gates
- Client portal (projects, proposals, tasks, files, invoices, support)
- Admin dashboard modules
- PostgreSQL schema + PGlite local adapter
- WordPress theme + 4 original plugins (ZIP packages in `wordpress/dist/`)

## Quick start

```bash
npm install
npm run seed
npm run dev
```

Local seed credentials (development only):

- Admin: `admin@astronautsolutions.com` / `ChangeMeAdmin!2026`
- Client: `client@example.com` / `ChangeMeClient!2026`

See `docs/INSTALLATION.md`, `docs/ARCHITECTURE.md`, `docs/API.md`, `docs/DATABASE.md`, `docs/DEPLOYMENT.md`, and `docs/QA_REPORT.md`.

Company site: [astronautsolutions.com](https://astronautsolutions.com)


## Hosting / go live

This is a full Next.js app (not static HTML). Deploy options:

- **Cursor/Grok Build** — confirm the publish proposal and choose public
- **Vercel** — import repo, set `DATABASE_URL` + secrets
- **Docker** — `docker compose up -d --build`

See `docs/HOSTING.md` and `docs/DEPLOYMENT.md`.
