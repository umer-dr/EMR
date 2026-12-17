# Database

Schema lives in `migrations/001_init.sql`.

## Core tables

users, user_profiles, sessions, services, portfolio_projects, timeline_events, blog_posts, testimonials, contact_submissions, client_projects, proposals, tasks, task_comments, milestones, deliverables, file_attachments, conversations, chat_messages, knowledge_documents, notifications, invoices, payments, activity_logs, website_settings, ai_usage, rate_limits

## Local vs published

- Local: PGlite directory `.pglite/` (gitignored)
- Published: Postgres via `DATABASE_URL`

Apply published migrations with `node scripts/migrate.mjs` (also chained after `next build`).
