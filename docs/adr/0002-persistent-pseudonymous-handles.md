# 0002: Persistent Pseudonymous Handles for Interview Experiences

- **Status:** accepted

Signed-in **Users** publish **Interview Experiences** and related **Comments** under a single persistent Reddit-style **Pseudonymous Handle** stored in a separate RLS-protected mapping table, rather than allowing unauthenticated guest posts or generating a new random alias per post. Requiring sign-in enables rate limiting, CAPTCHA/device-signal abuse prevention, and edit/delete ownership, while keeping one persistent handle lets readers follow a consistent voice without exposing the author's real **User** profile or **Employment** records.
