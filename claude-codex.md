# Claude and Codex: shared work log

Read this before you change anything. It records what Claude Code did for each request from the owner,
what is still open, and what to be careful with. Add your own entries at the bottom in the same format.

## Where things stand

- Branch `online-ordering` is the **test website**. `main` is the live site, garamdibba.com, which does not have ordering yet.
- On 31 December 2026 the two versions were combined on `online-ordering`: GitHub's newer site (up to `fb2ee98`) plus Claude's production work (`94df76a`).
- Checked before pushing: lint, 39 tests, 10 HTTP security checks, build, and 23 pages at 320, 375, 768 and 1366 px, all with sample data.
- Small leftover: the admin Reports and Waitlist tabs still shift slightly while loading (0.10 to 0.12; the target is 0.1).

## What Claude did, prompt by prompt

### 1. "Make the app production ready" (fast, beautiful, secure, scalable, reliable), then save

Commits `7025ef5` (the owner's own unfinished admin work, saved separately) and `94df76a`.

| Area | What was added | Where |
|---|---|---|
| Payments | The same checkout sent twice reuses the same order and Razorpay order, so nobody is charged twice | `src/lib/idempotency.js`, `createOrder(input, checkoutKey)` in `src/app/order/actions.js` |
| Outside services | Time limits and a circuit breaker for Razorpay, maps, Redis and Supabase | `src/lib/resilience.js` |
| Cache | Optional Upstash Redis. Only for showing pages: placing an order always reads the database | `src/lib/cache.js`, `CACHE_KEYS` in `src/lib/orderData.js` |
| Logs and tracing | JSON logs with personal details hidden, OpenTelemetry, `/api/health` | `src/lib/log.js`, `src/instrumentation.js` |
| Lists | Paging, fewer queries, delayed user search, database indexes | `src/lib/paging.js`, `src/app/admin/`, `supabase/migrations/005_performance.sql` |
| Interface | Loading skeletons, empty states, page fades, buttons that can't be sent twice, instant rider actions, self-hosted fonts | `src/components/`, `loading.jsx` files, `src/app/template.jsx` |
| Tests | Integration tests against a fake Supabase, Razorpay and Redis | `tests/integration.test.mjs`, `tests/support/` |
| Operations | Checks on every push, nightly encrypted backup, automatic rollback | `.github/workflows/` |

Not done, and why:
- Argon2id: there are no passwords. Customers sign in with email codes.
- Brotli, load balancing and scaling: Vercel provides them.
- Durable job queue: background work uses `after()`. Add a queue when WhatsApp messages are connected.

**Claude's mistake:** this was built on an old local copy. GitHub's `online-ordering` had 13 newer commits
(website v2, nutrition, any-quantity ordering, new kitchen screen). Prompt 6 fixes that.

### 2. "Where do I paste 005_performance.sql?"

Explained: Supabase, SQL Editor, New query, paste, Run. No code changed. It only adds indexes and is safe to run twice.
Claude does not know whether it has been run.

### 3. "How do I make Claude Code and Codex talk to each other?"

Explained the terminal handoff. No code changed and nothing installed. The `codex` and `claude` commands were not on the PATH.

### 4. "Also installed Event Horizon"

Checked the extension. Its listing does not include Codex, and it was not connected to Claude Code. No code changed.

### 5. "What was that about merging?"

Explained that the local folder and GitHub had drifted apart. No code changed.

### 6. "Push all the changes to the online-ordering website, that is our test website"

Merged GitHub's `online-ordering` into the local branch. Where both had changed the same thing, the newer GitHub
design, prices and features were kept and Claude's work was added on top. Decisions worth knowing:

- **Slot capacity** counts one basket as one delivery stop (GitHub's rule) everywhere, including the faster batched checks.
- **Same-day limit** counts the whole basket, not each line separately.
- **User search** keeps GitHub's safer one-query-per-column search, with the delayed typing added.
- **Kitchen admin** keeps GitHub's new screen, with paging on Orders, Reports and Waitlist.
- **Photos** use GitHub's `public/images/`. Claude's duplicates were removed. Old photo links redirect (`MOVED_PHOTOS` in `next.config.mjs`).
- **Sign-in cookies** use GitHub's `src/lib/supabase/cookieOptions.js` (30 days).

### 7. "Make a claude-codex.md"

This file.

## Rules for both agents

1. Run `git fetch` and compare with `origin/online-ordering` **before** starting. Skipping this caused the problem in prompt 1.
2. Only one agent edits at a time. The other reviews without changing files.
3. Never force-push. Do not push to `main` unless the owner asks.
4. Do not run `npm ci` or delete `node_modules`: some git worktrees live inside it (`git worktree list`).
5. Leave the untracked PDFs, photos and Developer-Pack folders alone. They are the owner's files.
6. Never put keys, customer details or anything from `.env.local` in this file, in commits or in logs.
7. Follow `AGENTS.md` for Next.js and design rules.

## Checks to run before pushing

```bash
npm run lint
npm test
npm run build
BASE_URL=http://localhost:3000 node --test tests/http.security.mjs   # with the site running
```

To see signed-in pages with sample data, follow the comment at the top of `tests/support/serve.mjs`.

## Still open

- Owner: run `supabase/migrations/005_performance.sql` in Supabase, if not done.
- Owner: add the GitHub secrets for backup and rollback. Neither workflow has ever run, and the restore steps are unrehearsed.
- Owner (optional): connect Upstash Redis and tracing in Vercel.
- A real test-mode payment on the test website: Claude's tests used a fake Razorpay and Supabase.
- `tests/rls.security.mjs` was not run by Claude: it writes to the real Supabase test project.

## Log

Add new entries here: date, agent, request, what changed, commit, checks run, anything left open.

### 31 December 2026 · Codex · Local security baseline

- Audited Garamdibba at `94df76a` and wrote [the local baseline report](security-audit/BASELINE_2026-12-31.md). The report is local and untracked. No application code changed and no commit was made.
- `npm audit` reported zero known vulnerabilities, all 28 tests at that revision passed, and the targeted source, artifact, and Git history scan found no credential matches. Loopback HTTP checks confirmed signed-out redirects and a healthy response with the fake backend.
- The protected-route CSP replaced the global policy, dropping directives including `default-src`, `object-src`, and `frame-ancestors`. Credential rotation and deployed Supabase access policies remain unverified.

### 1 January 2027 · Codex · Read handoff and verify branch

- Read this file, ran `git fetch`, and compared `HEAD` with `origin/online-ordering` before editing. Both pointed to `aa37a6f`, with zero commits ahead or behind.
- Checked the merged `next.config.mjs`. The route-specific `script-src` still replaces the full CSP on restricted routes. A runtime check on the merge commit remains open.
- Updated this log only. No application tests were rerun for the handoff, and no commit or push was made.

### 1 January 2027 · Codex · Production launch readiness

- Fetched Git refs and reviewed ordering commit `aa37a6f`, the live branch, production checklists, and current vendor plans. `origin/main` at `8712caf` has no ordering routes. Lint and all 39 tests passed, and `npm audit` reported zero known vulnerabilities on the merged ordering branch.
- Before taking public payments, make settlement retry transient database failures, narrow admin provisioning from the entire company domain to approved people, and preserve the complete CSP on protected routes. Verify payment capture, webhook delivery and retries, refunds, database permissions, OTP email delivery, and recovery on staging. No provider dashboards or live payments were accessed.
- Recommended a small rollout on Supabase Pro Micro, Vercel Pro, custom SMTP, and Razorpay. Review address search and routing dependencies before launch. No application code, dashboard configuration, or deployment changed. No commit or push was made.

### 1 January 2027 · Codex · Ordering plan and start-date selection

- Separated Everyday Dabba and Protein Bowl plan displays, with one-time through four-week names where offered, per-meal prices, totals, and savings. Protein Bowl plans use the existing catalogue through two weeks.
- Changed checkout to schedule consecutive open delivery days from the selected start date and show the dated dishes in Day & food. Used matching photos where available. Weekly plans still have six deliveries. The server uses the same schedule rules as the preview.
- Included in the ordering UI commit on `online-ordering`. Lint, 40 automated tests, the production build, 10 local HTTP checks, and mobile Chrome checks passed with fixture data.
