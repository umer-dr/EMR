# API documentation

All mutating routes validate input with Zod. Authenticated routes require the `as_session` cookie.

## Auth

- `POST /api/auth/register` — create CLIENT account
- `POST /api/auth/login` — login
- `POST /api/auth/logout` — logout
- `GET /api/auth/me` — current user

## Public

- `POST /api/contact` — multipart contact form
- `POST /api/chat` — Astronaut AI Assistant
- `GET /api/health` — health + DB check

## Client

- `POST /api/projects/intake` — AI-assisted project intake
- `GET /api/proposals?projectId=` — list proposals
- `POST /api/proposals/:id/respond` — accept/reject

## Admin / staff

- `POST /api/proposals` — create/send proposal
- `GET|POST /api/tasks` — task list/create
- `PATCH /api/tasks/:id` — update task
- `GET|POST /api/knowledge` — knowledge base
- `PATCH /api/admin/projects/:id` — project status workflow
- `POST /api/admin/timeline` — editable About timeline
- `GET|POST|DELETE /api/admin/portfolio` — portfolio CRUD
