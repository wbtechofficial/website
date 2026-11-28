Status: ready-for-agent

# West Bengal Tech Platform Specification

## Problem Statement

Members of the West Bengal tech ecosystem lack a unified, trustworthy platform to connect with verified **Companies** and coworkers, discover local tech **Events**, **Announcements**, and curated **Blog Links**, and share candid **Interview Experiences** without exposing their real identity or dealing with spam and fake company claims. Existing community signups are stored only as unauthenticated `profiles` rows with no role-based access control, no **Company** verification pipeline, and no community or interview features.

## Solution

Build a two-sprint platform on Next.js and Supabase that gives every **User** a single authenticated identity via **GitHub** and **Google** OAuth (protected by 2FA, hard CAPTCHA, disposable-email blocking, rate limiting, and hashed device signals), seamlessly migrates legacy `profiles` records on first sign-in, and delivers:
- A role-gated **RBAC Dashboard** for **Admin**, **Verifier**, and **Member** (**User**) workflows.
- A **Community** hub for external **Blog Links** (with cached OpenGraph metadata and outbound redirect), **Announcements**, **Events** (with a 3–4 day announcement toast), and native **Comments**.
- A **Company** registration and verification pipeline supporting **Company Aliases**, automated 21-character MCA CIN + non-disposable work-email OTP (`randomwords+numbers`) checks, and manual **Verifier** approval.
- Rich **User** profiles with **Company** coworkers, "You must know" recommendations, and **Company** follow/unfollow interests.
- Publicly readable **Interview Experiences** published by signed-in **Users** under a persistent Reddit-style **Pseudonymous Handle**.

## User Stories

1. As a prospective **User**, I want to sign in with **GitHub** or **Google** OAuth protected by a hard CAPTCHA, so that I can join without managing a separate password and bots are blocked.
2. As an **Admin** or **Verifier**, I want 2FA/MFA enforced on my account, so that privileged moderation and **Company** approval actions remain secure.
3. As a previously registered WBT community member, I want my legacy `profiles` record matched by my verified OAuth email on first sign-in, so that my name, contact number, profession, and unverified organization name are preserved automatically.
4. As a **Student**, I want to participate in community **Blog Links**, **Announcements**, **Events**, **Comments**, and **Interview Experiences** without needing a **Company** affiliation, so that I am not blocked by work-email verification.
5. As a **User**, I want disposable email domains rejected during onboarding and work-email verification, so that throwaway accounts cannot abuse the platform.
6. As a platform operator, I want hashed device/canvas fingerprint signals and rate limits enforced on auth, OTP, comment, and submission endpoints, so that sybil attacks and spam are mitigated without exposing raw device data.
7. As an **Admin**, I want a role-gated dashboard to view all **Users**, assign **Admin** and **Verifier** roles, and moderate reported content, so that platform operations stay organized.
8. As a **Verifier**, I want a registration portal and request queue in the dashboard, so that I can review and approve or reject `pending_verification` **Companies** and **Employer** claims.
9. As a **User**, I want a member dashboard view showing my **Employment** status, pending verification requests, and followed **Companies**, so that I can track my account state.
10. As a **User**, I want to browse `/community` filtered by **Blog Links**, **Announcements**, and **Events**, so that I can stay up to date with West Bengal tech happenings.
11. As a **User**, I want to submit an external blog URL and have the platform fetch and display its OpenGraph metadata (title, description, cover image, author, source), so that readers get a clean preview and clicking opens the original blogging site.
12. As a **User**, I want to post native **Comments** on any **Blog Link**, **Announcement**, **Event**, or **Interview Experience**, so that discussions stay on the platform.
13. As a **User**, I want to see a dismissible **Event** announcement toast for 3–4 days around an active **Event**, so that I do not miss upcoming community gatherings.
14. As a **User**, I want to search for my **Company** in a dropdown by full name or **Company Alias** (such as an abbreviation), so that I do not accidentally create a duplicate **Company**.
15. As a **User** selecting an existing **Company**, I want to verify my work email using a `randomwords+numbers` OTP, so that I gain verified **Employee** **Employment** for that **Company**.
16. As a **User** acting on behalf of a **Company**, I want to request the **Employer** role for my **Company**, so that once approved I can manage the **Company** page and post **Company** **Announcements**.
17. As a **User** whose **Company** is not listed, I want to submit the **Company** name, its 21-character MCA-registered CIN, and my work email with OTP verification, so that the **Company** enters `pending_verification` for the **Verifier** team.
18. As a **User** with a `pending_verification` **Company**, I want to continue using all general community features while waiting for **Verifier** approval, so that I am not locked out of the platform.
19. As a **User**, I want a profile page showing my details, profession, and verified **Employment** badges, so that peers know my background.
20. As a verified **Employee**, I want to see my verified **Company** coworkers and "You must know" related **Users** on my profile, so that I can connect with colleagues and peers.
21. As a **User**, I want to follow and unfollow **Companies**, so that my feed reflects my interests and I am positioned to receive future job-post updates.
22. As a signed-in **User**, I want to publish an **Interview Experience** for a **Company** under a single persistent **Pseudonymous Handle**, so that I can share honest feedback without revealing my real identity or **Employment**.
23. As any visitor (signed-in or public), I want to read **Interview Experiences** filtered by **Company** and see consistent pseudonymous handles across posts and comments, so that I can prepare for interviews effectively.

