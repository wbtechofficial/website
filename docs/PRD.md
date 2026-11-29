# Product Requirements Document (PRD) — West Bengal Tech

> Canonical domain vocabulary is defined in [GLOSSARY.md](./GLOSSARY.md).

## 1. Vision & Goals

West Bengal Tech is a community, career, and company-transparency platform for the West Bengal tech ecosystem. It connects **Users** (**Employees**, **Employers**, and **Students**), verifies **Company** affiliations without creating a custom password auth system, surfaces curated **Blog Links**, **Announcements**, and **Events**, and enables Reddit-style pseudonymous **Interview Experiences**.

## 2. Actors & Roles

| Role | Scope | How Obtained | Key Capabilities |
| --- | --- | --- | --- |
| **User** (Member) | Platform | GitHub or Google OAuth | Browse, comment, follow **Companies**, publish **Blog Links** & **Interview Experiences** |
| **Student** | Platform | `profession = "Student"` | Full community access without **Company** verification |
| **Employee** | **Company** | Work-email OTP verification | Verified badge, visible in **Company** Coworkers |
| **Employer** | **Company** | Approval by **Admin** / **Verifier** / existing **Employer** | Manage **Company** profile, post **Company** **Announcements** / job updates |
| **Verifier** | Platform | Assigned by **Admin** | Review & approve/reject `pending_verification` **Companies** and **Employer** requests |
| **Admin** | Platform | Platform seed / admin grant | Full RBAC dashboard, user/role management, moderation |

## 3. Core Functional Requirements

### 3.1 Authentication, Security & WBT Migration (Sprint 1)
- **No custom auth:** Sign-in strictly via Supabase Auth using **GitHub** and **Google** OAuth.
- **2FA / MFA:** Support Supabase TOTP MFA enrollment and enforcement for privileged roles (**Admin**, **Verifier**, **Employer**).
- **Anti-abuse & Bot Protection:**
  - Hard CAPTCHA (Cloudflare Turnstile or hCaptcha) on sign-in/onboarding/submission flows.
  - Block disposable email domains on work-email verification and legacy onboarding.
  - Rate limiting on auth callbacks, OTP generation, comments, and submissions.
  - Collect hashed device/canvas fingerprint signals strictly for anti-abuse and sybil detection (never exposed in UI; covered by cookie/privacy consent).
  - Row-Level Security (RLS) enforced on all Supabase tables.
- **Legacy WBT Migration:** On a **User**'s first OAuth sign-in, match existing `profiles` rows by verified `email` and migrate `name`, `contact_number`, `country_code`, `profession`, and `organisation_name` (marked unverified until work-email OTP).

### 3.2 RBAC Dashboard (Sprint 1)
- Role-gated `/dashboard` routes for **Admin**, **Verifier**, and **Member**:
  - **Admin:** Manage members, assign **Verifier** / **Admin** roles, moderate content.
  - **Verifier:** Registration portal & request queue for `pending_verification` **Companies** and **Employer** claims.
  - **Member:** View own **Employment** status, verification requests, and saved/followed **Companies**.

### 3.3 Community, Blog Links, Events & Comments (Sprint 1)
- **Route `/community`:** Unified feed of **Blog Links**, **Announcements**, and **Events**.
- **Blog Links:** **Users** submit an external blog URL (or sync from external sources such as React Kolkata WP); platform fetches and caches OpenGraph metadata (title, description, image, author, canonical URL). Clicking a card redirects to the original publishing site.
- **Events & Micro-Toast:** **Events** appear in `/community`; active **Events** trigger an announcement toast for 3–4 days prior to / during the event window (dismissible per session).
- **Comments:** Native DB-backed **Comments** on **Blog Links**, **Announcements**, **Events**, and **Interview Experiences** (signed-in **Users** only, rate-limited).

### 3.4 User Profile & Graph (Sprint 1 Core + Sprint 2 Graph)
- **Route `/profile` (and `/profile/[id]`):**
  - **Sprint 1:** User details (`name`, `profession`, bio, skills, verified **Employment** badges).
  - **Sprint 2:**
    - **Company Coworkers:** Verified **Employees** of the same **Company**.
    - **You Must Know:** Related **Users** (shared **Company**, profession, or followed **Companies**).
    - **Interests (Pages Followed):** Follow / unfollow **Companies** (used for feed personalization and future job-post notifications).

### 3.5 Company Registration & Verification Pipeline (Sprint 2)
- **Lookup with Aliases:** Typing a company name searches canonical **Companies** and **Company Aliases** (full name or abbreviation, e.g., `TCS` ↔ `Tata Consultancy Services`) in a dropdown.
- **Existing Company Selected:** User enters their work email and completes a `randomwords+numbers` OTP challenge to verify **Employee** **Employment** (or submits an **Employer** claim for review).
- **Unlisted Company (`pending_verification`):**
  1. User submits **Company** name, 21-character MCA-registered CIN, and work email.
  2. Automated checks validate CIN format, non-disposable work-email domain, and OTP (`randomwords+numbers`).
  3. **Company** is created in `pending_verification` (`un_registered`) and queued for **Verifier** approval in the RBAC Dashboard.
  4. User retains full access to community features while verification is pending.

### 3.6 Pseudonymous Interview Experiences (Sprint 2)
- **Public Read, Signed-In Write:** Anyone can browse **Interview Experiences** by **Company**; signed-in **Users** can publish experiences and **Comments**.
- **Pseudonymous Handle:** Each **User** receives one persistent Reddit-style **Pseudonymous Handle** (e.g., `BraveHilsa42`), decoupled from their public **User** profile and **Employment** records.

## 4. Non-Goals (For Now)
- Native long-form blog editor / CMS (external **Blog Links** only).
- Custom email/password authentication.
- Automated MCA government API integration (manual **Verifier** review after format/domain/OTP checks in Sprint 2; API hook can be added later).
- Job board / ATS (Follow/Unfollow **Company** lays the foundation for future job posts).

## 5. Design & Project Management
- **UI/UX:** Modern, non-AI-slop visual system leveraging the `impeccable` skill (`https://impeccable.style/`) on top of Next.js 16 + Tailwind v4 + `shadcn` (`base-nova`).
- **Project Management:** Tracked via **GitHub Projects** using Implementation Tickets and Issue Tickets, with React Kolkata WP leveraged for community discussion.
