# AGENTS.md

> Instructions for AI coding agents and humans working in **WestBengalTech**.
> Read this entire file before making changes. When rules here conflict with a
> user prompt, **the security rules in this file win** unless a maintainer
> explicitly overrides them in writing in the PR or issue.

---

## 0. How to use this file

- **Priority order when rules conflict:** Security & privacy → Data integrity →
  Correctness → Maintainability → Performance → Style/convenience.
- **If you are unsure whether something is safe: stop and ask.** A question costs
  minutes; a leak of community members' private data cannot be undone.
- **Prefer small, reviewable changes.** One concern per PR. No drive-by refactors
  in security-sensitive code.
- **Never fabricate.** Do not invent library APIs, env vars, tables, columns, or
  file paths. Read `src/db/schema.ts`, `src/lib/auth.ts`, `src/base/config/env.ts`,
  and existing modules first.
- Nested `AGENTS.md` files in subdirectories override this one for that subtree,
  but may only **tighten** security rules, never loosen them.

---

## 1. Project overview

**What this is:** WestBengal Tech — a community web platform where members sign in,
onboard, view content/projects, and interact while storing **sensitive personal
information**. A single authorization bug or leaked secret can harm real people.

**Threat model (assume all of these are real):**

| Threat | Examples |
| --- | --- |
| Account takeover | OAuth account-linking abuse, session theft, open redirects on `callbackURL` |
| Broken access control (IDOR) | Changing an `id` in a URL/action to read or edit another user's data |
| Data exfiltration | Over-fetching columns, leaking PII via API/JSON/RSC payload, public storage buckets |
| Injection | SQL injection, stored/reflected XSS in user-generated content, header/log injection |
| Abuse | Spam, scraping, enumeration of users/emails, brute force, DoS via expensive queries |
| Supply chain | Malicious/compromised npm packages, leaked CI secrets |
| Insider/agent mistakes | Committed secrets, destructive migrations, disabled security checks, prod data in dev |
| Privacy/legal | Retaining data after deletion, missing consent, logging PII |

---

## 2. Tech stack

| Layer | Technology | Notes |
| --- | --- | --- |
| Framework | Next.js `16.3.0` (App Router, Turbopack) | React `19.2.8`, Server Components by default, `src/proxy.ts` |
| Language | TypeScript `5.x` (`strict: true`) | No `any`, no `@ts-ignore` without justification |
| Auth | `better-auth` `1.7.28` | **OAuth-only** (Google & GitHub); `emailAndPassword` explicitly disabled; portal popup UI |
| Database | Supabase-hosted PostgreSQL | Accessed server-side via Drizzle ORM + `postgres` driver (`prepare: false` for Supavisor) |
| ORM / Migrations | `drizzle-orm` `1.0.0-rc.6` + `drizzle-kit` `1.0.0-rc.6` | Schema in `src/db/schema.ts`; SQL migrations in `drizzle/` |
| Storage | Supabase Storage (if used) | **Private buckets only** unless explicitly approved |
| Styling & UI | Tailwind CSS v4 + shadcn / `@base-ui/react` | Brand tokens in `src/app/globals.css` |
| Validation | Zod v4 (`zod`) | At every trust boundary |
| Package manager | `pnpm` | Use `pnpm` exclusively; commit `pnpm-lock.yaml` |
| Email | Resend (`resend`) | Configured in `src/integrations/resend/email.ts` |

> **Architecture decision (do not change without approval):** `better-auth` owns
> identity (OAuth-only: Google and GitHub). **Supabase Auth is NOT used.** Supabase
> is our managed Postgres (+ optional Storage) provider. Therefore `auth.uid()` in
> RLS policies is meaningless here; authorization is enforced **in application code**
> with RLS enabled as a defense-in-depth "deny-all" layer for the Supabase Data API.

---

## 3. Commands

Use only the scripts from `package.json` and standard `pnpm` invocations:

| Command | Purpose |
| --- | --- |
| `pnpm install` | Install dependencies from `pnpm-lock.yaml` (never delete the lockfile) |
| `pnpm dev` | Start local Next.js dev server |
| `pnpm build` | Production build (must pass before merge) |
| `pnpm lint` | Run ESLint |
| `pnpm exec tsc --noEmit` | Run TypeScript typecheck |
| `pnpm exec next typegen` | Regenerate `.next/types` after route changes |
| `pnpm exec drizzle-kit generate` | Generate SQL migration from `src/db/schema.ts` |
| `pnpm exec drizzle-kit migrate` | Apply migrations using `DIRECT_URL` |
| `pnpm exec drizzle-kit studio` | Inspect DB locally (**local dev only**) |

