# 0001: Supabase OAuth for AuthN + Work-Email OTP for Company Affiliation

- **Status:** accepted

We use **Supabase Auth (GitHub and Google OAuth only)** as the sole authentication mechanism ("no custom auth") and separate **work-email OTP (`randomwords+numbers`)** into a secondary verification step for **Employment** affiliation with a **Company**. This avoids maintaining custom password/session infrastructure while still allowing **Users** (including **Students** and **Employees** whose personal OAuth email differs from their corporate email) to sign in once and verify **Company** membership without creating duplicate accounts.
