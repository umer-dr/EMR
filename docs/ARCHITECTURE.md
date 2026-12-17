# Architecture

## Modes

- **Mode A — Standalone Next.js**: this repository’s primary runtime.
- **Mode B — WordPress**: `wordpress/theme/astronaut` + four original plugins under `wordpress/plugins/`, packaged in `wordpress/dist/*.zip`.

## Stack

- Next.js 15 App Router + TypeScript + Tailwind
- Framer Motion, GSAP, Lenis, React Three Fiber
- PostgreSQL in production (`cursor-app.json`), PGlite locally (`.pglite/`)
- SQL migrations in `migrations/`
- AI provider abstraction: OpenAI, Gemini, knowledge fallback
- Auth: bcrypt password hashes + httpOnly session cookies

## Domains

1. Public brand site (Muhammad Umar + Astronaut Solutions)
2. Astronaut AI Assistant (RAG over approved knowledge)
3. Client portal + project intake wizard
4. Admin control plane
5. WordPress compatibility layer

## Security notes

- API keys never use `NEXT_PUBLIC_`
- Rate limiting on auth, contact, chat, intake
- Prompt-injection filtering on chat input
- Healthcare AI disclaimer: not validated clinical decisions
- Role checks: `ADMIN` / `STAFF` / `CLIENT`