**Before declaring any task done:** run `pnpm exec tsc --noEmit`, `pnpm lint`, and
`pnpm build` (plus any test suite if present). Fix all failures; never disable
rules, skip tests, or loosen types to get green.

---

## 4. Boundary rules

- **Server-only isolation:** Server modules (`src/db/`, `src/lib/auth.ts`, `src/lib/auth-session.ts`, `src/base/config/env.ts`, `src/integrations/supabase/server.ts`, `src/@module/*/server/`) must never be imported from Client Components.
- **UI isolation:** Client components never access the database, `DATABASE_URL`, or service keys directly; they call Server Actions, Route Handlers, or `authClient` (`src/lib/auth-client.ts`).
- **Centralized env:** All environment reads go through `src/base/config/env.ts` (Zod-validated, fail-fast at boot). Never read `process.env` arbitrarily in server modules.
- **No circular dependencies:** Keep data flow unidirectional (`app/components → actions → services → db`).

---

## 5. Agent operating rules

### Always

- Read the relevant schema (`src/db/schema.ts`), auth config (`src/lib/auth.ts`, `src/lib/auth-session.ts`), and env config (`src/base/config/env.ts`) before writing code.
- Validate **all** external input with strict Zod schemas (request bodies, search params, route params, form data, headers, webhook payloads, env vars, third-party API responses).
- Authenticate **and** authorize at the point of data access (Server Component, Server Action, Route Handler, or DAL), not just in `src/proxy.ts` or layouts.
- Select only the columns you need. Return DTOs, never raw DB rows.
- Use parameterized queries via Drizzle's query builder or `sql` template tag.
- Write or update tests for any auth, permission, validation, or data-handling change.
- Generate a Drizzle migration (`pnpm exec drizzle-kit generate`) and review the SQL for every schema change.
- Reuse existing helpers (`getSession`, `requireUser`, `requireActionSession`, `sanitizeCallbackUrl`) instead of re-implementing.
- Note security-relevant decisions in the PR description.

### Ask first (stop and request human approval)

- Any change to: authentication config (`src/lib/auth.ts`), OAuth providers, account linking, session/cookie settings, roles/permissions model, or CSP/security headers.
- Any schema change that **drops/renames columns or tables**, changes column types, adds `NOT NULL` to populated tables, or touches PII/sensitive columns.
- Adding a new dependency (justify need, maintenance status, size, license, and alternatives).
- Creating or changing Supabase Storage buckets or RLS policies.
- Anything that reads, exports, or bulk-modifies user data.
- Adding a new `NEXT_PUBLIC_*` variable.
- Adding third-party scripts, analytics, or tracking.
- Changing rate limits, retention periods, or data-deletion behavior.
- Disabling or weakening any lint rule, TypeScript check, test, or CI step.

### Never

- **Never** commit, print, log, or paste secrets, tokens, keys, cookies, session IDs, or real user data. Never read/print secret values or commit `.env*` files other than `.env.example`.
- **Never** add email/password, magic link, OTP, or custom credential auth flows without explicit maintainer approval (this project is OAuth-only: Google & GitHub).
- **Never** use `@supabase/ssr` or Supabase Auth for user authentication.
- **Never** run `drizzle-kit push` against any shared, staging, or production database. Never run destructive SQL (`DROP`, `TRUNCATE`, unbounded `DELETE`/`UPDATE`) outside a reviewed migration.
- **Never** connect to or query the production database from a dev machine or agent session. Use local/ephemeral DBs with synthetic seed data.
- **Never** use a Supabase `service_role` key or `DATABASE_URL` in client-reachable code or expose them via `NEXT_PUBLIC_*`.
- **Never** make a Storage bucket public for user-uploaded or sensitive content.
- **Never** build SQL via string concatenation or `sql.raw()` with untrusted input.
- **Never** use `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, or `document.write` with unsanitized content.
- **Never** trust client-supplied `userId`, `role`, `ownerId`, `isAdmin`, or any identity/authorization field. Derive identity from `getSession()` / `requireActionSession()`.
- **Never** rely on hiding UI (buttons, modals, routes) as access control.
- **Never** use `--no-verify`, `--force` pushes to protected branches, or edit CI to skip checks.
- **Never** add `// eslint-disable`, `@ts-ignore`, `@ts-expect-error`, or `as any` to silence security-relevant warnings.
- **Never** write home-grown crypto, password hashing, session tokens, or JWT handling.
- **Never** log PII, credentials, tokens, full request bodies, or full headers.
- **Never** send real user data to third-party services (LLMs, analytics, error trackers) without explicit approval and scrubbing.
- **Never** weaken a security control "temporarily."

