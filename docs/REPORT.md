# BitElevate Track Finder + Apply

**Technical report · Cynbit Full Stack Developer Intern assessment**

- **Live demo:** https://bitelevate-track-finder.vercel.app
- **Source code:** https://github.com/shiwanibanjare6/bitelevate-track-finder

> This is a standalone prototype. It is not part of cynbit.in, and I did not have access to Cynbit's code.

## 1. Summary

- I audited cynbit.in and found two problems in the BitElevate internship funnel: it is slow on mobile, and it gives visitors no guided way to choose a track and apply.
- I built a small full-stack app that fixes both: a short quiz that recommends a track, an application form, a status page for applicants, and a password-protected admin page for staff.
- On the live prototype, mobile LCP is **0.9 s** (Cynbit's inner pages: 11.5 to 12.2 s), and Accessibility is **100** on both pages I tested (Cynbit: 86 to 90).

## 2. Audit of the current site

I ran Lighthouse on cynbit.in on December 16, 2026, in Chrome with custom throttling.

| Page | Device | Perf | A11y | Best Practices | SEO | LCP |
|---|---|---:|---:|---:|---:|---:|
| Home | Mobile | 63 | 86 | 100 | 100 | 4.5 s |
| Home | Desktop | 77 | 86 | 100 | 100 | 3.3 s |
| /bitelevate (run 2) | Mobile | 67 | 90 | 100 | 100 | 12.2 s |
| /bitelevate (run 2) | Desktop | 68 | 90 | 100 | 100 | 4.1 s |
| /contact | Mobile | 66 | 90 | 100 | 100 | 11.5 s |
| /contact | Desktop | 78 | 90 | 100 | 100 | 3.3 s |

**What I found**

- Mobile is the main problem. Inner pages take 11 to 13 s to show their main content. Google's "good" mark is 2.5 s.
- The same issues show up on every page:
  - about 195 KiB of unused JavaScript
  - 9 to 10 long main-thread tasks on mobile
  - render-blocking requests (about 260 to 720 ms of possible savings)
  - a "Modern HTTP" warning (about 1.1 to 1.9 s of possible savings)
  - a large DOM
  - list items outside lists
  - headings that skip levels
  - low-contrast text
- Desktop is acceptable.
- My first /bitelevate run showed extra problems (Accessibility 82, Best Practices 77 with 12 third-party cookies, an unlabeled select, Agentic Browsing 2/3). I could not reproduce them in run 2, so I do not count them as confirmed.
- Content issues I noticed but did not try to fix:
  - a "Next Cohort 2026" label that may be out of date
  - three phone numbers in the footer, but two on the contact page
  - marketing claims (subscriber count, retention, ROI) shown without proof

## 3. The problem I chose and why

BitElevate is Cynbit's 60-day internship, with three tracks: Full-Stack Web, UI/UX, and Python & AI.

- A visitor has to decide on their own which track fits them.
- There is no short path from "interested" to "applied".
- The pages that sell the internship are the slow ones on mobile.

I chose this because it affects a real funnel (more good applicants), it can be measured (Lighthouse before and after), and it needs the whole stack: UI, API, database, and an admin view. I scoped it to fit the time I had.

## 4. What I built

**For visitors and applicants**

- **Landing page** with a clear "Find your track" button.
- **Quiz:** 5 questions. The result shows a recommended track, a backup track, a match percentage, and a short reason.
- **Apply form:** the track is pre-selected from the quiz result. Errors show under each field, with a red border and a summary at the top. Focus moves to the first problem.
- **Reference code:** after applying, the applicant gets an 8-character code.
- **Status page (/status):** the applicant enters their email and code and sees their tracks, the date they applied, and a friendly status (Received, Under review, Shortlisted, Not selected). I chose a reference code instead of accounts, so there are no passwords to store and it was faster to ship.

**For staff**

- **Admin login** with a password, and a **Sign out** button.
- **Applicants table:** name, email, college, tracks, match %, status, date.
- **Filters** by track and status, and a dropdown on each row to change the status.

## 5. Tech stack and why

| Part | Choice | Why |
|---|---|---|
| Framework | Next.js (App Router) + TypeScript | Matches the stack Cynbit describes. Pages, API and server actions live in one app. |
| Database | PostgreSQL on Neon + Prisma | Same database family as Cynbit. Prisma gives typed queries and migrations. |
| Validation | Zod | One set of rules for every input, checked on the server. |
| Tests | Vitest | Fast unit tests for the scoring logic. |
| Styling | Tailwind + plain CSS | No UI kit, no animation library, no icon pack. Less JavaScript, faster pages. |
| Hosting | Vercel | Simple deploys from GitHub. |

## 6. How it works

```mermaid
flowchart TD
  Visitor["Visitor"] --> Pages["Landing, Quiz, Apply, Success, Status"]
  Pages --> AppAPI["POST /api/applications"]
  AppAPI --> Checks["Zod validation, honeypot, rate limit"]
  Checks --> Score["Server recomputes quiz score"]
  Score --> Code["Reference code (random, unique)"]
  Code --> DB[("PostgreSQL: Applicant")]
  Pages --> StatusAPI["POST /api/applications/status"]
  StatusAPI --> DB
  Staff["Staff"] --> Login["POST /api/admin/login"]
  Login --> Cookie["Signed httpOnly cookie, 8 hours"]
  Cookie --> Admin["/admin: filters, status update, sign out"]
  Admin --> DB
```

### Scoring

- Each answer adds points to the three tracks. The highest total is the recommendation, and the second highest is the backup.
- If there is a tie, the order is Full-Stack, then Python & AI, then UI/UX.
- Match % = the recommended track's score divided by the most it could have scored, rounded.
- The browser calculates the result for display only. When the form is submitted, the server checks the answers again and recomputes the result before saving, so the client cannot choose its own score.

### Data model

One table, `Applicant`: name, unique email, unique reference code, optional phone and GitHub link, college, graduation year, hours per week, optional motivation, recommended track, chosen track, match score, raw quiz answers, status, internal notes, and created date.

- Tracks: `FULLSTACK`, `UIUX`, `PYTHON_AI`.
- Statuses: `NEW`, `REVIEWED`, `SHORTLISTED`, `REJECTED`.

### API

- `POST /api/applications`
  - Validates the input and lowercases the email.
  - A filled honeypot field is silently ignored and nothing is saved.
  - Limits requests per IP (5 per 10 minutes).
  - Recomputes the score.
  - Saves the application.
  - Returns a clear message for duplicate emails (409), rate limits (429) and field errors (400).
- `POST /api/applications/status`
  - Needs the email and the code together.
  - If either is wrong, the answer is the same generic message.
  - A match returns only first name, tracks, applied date and status. It never returns email, phone or notes.
  - Limit: 5 lookups per minute per IP.
- `POST /api/admin/login` and `POST /api/admin/logout`: password check (constant-time), signed httpOnly cookie, 8-hour expiry.
- `/admin`: checks the session before loading data. The status-change action checks the session again by itself.

## 7. Security and quality choices

- Every input is validated on the server with Zod. Database access goes through Prisma, with no raw SQL.
- The email column is unique, so duplicate and simultaneous submissions are handled by the database.
- Reference codes use `crypto.randomInt` and retry if a code already exists.
- The admin session cookie is signed, httpOnly, SameSite=Lax, and secure in production. Admin pages are marked noindex.
- No secrets are in the repo. Settings come from environment variables (`.env.example` shows the names).
- Accessibility: real labels on every field, `fieldset` and `legend` for quiz questions, one h1 per page, clear focus styles, error text and not only colour, and keyboard-only use works.
- Performance: server-rendered pages, client JavaScript only for the quiz and the forms, and no third-party scripts, analytics or heavy libraries.

## 8. Results

I ran Lighthouse on the live site (one run per page and device).

| Page | Device | Perf | A11y | Best Practices | SEO | LCP | TBT |
|---|---|---:|---:|---:|---:|---:|---:|
| /quiz | Mobile | 82 | 100 | 96 | 100 | 0.9 s | 740 ms |
| /quiz | Desktop | 100 | 100 | 96 | 100 | 0.2 s | 0 ms |
| /apply | Mobile | 100 | 100 | 96 | 100 | 0.9 s | 80 ms |
| /apply | Desktop | 100 | 100 | 96 | 100 | 0.3 s | 0 ms |

Layout shift (CLS) was 0 on all four runs, and Agentic Browsing was 2/2. I did not measure the home page of the prototype.

**Before and after (mobile)**

| Journey | Cynbit page | LCP | A11y | Prototype page | LCP | A11y |
|---|---|---:|---:|---|---:|---:|
| Learn about the internship | /bitelevate | 12.2 s | 90 | /quiz | 0.9 s | 100 |
| Get in touch or apply | /contact | 11.5 s | 90 | /apply | 0.9 s | 100 |

**What this shows**

- Mobile LCP went from 11 to 13 s down to 0.9 s on the equivalent steps.
- Accessibility reached 100.
- The visitor gets a guided path from "interested" to "applied", and staff can see the applications.

**To be fair**

- Cynbit's pages are bigger and richer in content. My prototype is small and focused, so this is not a like-for-like comparison. It shows what is possible with a lean build, not that Cynbit's pages could be this small.
- The prototype pages do not replace /bitelevate or /contact. They cover the same journey steps.

**Weak spots**

- `/quiz` on mobile scores 82. It has 740 ms of blocking time and 5 long tasks, caused by the client-side quiz script.
- Best Practices is 96 on all pages because Lighthouse reports a console error. I have not tracked it down yet.

## 9. How it was built

- Audit first (Lighthouse on three pages, mobile and desktop), then picked the problem, then built in small steps with one commit per step: project setup, database, quiz scoring with tests, quiz and landing UI, application API, apply form, form error handling, admin area, reference code and status lookup, and docs. See the commit history on GitHub.
- Checks before the last feature commit: ESLint passed, 11 unit tests passed (9 for scoring, 2 for reference codes), and the production build succeeded.
- I used AI coding tools (Codex and Claude) to help plan and write code. I reviewed the output, ran the checks, and tested the app by hand: apply, duplicate email, field errors, status lookup, admin login, status change and sign out.
- I ran the database migration myself against the Neon database.

## 10. Limitations

- Email validation checks the format only. It does not confirm the mailbox exists.
- The rate limiter lives in memory, so it resets per serverless instance and is not shared across instances.
- Admin access uses one shared password. There are no personal accounts, roles or audit log.
- If an applicant loses their reference code, there is no way to recover it, because the app does not send emails yet.
- No email notifications to applicants or staff.
- No CSV export and no search in the admin page yet (only track and status filters).
- The quiz answers are passed to the apply page in the URL. They are not sensitive, but they are visible in the address bar.
- `/quiz` on mobile has Performance 82, and the console error keeps Best Practices at 96.
- The prototype is not integrated into cynbit.in.
- The prototype stores personal details (name, email, college). It should only be used with test data unless Cynbit adds a privacy policy and data-retention rules.

## 11. Next steps

1. Split or defer the quiz script to remove the mobile blocking time, and fix the console error.
2. Send a confirmation email with the reference code, and add email verification.
3. Move the rate limit to shared storage (for example Redis).
4. Replace the shared admin password with individual accounts and roles.
5. Add CSV export and applicant search.
6. Track funnel drop-off (quiz started, quiz finished, applied) to see where visitors give up.
7. Integrate into the real site only with Cynbit's team, using their design and content.

## 12. Try it

**Applicant path:** open the live site, take the quiz, apply (note the reference code), then check the status at `/status`.

**Staff path:** open `/admin/login`, sign in, filter the table, change a status, and sign out. The admin password is not published in the repo. Contact me for it.

**Run locally:** the README has the steps. In short:
```
npm install
copy .env.example to .env and fill in the values
npx prisma migrate dev
npm run dev
```
