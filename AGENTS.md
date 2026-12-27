# Portfolio of Nina Merk

Next.js site with Payload CMS inside the same app (`/admin`). Vercel deploys `main` to https://www.ninamerk.com. Content lives in Supabase: Postgres for data, S3 storage for media. Package manager: pnpm.

## Checks

- Types: `pnpm exec tsc --noEmit`
- Lint: `pnpm lint`
- Browser: the `run-site` skill (`.claude/skills/run-site/SKILL.md`) starts the site on a throwaway database and runs `pnpm test:smoke`. No `.env.local` needed.

Finish a visual change by looking at it on desktop and below 768px. The homepage uses separate components for the two (`MobileHome.tsx` for mobile), so most homepage changes need both.

The smoke tests also run against the live site after each deploy, so assert on structure, never on specific texts or counts.

## Database

- **`pnpm dev` and `pnpm payload run` alter the database.** Outside production builds, Payload pushes the schema from `src/collections` and `src/globals` to whatever `SUPABASE_URI` points at. After a schema edit, run them only against the test database from `run-site`.
- There are no migrations, and production builds don't push. Follow the `change-cms-schema` skill (`.claude/skills/change-cms-schema/SKILL.md`) for any schema change, including Payload upgrades that add columns: the live tables need SQL before the merge.
- CI merges Dependabot's minor and patch updates by itself, unless they change the schema.

## Conventions

- Style with SCSS modules and the CSS custom properties in `src/app/(app)/globals.css`. Tailwind is installed but only does the reset, `layout.tsx` and `sr-only`; keep utility classes out of components.
- Each route has a `page.tsx` that fetches through `src/services/` and an `index.tsx` that renders. Only services call Payload; they return plain types, not Payload documents.
- `src/payload-types.ts` and `src/app/(payload)/` are generated, except `custom.scss`. Regenerate with `pnpm payload generate:types`, or `generate:importmap` after adding an admin component.
- Payload is v3. v4 is in beta with different APIs, so check examples from the web against `node_modules/payload`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