---

## 6. Security guardrails (non-negotiable)

### 6.1 Data classification

Classify every field added to the schema (document in a comment) and follow its handling rules:

| Class | Examples | Handling |
| --- | --- | --- |
| **Restricted** | Government IDs, health data, financial info, precise location, DOB, phone, private messages, OAuth tokens | Field-level encryption at rest when stored by us, strict need-to-know access, audit every read/write, never in logs or analytics, never in client payloads unless owner is viewing |
| **Confidential** | Email, real name, IP address, session metadata, moderation reports | Server-side only; minimal exposure; redact in logs |
| **Internal** | Role flags, internal IDs, moderation notes | Never exposed to non-staff |
| **Public** | Display name, public posts, avatar (if user chose public) | Sanitize on output; honor user privacy settings |

Rules:
- Default to **private**. Public visibility must be an explicit user choice stored in the DB.
- Collect the **minimum** data necessary.
- Every Restricted/Confidential field has a documented purpose and retention period.

### 6.2 Secrets & environment

- All env access goes through `src/base/config/env.ts` (Zod-validated, fail-fast at boot; throws if imported on the client).
- `NEXT_PUBLIC_*` values are baked into the client bundle — only put non-secret values there (e.g. `NEXT_PUBLIC_APP_URL`).
- Required auth/DB vars: `DATABASE_URL` (Supavisor pooled, port `6543`), `DIRECT_URL` (direct Postgres, port `5432`, for migrations), `BETTER_AUTH_SECRET` (≥32 random chars), `BETTER_AUTH_URL`, `NEXT_PUBLIC_APP_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`.
- Use separate secrets and OAuth apps per environment (dev / preview / prod). Never reuse prod secrets in dev or preview.
- Keep `.env.example` updated with all keys and **no real values**.
- If a secret is ever exposed (commit, log, screenshot, chat): treat as compromised, **rotate immediately**, and notify a maintainer.

### 6.3 Authentication (`better-auth`)

