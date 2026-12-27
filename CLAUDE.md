# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

Package manager: **pnpm** (lockfile: `pnpm-lock.yaml`).

- `pnpm dev` — Next.js dev server (http://localhost:3000, Payload admin at `/admin`)
- `pnpm build` — production build
- `pnpm start` — serve built app
- `pnpm lint` — ESLint (flat config, extends `eslint-config-next` core-web-vitals + typescript)
- `pnpm payload generate:types` — regenerate `payload-types.ts` after editing collections in `payload.config.ts`
- `pnpm payload generate:importmap` — regenerate `app/(payload)/admin/importMap.js` after adding custom admin components

- `pnpm test:smoke` — Playwright smoke tests (`tests/`) against the built app; run `pnpm build` first. Set `BASE_URL` to test a deployed site instead

### CI/CD

- `.github/workflows/ci.yml` — on PRs and `main`: lint, build and smoke tests against a throwaway Postgres with sample content.
- Vercel builds each PR against the real database, so schema drift in page queries fails its preview.
- `.github/workflows/live-site.yml` — after each production deploy: the same smoke tests against the live site. Failure opens a GitHub issue; the next pass closes it.
- Smoke tests run against both sample and real content, so never assert on specific texts or counts.

### Dependency updates

Dependabot opens grouped PRs weekly (`.github/dependabot.yml`). `.github/workflows/ci.yml` runs the checks above, then merges minor/patch updates; majors wait for review.

There are no Payload migrations. A Payload update that adds database columns must have them added to the live Supabase database **before** it deploys, or queries fail. CI fails Dependabot PRs that change the schema. `scripts/setup-test-db.ts` is for CI/local throwaway databases only.

## Architecture

Next.js 16 App Router + Payload CMS 3 in a **single Next app**. Payload is mounted into the same Next process via `withPayload` in `next.config.ts` — no separate CMS server.

### Route group split

`src/app/` uses two route groups:

- `src/app/(app)/` — public site (frontend):
  - `(routes)/` — page routes: `(home)/` (route group), `about/`, `contact/`
  - `components/layout/` — Header, Footer (each with SCSS module + `index.tsx`)
  - `components/ui/`, `components/hooks/` — shared UI primitives + hooks
  - `data/` — static mock data (`MOCK_WORKS`), separate from live Payload fetches in `src/services/`
  - `globals.css`, `layout.tsx`
- `src/app/(payload)/` — Payload-owned routes. **Auto-generated, do not edit by hand**. Only safe to edit: `custom.scss`.

**Route file pattern**: each route dir has `page.tsx` (server: fetches via `src/services/`, sets `revalidate`) + `index.tsx` (the client/body component it renders).

### Styling

Two systems coexist:

- **Tailwind CSS 4** — CSS-first config, no `tailwind.config` file. `src/app/(app)/globals.css` does `@import "tailwindcss"` + `@theme inline`. Design tokens = CSS custom props in `:root` there. PostCSS: `@tailwindcss/postcss` (`postcss.config.mjs`).
- **SCSS modules** — per-component `*.module.scss`. Shared partials in `src/app/(app)/styles/` (`_breakpoints`, `_typography`). Breakpoints mirrored in TS at `(app)/lib/breakpoints.ts` — keep both in sync.

Make CMS changes via `src/payload.config.ts` + `src/collections/` / `src/globals/`, then regenerate types.

### Payload config

`src/payload.config.ts` wires DB, storage, and imports collections/globals from sibling dirs.

- DB: Postgres via `@payloadcms/db-postgres`, connection from `SUPABASE_URI`.
- Storage: S3 via `@payloadcms/storage-s3` for media uploads.
- Editor: Lexical (`@payloadcms/richtext-lexical`).
- Collections (`src/collections/`): `Works` (title, description, year, category, medium, active, media upload fields incl. video) and `Media` (upload + altText).
- Globals (`src/globals/`): `About`, `Contact`.
- Data fetching: `src/services/` (works, about, contact, media) wrap `getPayload`; called from route `page.tsx`. Don't call Payload directly in components.
- TS path aliases: `@/*` → `src/`, `@app/*` → `src/app/(app)/`, `@payload-config` → `./src/payload.config.ts`.

Required env vars (`.env.local`): `PAYLOAD_SECRET`, `SUPABASE_URI`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_REGION`, `S3_ENDPOINT`.

### Generated files (never edit by hand)

- `payload-types.ts` — regenerated from collections via `payload generate:types`
- `src/app/(payload)/**` — Payload scaffolding

## Next.js version caveat

This is Next.js 16 + React 19. APIs, conventions, and file structure may differ from training data. Read guides in `node_modules/next/dist/docs/` before writing code.