## Implementation Decisions

- **Identity & Work-Email Separation (per ADR-0001):** Authentication uses Supabase Auth with GitHub and Google OAuth exclusively ("no custom auth"). Work-email verification uses a separate `randomwords+numbers` OTP flow stored in a dedicated verification table, decoupling login identity from **Employment** claims.
- **Role-Based Access Control (RBAC):** Platform roles (`member`, `verifier`, `admin`) live in a dedicated role table enforced by Supabase Row-Level Security (RLS) and Next.js request proxy checks; **Company** roles (`employee`, `employer`) live on **Employment** records scoped to a specific **Company**.
- **Legacy `profiles` Migration:** On first OAuth sign-in, a server-side hook/action matches the verified OAuth email against the existing `profiles` table and migrates `name`, `contact_number`, `country_code`, `profession`, and unverified `organisation_name` into the new `users` and **Employment** schema.
- **Security & Anti-Abuse Layer:**
  - Hard CAPTCHA verification on auth, onboarding, and submission actions.
  - Disposable email domain blocklist applied to work-email verification and legacy onboarding.
  - Hashed device/canvas fingerprint signals stored in an RLS-restricted `device_signals` table solely for rate-limiting and sybil prevention.
  - Supabase RLS enabled on every table.
- **Community & External Blog Links:** `posts` stores `blog_link`, `announcement`, and `event` items. Submitting a `blog_link` triggers a server-side OpenGraph metadata fetch and caches the metadata JSON; clicking a blog card redirects externally. `comments` uses a polymorphic target reference (`target_type`, `target_id`) with RLS enforcing signed-in writes.
- **Company Lookup & Verification Pipeline:** `companies` (`pending_verification | verified | rejected`) pairs with `company_aliases` for case-insensitive full-name and abbreviation dropdown matching. Unlisted submissions validate 21-character MCA CIN format, non-disposable work-email domain, and OTP before entering the **Verifier** queue.
- **Pseudonymous Handles (per ADR-0002):** `pseudonymous_handles` maps each `user_id` to one persistent generated handle (e.g., adjective + regional noun + digits). RLS prevents any query from joining or exposing `user_id` to other **Users** when reading **Interview Experiences** or pseudonymous **Comments**.
- **Design System & Sprint Phasing:** UI follows a modern, non-AI-slop visual system leveraging the `impeccable` skill on top of Tailwind v4 and `shadcn` (`base-nova`). Sprint 1 delivers Auth/Security, legacy migration, Core Profile, RBAC Dashboard, and Community (`Blog Links`, `Announcements`, `Events` + 3–4 day toast, `Comments`); Sprint 2 delivers the **Company** Verification Pipeline, Profile Graph (Coworkers, "You must know", **Company** Follows), and Pseudonymous **Interview Experiences**.

## Testing Decisions

- **Behavior-First Testing:** Tests must exercise external behavior through high-level seams—never testing private helpers, internal component state, or SQL implementation details.
- **Primary Test Seam (Server Actions & Route Handlers):** Test onboarding/migration, RBAC dashboard mutations, **Company** registration & OTP verification, **Blog Link** / **Announcement** / **Event** / **Comment** actions, **Interview Experience** publishing, and Coworker/Follow queries via Next.js Server Actions and Route Handlers with Zod validation and Supabase RLS active.
- **External I/O Seams (Stubbed at the Edge):**
  - **Supabase Auth & DB:** Run against a local/test Supabase instance so RLS policies (especially `pseudonymous_handles` isolation and RBAC enforcement) are genuinely exercised.
  - **CAPTCHA:** Single `verifyCaptcha` adapter stubbed to simulate valid/invalid tokens.
  - **Email / OTP:** Existing Resend email boundary stubbed to assert OTP and welcome-email dispatch without network calls.
  - **OpenGraph Fetcher:** Single `fetchOgMetadata` boundary stubbed to return deterministic metadata.
- **Prior Art:** Follow existing server-action validation and error-mapping patterns used in the home onboarding module.

## Out of Scope

- Native long-form blog editor or CMS hosting.
- Custom email/password authentication.
- Automated live MCA government API integration (manual **Verifier** review after format/domain/OTP checks is in scope; live API lookup can be added later).
- Full job board / applicant tracking system (only **Company** follow/unfollow groundwork is in scope).

## Further Notes

- Project tickets will be tracked in GitHub Projects (Implementation Tickets and Issue Tickets), with React Kolkata WP leveraged for community discussion.
- Install the `impeccable` design skill (`https://impeccable.style/`) into `.agents/skills/` as a Sprint 1 setup step before building UI pages.