- Configured **once** in `src/lib/auth.ts` with `nextCookies()` placed **last** in `plugins`.
- **OAuth-only:** Google and GitHub (`emailAndPassword: { enabled: false }`). Sign-in UI is a portal popup (`SignInDialog` in `src/components/auth/sign-in-dialog.tsx`) with no dedicated auth page routes.
- **Session retrieval:** Always read the session server-side via `getSession()`, `requireUser()`, or `requireActionSession()` in `src/lib/auth-session.ts` (wrapped in React `cache()`). Never trust client-supplied user/session objects.
- **Cookies:** `HttpOnly`, `SameSite=Lax`, `wbt` prefix, `Secure` enforced in production. Never expose session tokens to JS.
- **OAuth account linking:** Restricted to `trustedProviders: ["google", "github"]` with `allowDifferentEmails: false` and `allowUnlinkingAll: false`. Only auto-link when the provider asserts a verified email.
- **Open redirects:** Always validate `callbackURL` / `next` / `returnTo` through `sanitizeCallbackUrl()` (same-origin relative paths only; reject `//`, `\`, `https:`, `javascript:`, and encoded variants).
- **Rate limiting:** Enabled with `storage: "database"` (`rate_limit` table) so limits hold across serverless instances. Client IP is read only from trusted edge proxy headers.
- **Schema changes:** Generate Better Auth schema changes via `@better-auth/cli` and adapt to Drizzle `1.0.0-rc.6` (`defineRelations`, `.enableRLS()`); mark any custom privileged fields (e.g. `role`) `input: false` so clients cannot set them.

### 6.4 Authorization (access control)

Authentication answers "who are you?" Authorization answers "may you do **this** to **that**?" Both are required on **every** request that touches data.

- **Deny by default.** New routes, actions, and queries are inaccessible until explicitly authorized.
- **Centralize permission checks** as pure, testable functions rather than scattering ad-hoc role checks.
- **Object-level checks (anti-IDOR):** Scope queries by `actor.id` / ownership / membership directly in the `WHERE` clause (no separate fetch-then-check race).
- **Return 404 (not 403)** for resources the actor cannot see, to avoid existence leaks.
- **Layouts are not security boundaries.** Check auth in each page, route handler, Server Action, and DAL function.
- **`src/proxy.ts` is only an optimistic redirect layer** (`getSessionCookie`). Real enforcement lives server-side next to the data.
- **Server Actions are public HTTP endpoints.** Validate input (Zod `.strict()`), authenticate (`requireActionSession()`), rate-limit, authorize, and return a minimal DTO.
- **Prevent mass assignment:** Never spread request bodies into `insert`/`update`. Explicitly pick validated fields.
- **Privileged actions** (role changes, moderation, Restricted data reads/exports) must go through audited server paths, never generic profile update endpoints.

### 6.5 Supabase specifics

- **Supabase Data API (PostgREST):** Disable exposure for `public` auth/sensitive tables and/or ensure **every** table has RLS enabled (`.enableRLS()`) with **no permissive policies** for `anon` or `authenticated`.
- **RLS is defense in depth, not the primary control.** Drizzle connects as a privileged Postgres role that bypasses RLS, so app-layer authorization (Section 6.4) is mandatory.
- **Connection strings:** Runtime uses `DATABASE_URL` (Supavisor transaction pooler, port `6543`, `prepare: false`); migrations use `DIRECT_URL` (port `5432`); always require SSL.
- **Storage:** Private buckets only; short-lived signed URLs generated server-side after authorization; namespace paths by `<userId>/<uuid>.<ext>`; verify MIME types by magic bytes; strip EXIF metadata; delete objects on account deletion.
- **Environments:** Never use production data in dev or preview; use synthetic seed data.

### 6.6 Database & Drizzle

- **Schema is code:** Changes go through `pnpm exec drizzle-kit generate` → review generated SQL → commit → `pnpm exec drizzle-kit migrate`. Never edit an applied migration by hand.
- **Never run `drizzle-kit push`** against shared, staging, or production databases.
- **Zero-downtime migrations:** Use expand → migrate → contract; avoid long table locks; never drop/rename columns still read by deployed code.
- **DB-level constraints:** Enforce `NOT NULL`, `UNIQUE`, `CHECK`, and foreign keys with explicit `onDelete` behavior in Postgres.
- **IDs & timestamps:** Use non-sequential IDs (UUIDv4/v7 or Better Auth text IDs) for public identifiers; store timestamps as UTC (`timestamptz` / `timestamp`); never use floats for money.
- **Transactions & concurrency:** Keep `db.transaction()` short with no network calls inside; use unique constraints + `ON CONFLICT` or optimistic locking to avoid check-then-act races.
- **Queries:** Always paginate with a server-enforced max page size; escape `%`, `_`, `\` in `LIKE`/`ILIKE`; allowlist dynamic `ORDER BY` columns; add indexes on FKs and frequent filters; never log PII query params.
- **Encryption:** Restricted fields requiring app-level encryption must use a centralized AES-256-GCM helper with per-value random 96-bit IVs and key IDs for rotation.

### 6.7 Next.js

- **Server Components by default.** Keep `"use client"` components small and leaf-level.
- **RSC data safety:** Props passed from Server Components to Client Components are serialized into the HTML/RSC payload. Pass minimal DTOs, never full DB rows or secrets.
- **Server Actions & Route Handlers:** Keep `"use server"` files strictly to exported actions. For state-changing Route Handlers (`POST`/`PUT`/`PATCH`/`DELETE`), verify `Origin`/`Sec-Fetch-Site` and never mutate state on `GET`.
- **Caching hazards:** Never cache per-user or auth-dependent data in shared/static/ISR caches. Mark authenticated pages dynamic (`export const dynamic = "force-dynamic"`) and set `Cache-Control: private, no-store` on personal data API responses.
- **Images & outbound fetches:** Restrict `next.config.ts` `images.remotePatterns` to exact hosts (no wildcards). Any server-side fetch to a user-supplied URL must guard against SSRF (HTTPS only, block private/loopback/metadata IPs, disable/re-validate redirects, cap timeouts and size).
- **Metadata:** Authenticated/private pages must send `noindex` and never leak user data in titles or OpenGraph tags.

### 6.8 Input validation & output encoding

- Validate at every boundary with strict Zod schemas (`.strict()`, explicit `max` lengths, array caps, numeric ranges). Reject invalid payloads; do not silently coerce/fix unsafe input.
- Normalize strings where appropriate (trim, lowercase emails, Unicode NFC); restrict username charsets and reserve system names.
- **XSS:** Never bypass React escaping. If rendering rich text/Markdown, sanitize on the server at output time with a strict allowlist; strip `javascript:`/`data:` URLs, event handlers, `style`, `iframe`, `svg`, and `form`.
- User-supplied links must allow only `http(s):` / `mailto:` and include `rel="noopener noreferrer nofollow ugc"` when `target="_blank"`.
- Neutralize CSV/Excel formula injection (`=`, `+`, `-`, `@`, `\t`, `\r`), strip CR/LF in email headers, and bound input lengths before regexes to prevent ReDoS.

### 6.9 File uploads

- Authenticated, rate-limited, server-enforced size caps, allowlisted extensions + magic-byte MIME verification.
- Reject user-uploaded SVG/HTML unless sanitized and served from a separate cookieless origin with `Content-Disposition: attachment`.
- Store under randomized object keys; use short-lived, single-purpose signed upload URLs and verify completion server-side.

### 6.10 Rate limiting, abuse & availability

- Rate-limit all auth, mutating, search, messaging, invite, report, and upload endpoints using a shared store (DB or Redis — never in-memory on serverless).
- Resolve client IP only from trusted edge proxy headers.
- Bound query depth, page sizes, search lengths, and export sizes; return `429` with `Retry-After` without leaking internal thresholds.
- Require authentication and pagination caps on member/profile directories to prevent scraping.

### 6.11 Logging, auditing & error handling

- Use structured logging with automatic redaction for secrets, tokens, cookies, authorization headers, emails, phones, IPs, and Restricted fields.
- Never `console.log` request bodies, user objects, or env vars.
- Include correlation/request IDs in server logs and generic client error responses; never leak stack traces, SQL, or account-existence distinctions.
- Maintain an append-only audit log for auth events, role/permission changes, moderation actions, data exports/deletions, and staff reads of Restricted data (store actor/target IDs, never PII payloads).

### 6.12 Privacy, retention & user rights

- **Account deletion:** Revoke sessions, delete/anonymize PII across tables, delete Storage objects, and purge caches/search indexes. Verify `onDelete` cascades.
- **Data export:** Authenticated, rate-limited, expiring signed link, audited.
- **Retention & consent:** Track versioned consent; define TTLs for expired sessions, verification tokens, and IP logs; honor unsubscribe immediately.
- **Analytics:** Privacy-preserving, no PII, no session replay on sensitive forms.

### 6.13 Security headers, CSP & transport

Configure in `next.config.ts` or `src/proxy.ts`:
- `Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`
- `Content-Security-Policy` (no `unsafe-eval`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, explicit `img-src`/`connect-src`)
- `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Resource-Policy: same-site`
- Default **no CORS**; never use `*` with credentials or blindly reflect `Origin`.

### 6.14 Dependencies & supply chain

- Add dependencies sparingly; check maintenance, license, advisories, and exact package spelling.
- Install strictly from `pnpm-lock.yaml` (`--frozen-lockfile` in CI); run dependency audits and secret scanning.
- Pin GitHub Actions to commit SHAs with least-privilege `GITHUB_TOKEN` permissions; never expose secrets to fork PRs.

---

## 7. Coding standards

- **TypeScript:** `strict: true`, no `any`, no non-null assertions (`!`) on external data. Infer types from Drizzle (`$inferSelect` / `$inferInsert`), Better Auth (`Session`, `User`), and Zod (`z.infer`). Handle all promise rejections.
- **React / Next.js:** Functional components, hooks at top level, no `useEffect` for server data fetching, stable list keys, no secrets or sensitive data in `localStorage`/`sessionStorage`/URLs.
- **Tailwind & UI:** Use CSS design tokens from `src/app/globals.css`, compose with `cn()`, use lookup maps instead of dynamic class interpolation (`bg-${color}-500`), respect dark mode and `prefers-reduced-motion`.
- **Accessibility:** Semantic HTML, keyboard navigation with visible focus, associated labels/error messages (`aria-describedby`), WCAG AA contrast, focus-trapped modals (`Esc` closes).
- **Naming & style:** `kebab-case` files, `PascalCase` components, `camelCase` functions/vars, `SCREAMING_SNAKE_CASE` constants, `snake_case` DB tables/columns. Keep functions small and single-purpose with early returns. Document non-obvious security decisions with `// SECURITY:` comments.
- **Error handling:** Fail closed on ambiguous auth/permission checks; never swallow errors silently; return generic messages to clients and detailed context to server logs.

---

## 8. Testing & performance

- **Security tests required for:** permission matrix, IDOR (expect 404/403 with zero leaked data), unauthenticated access to protected routes/actions, Zod validation edge cases, rate limits, session invalidation, `sanitizeCallbackUrl` open-redirect vectors, and XSS payloads.
- **Synthetic data only:** Never snapshot or test against real user data; isolate DB tests per run.
- **Performance:** Measure before optimizing; parallelize independent awaits with `Promise.all`; dedupe per-request work with `React.cache`; keep DB connection pools small (`max: 5–10`) for serverless; use `next/image` and `next/font`.

---

## 9. Edge cases to verify before shipping

- **Identity & sessions:** OAuth returning unverified/missing email, implicit account linking across Google & GitHub, revoked/expired sessions mid-request, multi-tab sign-out, banned/downgraded users.
- **Authorization:** Nonexistent vs. unauthorized resource returning uniform 404, privacy changes invalidating caches/signed URLs, bulk/batched actions authorizing every item.
- **Data & concurrency:** Double-submit idempotency, unique-constraint races, cascade deletes vs. anonymization, UTC timestamps, max-length/Unicode/RTL strings.
- **Web & operations:** Static/ISR pages never serving user-specific data, `no-store` on private responses, webhook signature/replay verification, env validation failing fast at boot.

---

## 10. Git, PR & CI workflow

- **Branches:** `feat/…`, `fix/…`, `chore/…`, `security/…`. Never commit directly to `main`.
- **Commits:** Conventional Commits (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`, `security:`).
- **PRs:** Include what/why, UI screenshots, migration/rollback notes, and human review (two reviewers for auth, permissions, migrations on sensitive tables, headers/CSP, or storage policies).
- **Definition of Done:** `tsc --noEmit`, `lint`, `build`, and tests pass; no `any`/`@ts-ignore`/disabled lint rules; all inputs Zod-validated; auth enforced server-side; DTOs only; no secrets committed; `.env.example` and `AUTH.md` updated when relevant; RLS enabled on any new table.

---

## 11. When something goes wrong

- **Suspected secret leak or data exposure:** Stop work immediately, do not "quietly fix," notify a maintainer, rotate affected secrets, and preserve logs.
- **Production data accidentally touched:** Stop immediately and report without running cleanup writes.
- **Conflicting or ambiguous security requirements:** Ask a maintainer before implementing.

---

## 12. Quick reference (TL;DR for agents)

1. **Session from the server, never from the client.** Use `getSession()`, `requireUser()`, or `requireActionSession()`.
2. **Validate (Zod `.strict()`) → authenticate → authorize (object-level) → execute → return a minimal DTO.**
3. **OAuth-only (Google & GitHub) via portal popup on `/`.** Never add credential auth or `/sign-in` page routes.
4. **RLS on (`enableRLS()`), no public policies, buckets private, signed URLs short-lived.**
5. **Server Actions = public endpoints.** Layouts and `src/proxy.ts` are not security boundaries.
6. **Never trust:** client IDs/roles, filenames, MIME headers, `callbackURL`s, Markdown/HTML, or raw `X-Forwarded-For`.
7. **Never log or expose:** secrets, tokens, PII, or stack traces.
8. **Migrations are generated, reviewed, additive, and reversible.** No `drizzle-kit push` on shared DBs.
9. **No secrets in git, no prod data in dev, no checks disabled.**
10. **If unsure, ask.**
