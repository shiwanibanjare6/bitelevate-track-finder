# BitElevate Track Finder + Apply

**Technical report · Cynbit assessment prototype**

> **Prototype status:** This is a standalone demonstration. It is not integrated into `cynbit.in`. The live URL, screenshots, and prototype Lighthouse scores are intentionally marked as placeholders until deployment and measurement.

## 1. Problem statement and audit findings

The assessment asks for a meaningful improvement to Cynbit's website. The audit identified a gap in the BitElevate internship funnel: visitors have no guided way to choose among Full-Stack Web, UI/UX Design, and Python & AI or continue directly to an application. At the same time, mobile loading and accessibility issues make the current path harder to use.

The following Lighthouse runs were recorded on December 16, 2026, in Chrome with custom throttling. The `/bitelevate` mobile result is run 2; run 1 was not reproduced and is therefore treated as unverified.

| Page | Device | Perf | A11y | Best Practices | SEO | LCP |
|---|---|---:|---:|---:|---:|---:|
| Home | Mobile | 63 | 86 | 100 | 100 | 4.5 s |
| Home | Desktop | 77 | 86 | 100 | 100 | 3.3 s |
| `/bitelevate` | Mobile (run 2) | 67 | 90 | 100 | 100 | 12.2 s |
| `/bitelevate` | Desktop (run 2) | 68 | 90 | 100 | 100 | 4.1 s |
| `/contact` | Mobile | 66 | 90 | 100 | 100 | 11.5 s |
| `/contact` | Desktop | 78 | 90 | 100 | 100 | 3.3 s |

The audit notes mobile LCP of roughly 11–13 seconds on inner pages, compared with Google's 2.5-second “good” threshold. Across pages it found about 195 KiB of unused JavaScript, 9–10 long main-thread tasks on mobile, render-blocking requests with estimated savings of roughly 260–720 ms, a “Modern HTTP” warning with estimated savings of roughly 1.1–1.9 seconds, a large DOM, list items outside lists, and skipped heading levels. A separate `/bitelevate` run reported A11y 82, Best Practices 77, 12 third-party cookies, an unlabeled select, and Agentic Browsing 2/3; because that result was not reproduced in run 2, it is not treated as confirmed.

The desktop scores were considered acceptable; mobile was the primary performance concern. The audit also noted a potentially stale “Next Cohort 2026” label, a mismatch between the footer and contact-page phone counts, and unsupported marketing claims. Those content observations are outside this prototype's scope.

## 2. Why this improvement

The Track Finder targets the internship funnel directly. A short quiz turns a visitor's interests, tools, goals, and experience into a track recommendation, a backup suggestion, and a match percentage. The apply form carries that result into a structured application. This creates a guided path from interest to application while demonstrating a full-stack workflow: an interactive interface, validated API, database persistence, and a protected admin review area.

The implementation defaults to server-rendered pages. Client JavaScript is used where interaction requires it: quiz state and result display, and form submission with inline validation feedback. This keeps the amount of client-side work limited while preserving the guided flow.

## 3. Stack choices

The stack follows Cynbit's publicly described Next.js, Node.js, and PostgreSQL direction, keeping the prototype technically relevant without depending on access to Cynbit's codebase.

- **Next.js App Router and TypeScript:** server components, route handlers, and server actions in one application.
- **PostgreSQL and Prisma:** relational persistence for applicant details, tracks, quiz answers, and status.
- **Zod:** server-side validation for application and admin-login inputs.
- **Vitest:** unit tests for the pure scoring function.
- **Tailwind CSS and custom CSS:** responsive layout and accessibility-oriented styling without a UI kit or animation dependency.

## 4. Architecture, schema, and API

