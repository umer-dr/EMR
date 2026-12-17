# QA report

Updated after verification on the delivery branch. This is not a claim of 100% bug-free software.

## Automated results

| Suite | Result | Notes |
| --- | --- | --- |
| TypeScript (`tsc --noEmit`) | Passed | |
| ESLint (`next lint`) | Passed | Unused-var warnings fixed |
| Unit (`vitest`) | Passed (2/2) | slugify, prompt filter |
| Production build | Passed | Next.js 15.5.9 |
| Playwright smoke | Passed (3/3) | Home, services/portfolio, login |
| API health | Passed | `{ ok: true, db: true }` |
| Auth login/me | Passed | Seed admin + client |
| Chat (knowledge mode) | Passed | No LLM key configured |
| Project intake | Passed | Creates UNDER_REVIEW + AI brief |
| Proposal send + accept | Passed | Admin → client workflow |

## Manual / scripted flows verified

- Homepage hero + AnatomIQ featured content from seed
- Services catalog with AVAILABLE / EXPERIMENTAL / FUTURE labels
- Client registration/login gates for intake
- Admin project status + proposal composer APIs

## Known limitations

- Payment capture is architected (tables + env hooks) but not a full Stripe Checkout UI.
- Portal “Messages” is a support/escalation surface; notifications + proposals are the primary communication path.
- GSAP is installed; homepage motion prioritizes Framer Motion + React Three Fiber.
- WordPress plugins are installable (settings, REST, shortcodes/blocks, CPT, uninstall). Deep sync needs API URL pointing at the Next.js deployment.
- Without AI API keys, chat/intake use knowledge/analysis fallbacks.

## Remaining configuration

- Bind `OPENAI_API_KEY` or `GEMINI_API_KEY` for live LLM replies (authenticated sessions)
- Bind `RESEND_API_KEY`, `EMAIL_FROM`, `CONTACT_TO_EMAIL` for email notifications
- Bind `SEED_ADMIN_PASSWORD` to bootstrap the first admin account
- Set public WhatsApp/calendar URLs in the deployment environment
