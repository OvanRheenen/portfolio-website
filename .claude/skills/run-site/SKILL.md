---
name: run-site
description: Run this site locally against a throwaway database with sample content. Use to start, screenshot or smoke-test the site, to check a change in the browser, or when .env.local is missing.
---

Begin **every** shell call that runs a `pnpm` command with the `eval` line below: env vars don't carry over between calls, and without them the site uses `.env.local`, which may be the live database. The line reuses a database that is already running.

1. Start Postgres and fill it with sample content:

   ```bash
   eval "$(.claude/skills/run-site/test-db.sh start)"
   pnpm payload run scripts/setup-test-db.ts
   ```

2. Pick one:
   - **Look at a change**: `pnpm dev` in the background, then open the affected page at desktop width and below 768px, where the homepage is a different component (`MobileHome.tsx`).
   - **Smoke test**: `pnpm build && pnpm test:smoke`. Done when every test passes on both `desktop` and `mobile`.

3. Clean up: stop the server you started, then `.claude/skills/run-site/test-db.sh stop`.

Images are broken here and the server logs `ENOTFOUND example.supabase.co`: there is no storage bucket. To judge real images, use the PR's Vercel preview.