```mermaid
flowchart TD
  Visitor["Visitor browser"] --> Pages["Next.js pages\nLanding · Quiz · Apply · Success"]
  Pages --> QuizLogic["Quiz client\nscoreQuiz for result display"]
  Pages --> AppAPI["POST /api/applications"]
  AppAPI --> Validate["Zod validation\nemail normalization · honeypot · throttle"]
  Validate --> Recompute["Server recomputes quiz score"]
  Recompute --> Code["randomInt reference code\nunique collision retry"]
  Code --> Prisma["Prisma Client"]
  Prisma --> DB[("PostgreSQL\nApplicant table")]
  Pages --> StatusAPI["POST /api/applications/status\nemail + reference code"]
  StatusAPI --> StatusThrottle["5 lookups per minute/IP"]
  StatusThrottle --> Prisma
  StatusAPI --> StatusResult["Minimal status result"]
  Admin["/admin/login"] --> LoginAPI["POST /api/admin/login"]
  LoginAPI --> Session["HMAC-signed, HTTP-only\n8-hour session cookie"]
  Session --> AdminPage["Protected /admin\nfilters · applicants · status action"]
  AdminPage --> Prisma
  AdminPage --> Logout["POST /api/admin/logout"]
```

### Data model

`Applicant` stores a unique email and an optional unique eight-character `referenceCode`, name, optional phone and GitHub URL, college, graduation year, weekly availability, optional motivation, the recommended and chosen tracks, the recomputed match score, raw quiz answers, status, optional internal notes, and creation time. The new nullable code allows existing rows to remain valid. `Track` has `FULLSTACK`, `UIUX`, and `PYTHON_AI` values. `Status` has `NEW`, `REVIEWED`, `SHORTLISTED`, and `REJECTED`. The database indexes chosen track and status for filtered review.

### API and admin access

- `POST /api/applications` validates request fields with Zod, lowercases the email, silently accepts filled honeypots without saving, rate-limits by the request IP, recomputes the quiz result from submitted answers, and creates the applicant record. The unique email constraint is the final deduplication check.
- `POST /api/applications/status` validates an email and eight-character reference code, normalizes both, and matches them together. A non-match returns the same generic response for either wrong value. The successful response contains only first name, chosen and recommended track, applied date, and a friendly status label; it excludes email, phone, and notes. The lookup allows five requests per IP per minute.
- `POST /api/admin/login` compares the candidate password in constant time against `ADMIN_PASSWORD` and issues an HMAC-signed HTTP-only cookie. The cookie is `SameSite=Lax`, secure in production, and expires after eight hours.
- `POST /api/admin/logout` expires the cookie.
- `/admin` verifies the session in its server component before querying applicants. Track and status filters are query parameters. Each status change invokes a server action that independently verifies the session before updating the record.

The admin routes declare noindex metadata. The data path uses Prisma rather than raw SQL. There is no CSV endpoint in the current implementation. No database migration was run for the reference-code column; deployment requires the project owner to apply a migration and regenerate Prisma Client against the migrated schema.

## 5. Implementation notes

### Scoring

Five answers add point vectors in `[FULLSTACK, UIUX, PYTHON_AI]` order. Scores are summed per track; the highest total is recommended. Ties are resolved with `FULLSTACK`, then `PYTHON_AI`, then `UIUX` priority. The runner-up is the backup track. Match percentage divides the recommended total by the maximum possible score for that track across all five questions and rounds to an integer. Unit tests cover track recommendations, tie handling, invalid and unknown answers, missing and duplicate answers, and percentage bounds.

### Trust boundaries and application handling

The browser may calculate a result for display, but the server validates the submitted answer set and recomputes the recommendation and percentage before storage. The client cannot select the stored recommendation or match score. Email is normalized to lowercase and protected by a database unique constraint to handle duplicates, including concurrent submissions. Validation currently checks email syntax only; it does not prove control of the mailbox.

The application route uses a honeypot and a process-local IP counter set to five requests per ten minutes. The status lookup shares the limiter helper and uses a five-per-minute window. Counters are not shared across serverless instances. Each application gets an eight-character code selected with Node's cryptographic `randomInt`; Prisma's unique constraint detects collisions and the handler retries. Admin session payloads are signed with `ADMIN_SESSION_SECRET`, and the cookie is HTTP-only so browser scripts cannot read it.

## 6. Results and demo walkthrough

