<div align="center">
  <img src="public/images/og-image.png" alt="westbengal.tech Social Banner" width="100%" />

  # 🌐 westbengal.tech

  **The official open-source digital hub connecting software developers, tech startups, open-source projects, and engineering careers across West Bengal.**

  [![Open Source Love](https://img.shields.io/badge/Open%20Source-%E2%9D%A4-0BA09C.svg?style=for-the-badge)](https://github.com/wbtechofficial)
  [![License: MIT](https://img.shields.io/badge/License-MIT-072049.svg?style=for-the-badge)](LICENSE)
  [![Next.js 16](https://img.shields.io/badge/Next.js-16%20Turbopack-black.svg?style=for-the-badge&logo=next.js)](https://nextjs.org)
  [![React 19](https://img.shields.io/badge/React-19-61DAFB.svg?style=for-the-badge&logo=react)](https://react.dev)

  <p align="center">
    <a href="https://westbengal.tech"><b>Explore Website »</b></a> •
    <a href="https://github.com/wbtechofficial/website/issues">Report Issue</a> •
    <a href="https://github.com/wbtechofficial/website/discussions">Join Discussions</a>
  </p>
</div>

---

## 🌟 Support Us

If you find this project valuable or want to support Bengal's growing tech ecosystem:

<p align="center">
  <b>⭐ Star this repository to show your support and help others discover it! ⭐</b>
</p>

---

## 📖 About the Project

`westbengal.tech` is a community-first, open-source initiative built by developers under the React Kolkata Guild. It serves as a unified digital platform for West Bengal's engineering community — bridging the gap between students, self-taught coders, open-source maintainers, regional startups, and tech companies across Salt Lake Sector V, New Town, Siliguri, and beyond.

### Key Features:
- 🚀 **Ecosystem News & Spotlights**: Discover deep-tech startups, local funding news, and technology roundups.
- 🛠️ **Project Showcase**: Explore, upvote, and feature innovative web applications, Indic AI tools, and open-source libraries.
- 🎤 **Community Events & CFPs**: Access speaker CFPs (such as Open Source Con India) and monthly meetup schedules.
- 💼 **Verified Tech Directory**: Connect with regional software engineering opportunities without recruiter noise.
- ⚡ **Built with Modern Web Stack**: Powered by Next.js 16 (App Router + Turbopack), React 19, TypeScript, and Tailwind CSS.

---

## 🚀 How to Run Locally

Follow these simple steps to set up the project on your local machine:

### Prerequisites
Make sure you have Node.js (v18.17 or higher) installed:
- [Node.js Download](https://nodejs.org)
- npm, yarn, or pnpm package manager

### 1. Clone the Repository
```bash
git clone https://github.com/wbtechofficial/website.git
cd website
```

### 2. Install Dependencies
```bash
npm install
# or
pnpm install
```
### 3. .env Setup
- Create a `.env` at the root of the folder and copy the template from `.env.example` into `.env`.
- Go to Supabase and copy your project's URL and Publishable Key into `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY`.

### 4. Start the Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to view the application live.

### 5. Build for Production
```bash
npm run build
npm run start
```

---

## 🗄️ Supabase MCP Setup

This repository includes pre-configured, version-controlled configs for the official `@supabase/mcp-server-supabase` server (`.mcp.json`, `.cursor/mcp.json`, and `.vscode/mcp.json`) so IDEs and CLI agents can connect to Supabase out of the box.

### 1. Authentication & Environment Variables
1. Generate a Personal Access Token (PAT) in the [Supabase Dashboard](https://supabase.com/dashboard/account/tokens).
2. Set the following variables in your local environment or `.env` (never commit real tokens):
   - `SUPABASE_PROJECT_REF` — Your Supabase project reference ID (e.g., from `https://<ref>.supabase.co`).
   - `SUPABASE_ACCESS_TOKEN` — Your Supabase Personal Access Token (`sbp_...`).

### 2. Safe Defaults (`--read-only`)
All committed MCP configs enable `--read-only` and scope access via `--project-ref` by default to prevent accidental schema or data mutations.
- **To enable write operations locally** (such as applying migrations), override the config locally in an ignored `.mcp.local.json` or temporarily remove `--read-only` without committing the change.

### 3. Common Workflows
Once connected, your IDE or CLI agent can assist with:
- **Schema Inspection**: List tables, columns, constraints, indexes, and RLS policies.
- **Read-Only Querying**: Run `SELECT` queries and `EXPLAIN` plans against the database.
- **Logs & Diagnostics**: Inspect Postgres, Auth, and API logs for debugging.
- **Migration Management**: Review and validate migrations under `supabase/migrations/`.

---

## 🔄 Pulling & Syncing Database Migrations

If the remote Supabase database schema changes (for example, tables, columns, RPCs, or RLS policies are updated in the Supabase Dashboard), sync those changes into `supabase/migrations/` using the Supabase CLI:

### 1. Link Your Project (One-Time Setup)
```bash
pnpm exec supabase login
pnpm exec supabase link --project-ref <SUPABASE_PROJECT_REF>
```

### 2. Pull the Latest Remote Schema Changes
```bash
pnpm exec supabase db pull
```
This inspects the remote database and generates a new timestamped migration file under `supabase/migrations/` capturing any schema drift. Review the generated SQL and commit it to Git.

> **Tip:** If `supabase db pull` reports migration history mismatches, check remote vs. local history with `pnpm exec supabase migration list`.

### 3. Other Useful Migration Commands
- **Check schema differences** before pulling/pushing:
  ```bash
  pnpm exec supabase db diff --linked
  ```
- **Push local migrations** to the linked remote project:
  ```bash
  pnpm exec supabase db push
  ```
- **Verify live objects with MCP:** After pulling, ask your IDE/CLI agent (via the read-only Supabase MCP server) to inspect updated tables, indexes, functions, and RLS policies.

---

## 🤝 How to Contribute

We welcome and appreciate all contributions! Whether you're fixing a typo, improving documentation, adding new features, or submitting your own open-source project — every pull request helps.

### Step-by-Step Contribution Guide:

1. **Fork the Repository**: Click the **Fork** button at the top right of this repository.
2. **Clone your Fork**:
   ```bash
   git clone https://github.com/YOUR-USERNAME/website.git
   cd website
   ```
3. **Create a Feature Branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```
4. **Make Your Changes**: Keep your code clean, well-formatted, and follow existing styling patterns.
5. **Verify Build & Type Safety**:
   ```bash
   npm run build
   ```
6. **Commit Your Changes**:
   ```bash
   git commit -m "feat: add your awesome feature description"
   ```
7. **Push to Your Branch**:
   ```bash
   git push origin feature/your-feature-name
   ```
8. **Open a Pull Request**: Go to the original repository on GitHub and click **Compare & pull request**. Describe your changes clearly!

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

<div align="center">
  <sub>Crafted with ❤️ by the West Bengal Tech Guild & Community Builders</sub>
</div>
