# BitElevate Track Finder + Apply

**A standalone prototype built for the Cynbit assessment.** It gives prospective BitElevate interns a guided way to explore the Full-Stack Web, UI/UX Design, and Python & AI tracks, then submit an application. The idea targets a funnel gap found during the Cynbit site audit: there was no guided path from interest in BitElevate to choosing a track and applying.

> This prototype is not part of, and is not integrated into, [cynbit.in](https://www.cynbit.in/).

## Live demo

**Live URL:** `[TODO: add the deployed prototype URL]`

## Screenshots

Add current screenshots here after deployment. Do not treat these placeholders as captures of the live site.

| Screen | Screenshot |
|---|---|
| Landing page | `[TODO: add home screenshot]` |
| Quiz result | `[TODO: add quiz result screenshot]` |
| Apply form | `[TODO: add apply form screenshot]` |
| Admin applicants table | `[TODO: add admin screenshot]` |

## Features

- Mobile-first landing page with three static track cards.
- Five-question quiz with a recommended track, backup track, match percentage, and explanation.
- Application form with inline validation, server validation, normalized email deduplication, and a honeypot.
- Eight-character application reference code and a private status lookup using email plus code.
- Server recomputation of quiz results before the application is saved.
- PostgreSQL persistence through Prisma.
- Password-gated admin area with an eight-hour signed session cookie, track/status filters, and status updates.
- Accessible validation summaries, labelled fields, keyboard-operable quiz controls, and reduced-motion support.

## Stack

- Next.js 15 App Router and React 19 with TypeScript
- Tailwind CSS 4 and custom CSS
- PostgreSQL with Prisma 6
- Zod 4 for server-side input validation
- Vitest for scoring unit tests
- ESLint 9

Server components are used for page content and admin data. Client-side code is limited to the quiz interactions and application submission feedback.

## Local setup

Requirements: Node.js 20 or newer, npm, and a PostgreSQL database.

```sh
npm install
cp .env.example .env
```

Set the values in `.env` for your database and admin session. Keep `.env` private and never commit real credentials. Apply the Prisma migration and start the development server:

```sh
npx prisma migrate dev
npm run dev
```

Open `http://localhost:3000`. The admin sign-in is at `/admin/login`. Configure a strong `ADMIN_PASSWORD` and a random `ADMIN_SESSION_SECRET` of at least 32 characters before using the admin area.

## Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string, normally the pooled connection in production. |
| `DIRECT_URL` | Direct PostgreSQL connection used by Prisma migrations. |
| `ADMIN_PASSWORD` | Shared password for the prototype admin login. |
| `ADMIN_SESSION_SECRET` | HMAC signing secret for the admin session cookie; use a long random value. |
| `NEXT_PUBLIC_SITE_URL` | Public site URL for deployment configuration; set it to the deployed origin. |

`.env.example` contains placeholders only.

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start Next.js in development mode. |
| `npm run build` | Generate Prisma Client and create a production build. |
| `npm start` | Serve the production build. |
| `npm run lint` | Run ESLint. |
| `npm test` | Run Vitest once. |
| `npm run test:watch` | Run Vitest in watch mode. |
| `npm run db:generate` | Generate Prisma Client. |
| `npm run db:migrate` | Run `prisma migrate dev`. |
| `npm run db:seed` | Seed demo applicants; **currently unavailable** because `prisma/seed.ts` has not been added. |

## Project structure

```text
prisma/
  migrations/                 Initial Applicant table migration
  schema.prisma               Applicant, Track, and Status definitions
src/
  app/
    admin/                    Login, protected table, filters, status action
    api/admin/                 Login and logout routes
    api/applications/          Application validation and persistence API
    apply/                     Application form and success page
    status/                    Email and reference-code lookup
    quiz/                      Quiz page and interactive quiz
    page.tsx                   Landing page
    layout.tsx                 Root layout and metadata
    globals.css                Responsive and accessible styles
  lib/
    admin-auth.ts              Signed session cookie helpers
    db.ts                      Prisma client singleton
    quiz-config.ts             Track, question, and option definitions
    rate-limit.ts              Process-local per-IP throttling
    reference-code.ts          Cryptographic application reference codes
    scoring.ts                 Pure quiz scoring function
    scoring.test.ts            Scoring unit tests
    reference-code.test.ts     Reference-code generator tests
docs/
  REPORT.md                    Technical report
```

## How scoring works

Each quiz option adds a three-value score vector ordered `[FULLSTACK, UIUX, PYTHON_AI]`. The application sums the selected option scores for each track. The highest total is recommended; ties follow the fixed priority `FULLSTACK`, then `PYTHON_AI`, then `UIUX`. The next-highest track is shown as the backup. Match percentage is the recommended track's score divided by the maximum possible score for that track across the five questions, rounded to the nearest integer.

The quiz displays a result in the browser. When an application is submitted, the server validates the raw answers and recomputes the recommendation and match score; it does not trust a client-provided score.

## Lighthouse: Cynbit baseline and prototype results

The before measurements below are the Cynbit results recorded in the project audit on December 16, 2026, using Chrome and custom throttling. The audit also found about 195 KiB of unused JavaScript, 9–10 long main-thread tasks on mobile, render-blocking requests, a “Modern HTTP” warning, a large DOM, invalid list markup, and skipped heading levels. Prototype measurements are intentionally left blank until they are captured. The project target is mobile Lighthouse Performance ≥90, Accessibility ≥95, Best Practices 100, SEO 100, and LCP under 2.5 seconds; these are goals, not measured results. Measure mobile in incognito and record the median of three runs. The prototype routes are not identical to Cynbit's pages, so interpret this as a funnel-focused comparison rather than a like-for-like page benchmark.

| Before: Cynbit page | Device | Perf | A11y | Best Practices | SEO | LCP | After: prototype route | Device | Perf | A11y | Best Practices | SEO | LCP |
|---|---|---:|---:|---:|---:|---:|---|---|---:|---:|---:|---:|---:|
| Home | Mobile | 63 | 86 | 100 | 100 | 4.5 s | `/` | Mobile | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** |
| Home | Desktop | 77 | 86 | 100 | 100 | 3.3 s | `/` | Desktop | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** |
| `/bitelevate` (run 2) | Mobile | 67 | 90 | 100 | 100 | 12.2 s | `/quiz` | Mobile | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** |
| `/bitelevate` (run 2) | Desktop | 68 | 90 | 100 | 100 | 4.1 s | `/quiz` | Desktop | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** |
| `/contact` | Mobile | 66 | 90 | 100 | 100 | 11.5 s | `/apply` | Mobile | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** |
| `/contact` | Desktop | 78 | 90 | 100 | 100 | 3.3 s | `/apply` | Desktop | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** | **[TODO: measure]** |

## Limitations

- Email validation checks format only; there is no email verification.
- The application rate limit is in memory, allows five requests per IP per ten-minute window, and resets independently on each serverless instance.
- Admin access uses a single shared password rather than individual accounts or roles.
- There are no email notifications.
- CSV export and applicant search are not implemented yet.
- This is a standalone assessment prototype and is not integrated into `cynbit.in`.
- The live URL, prototype Lighthouse results, and screenshots above remain placeholders until deployment and measurement.

## Next steps

1. Deploy the prototype and fill in the live URL and screenshot placeholders.
2. Measure mobile Lighthouse performance on the landing, quiz, and apply flow; record the median of three runs.
3. Replace in-memory throttling with a shared rate-limit store and add per-user admin authentication.
4. Add verified email notifications, funnel drop-off analytics, and CSV export/search if the assessment scope expands.
5. Explore integration with Cynbit's site only with access and approval from its maintainers.