The Cynbit measurements above are the **before** baseline. The project target is mobile Lighthouse Performance ≥90, Accessibility ≥95, Best Practices 100, SEO 100, and LCP under 2.5 seconds; these targets are not prototype results. No Lighthouse measurement has been taken for this prototype, so the **after** cells below remain placeholders. Capture mobile scores in an incognito session as the median of three runs. Desktop measurements may be added as supporting context. The route pairings are journey comparisons, not identical pages: the prototype quiz and apply routes do not replace Cynbit's current `/bitelevate` or `/contact` pages.

| Before: Cynbit page | Device | Perf | A11y | Best Practices | SEO | LCP | After: prototype route | Device | Perf | A11y | Best Practices | SEO | LCP |
|---|---|---:|---:|---:|---:|---:|---|---|---:|---:|---:|---:|---:|
| Home | Mobile | 63 | 86 | 100 | 100 | 4.5 s | `/` | Mobile | **[TODO: Lighthouse median]** | **[TODO]** | **[TODO]** | **[TODO]** | **[TODO]** |
| Home | Desktop | 77 | 86 | 100 | 100 | 3.3 s | `/` | Desktop | **[TODO: measure]** | **[TODO]** | **[TODO]** | **[TODO]** | **[TODO]** |
| `/bitelevate` (run 2) | Mobile | 67 | 90 | 100 | 100 | 12.2 s | `/quiz` | Mobile | **[TODO: Lighthouse median]** | **[TODO]** | **[TODO]** | **[TODO]** | **[TODO]** |
| `/bitelevate` (run 2) | Desktop | 68 | 90 | 100 | 100 | 4.1 s | `/quiz` | Desktop | **[TODO: measure]** | **[TODO]** | **[TODO]** | **[TODO]** | **[TODO]** |
| `/contact` | Mobile | 66 | 90 | 100 | 100 | 11.5 s | `/apply` | Mobile | **[TODO: Lighthouse median]** | **[TODO]** | **[TODO]** | **[TODO]** | **[TODO]** |
| `/contact` | Desktop | 78 | 90 | 100 | 100 | 3.3 s | `/apply` | Desktop | **[TODO: measure]** | **[TODO]** | **[TODO]** | **[TODO]** | **[TODO]** |

**Live demo URL:** `[TODO: add deployed URL]`

**Screenshots:**

- Landing page: `[TODO: add screenshot]`
- Quiz result: `[TODO: add screenshot]`
- Apply form: `[TODO: add screenshot]`
- Admin table: `[TODO: add screenshot]`

**Demo path:** open the landing page, start the five-question quiz, review the recommendation and backup track, continue to the preselected apply form, submit an application, and view the success confirmation. For the reviewer flow, sign in at `/admin/login`, filter the table by track or status, update a row's status, then sign out. Running that end-to-end path requires a configured PostgreSQL database and the environment variables listed in the README.

Implementation checks completed during development before this status lookup change: ESLint passed, all 9 then-existing Vitest tests passed, and `npm run build` succeeded. The reference-code change adds two tests; rerun the checks after applying the database migration and regenerating Prisma Client. These are code checks, not Lighthouse results.

## 7. Limitations

- Email validation is format-only; there is no email verification.
- The rate limit is in memory and resets independently for each serverless instance. It allows five submissions per IP per ten-minute window.
- Admin access uses a single shared password; there are no individual accounts, roles, or audit trail.
- The app sends no email notifications.
- CSV export and applicant search are not implemented yet.
- The prototype is not integrated into `cynbit.in` and has no live URL recorded yet.
- Prototype Lighthouse scores and screenshots have not been captured; the report keeps visible placeholders instead of estimated values.
- The `db:seed` npm script refers to a seed file that is not currently present.

## 8. Next steps

1. Deploy the prototype, add the live URL, and capture the landing, quiz-result, apply, and admin screenshots.
2. Run Lighthouse on mobile in incognito using three runs per route; record the median and investigate the largest remaining mobile bottlenecks.
3. Replace the in-memory rate limiter with shared storage and replace shared-password access with individual accounts and roles.
4. Add verified email confirmation and staff notifications, then measure funnel drop-off to learn where visitors need help.
5. Add CSV export with formula-prefix escaping and applicant search if required by reviewers.
6. Consider integration with Cynbit's actual site only after its maintainers provide access and approve the integration.
