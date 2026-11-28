# Technical Execution Plan (`PLAN.md`) — West Bengal Tech

> Grounded in [PRD.md](./PRD.md) and [GLOSSARY.md](./GLOSSARY.md).

## 0. Current Codebase Baseline
- **Framework:** Next.js `16.3.0` (`src/app/`), React `19.2.8`, Tailwind v4, `shadcn` (`base-nova`), Zod `4.4.3`, Zustand `5.0.14`, Resend `6.22.0`.
- **Supabase:** `@supabase/ssr` + `@supabase/supabase-js` with `src/integrations/supabase/server.ts` and `src/integrations/supabase/proxy.ts` (invoked by `src/proxy.ts`). No browser client (`browser.ts`) or generated DB types yet.
- **Existing Schema:** `profiles` table (`name`, `email`, `contact_number`, `country_code`, `profession`, `organisation_name`) + `get_registered_user_count` RPC used by `src/@module/home/server/actions.ts`.
- **Missing Setup:** `impeccable` skill is not yet installed in `.agents/skills/`.

---

## Sprint 1 — Auth, Security, RBAC Dashboard, Profile & Community

### 1.0 Tooling & Design Setup
- [ ] Install the `impeccable` design skill (`https://impeccable.style/`) into `.agents/skills/`.
- [ ] Set up GitHub Projects board with Implementation Ticket and Issue Ticket templates.
- [ ] Expose `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (updating `src/base/config/env.ts` & `example.env`) and add `src/integrations/supabase/browser.ts` + generated `database.types.ts`.

### 1.1 AuthN, Security & Legacy Migration
- [ ] **OAuth Routes:** Implement `/auth/login`, `/auth/callback` (`src/app/api/auth/callback/route.ts`), and `/auth/logout` with Supabase Auth (**GitHub** & **Google** providers only).
- [ ] **2FA / MFA:** Add Supabase TOTP enrollment & challenge flow under `/settings/security`; enforce MFA for `Admin` and `Verifier` routes in `src/proxy.ts`.
- [ ] **Anti-Abuse Layer:**
  - Integrate Cloudflare Turnstile (or hCaptcha) verification helper in `src/lib/security/captcha.ts`.
  - Add disposable-email domain blocklist check (`src/lib/security/disposable-email.ts`).
  - Add hashed device/canvas fingerprint collector (`src/lib/security/fingerprint.ts`) + rate-limiter (`device_signals` & `rate_limits` tables).
- [ ] **DB Schema & Migration (`supabase/migrations/`):**
  - Create `users` (linked to `auth.users`), `user_roles` (`member`, `verifier`, `admin`), and `device_signals` with strict **RLS** policies.
  - Implement first-login trigger/action matching verified OAuth `email` against legacy `profiles` rows and migrating `name`, `contact_number`, `country_code`, `profession`, and unverified `organisation_name`.

### 1.2 User Profile (Core)
- [ ] Create `/profile` and `/profile/[id]` routes (`src/@module/profile/`).
- [ ] Display `User` details, `profession` (`Working Professional` / `Student`), bio, and `Employment` status badge.

### 1.3 RBAC Dashboard
- [ ] Create `/dashboard` with role-gated layouts (`src/@module/dashboard/`):
  - **Member view:** My profile summary, verification requests, activity.
  - **Verifier view:** Registration Portal & Request queue (scaffolding for Sprint 2 **Company** / **Employer** approvals).
  - **Admin view:** Member directory (`Members (All)`), role assignment (`Admin`, `Verifier`), content moderation queue.

### 1.4 Community, Blog Links, Events & Comments
- [ ] **DB Tables:** `posts` (`type: 'blog_link' | 'announcement' | 'event'`, `external_url`, `og_metadata` JSONB, `event_starts_at`, `event_ends_at`), `comments` (polymorphic `target_type`, `target_id`, `user_id`, `body`), all protected by **RLS**.
- [ ] **OpenGraph Fetcher:** Server action / route to fetch and sanitize external blog metadata (`title`, `description`, `image`, `site_name`) on submission; card click redirects to `external_url`.
- [ ] **Route `/community` (`src/@module/community/`):** Filterable feed for **Blog Links**, **Announcements**, and **Events**, plus native **Comments** drawer/section.
- [ ] **Event Micro-Toast:** Upgrade `src/components/shared/announcement-banner.tsx` (or add `EventAnnouncementToast`) to surface active **Events** for 3–4 days with dismiss persistence.

---

## Sprint 2 — Company Verification Pipeline, Profile Graph & Interview Experiences

### 2.1 Company Registration & Verification Pipeline
- [ ] **DB Tables:**
  - `companies` (`id`, `name`, `slug`, `cin`, `status: 'pending_verification' | 'verified' | 'rejected'`, `domain`, `created_by`).
  - `company_aliases` (`company_id`, `alias`) with trigram/GIN index for full-name & abbreviation dropdown search.
  - `employments` (`user_id`, `company_id`, `role: 'employee' | 'employer'`, `work_email`, `status: 'pending_otp' | 'pending_approval' | 'verified' | 'rejected'`).
  - `work_email_otps` (hashed `randomwords+numbers` OTP, expiry, attempt limit; sent via existing Resend integration in `src/lib/email.ts`).
- [ ] **Pipeline UI & Actions (`src/@module/companies/`):**
  - Company search dropdown matching `companies.name` and `company_aliases.alias`.
  - Existing **Company** path: work-email input → `randomwords+numbers` OTP → `Employee` verified (`Employer` claim queued for approval).
  - Unlisted **Company** path: 21-char MCA CIN format validation + non-disposable work-email + OTP → creates `Company` in `pending_verification` and queues it in `/dashboard` for **Verifier** approval.

### 2.2 Profile Graph & Company Following
- [ ] **DB Table:** `company_follows` (`user_id`, `company_id`) with RLS.
- [ ] **Profile Enhancements:**
  - **Company Coworkers:** Query verified `Employees` sharing the same `company_id`.
  - **You Must Know:** Recommend related `Users` by shared `Company`, `profession`, or followed `Companies`.
  - **Interests (Pages Followed):** Follow/unfollow `Companies` from `/companies/[slug]` and `/profile`.

### 2.3 Pseudonymous Interview Experiences
- [ ] **DB Tables:**
  - `pseudonymous_handles` (`user_id` unique, `handle` e.g. `BraveHilsa42`, RLS-restricted so `user_id` is never selectable by other users).
  - `interview_experiences` (`id`, `company_id`, `handle_id`, `role_title`, `round_details`, `difficulty`, `outcome`, `body`, `created_at`).
- [ ] **UI (`src/@module/interviews/` & `/interviews`):**
  - Publicly readable list & detail pages filtered by **Company**.
  - Signed-in **Users** auto-assigned one persistent `Pseudonymous Handle` on first post/comment; native **Comments** attached via `comments` table.
