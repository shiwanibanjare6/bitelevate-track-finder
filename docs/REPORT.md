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
  AppAPI --> Checks["Zod
