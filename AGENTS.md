# AGENTS.md

Notes for AI coding agents working in this repository. Everything here was checked against the files in the tree; update it when the facts change.

## What this repository is

Memescope Monday Directory: a Next.js 15 (App Router, React 19) community directory of memecoins on Solana, Base and BNB Chain, with libSQL (Turso or a local SQLite file) through Drizzle ORM. Source: https://github.com/nirholas/memescope-monday-directory. The license is proprietary, all rights reserved (see LICENSE); do not change it.

## Commands

| Task | Command |
|---|---|
| install | `npm install` |
| dev server (port 3000) | `npm run dev` |
| type check | `npx tsc --noEmit` |
| lint (ESLint 9 flat config) | `npm run lint` |
| production build | `npm run build` |
| production server | `npm run start` |

There is no test suite. Run the type check, lint and build before you call a change finished. If a command fails on code you did not touch, say so in your report. Delete `.next/` and `node_modules/` when you are done if disk is tight; both are gitignored.

## Layout

- `src/app/`: pages, route handlers under `api/`, `robots.ts`, `sitemap.ts`, and the `llms.txt` route.
- `src/components/`: React components (client components start with `'use client'`).
- `src/lib/db/`: Drizzle schema (`schema.ts`), connection and `CREATE TABLE IF NOT EXISTS` setup (`index.ts`), seed data (`seed.ts`).
- `src/lib/`: `data.ts` (all queries), `auth.ts`, `dexscreener.ts`, `news.ts`, `scoring.ts`, `payments.ts`, `site.ts` (site URL, title, description, JSON-LD helper).
- `public/og-image.jpg`: Open Graph image (2048 by 1152 JPEG).

## Rules that are easy to get wrong

- The schema lives in two places: `src/lib/db/schema.ts` (Drizzle types) and the raw SQL in `src/lib/db/index.ts` (what actually creates the tables). Change both together; there is no migration tool.
- All site-level URLs come from `SITE_URL` in `src/lib/site.ts` (env `NEXT_PUBLIC_BASE_URL`). Do not hard-code a domain in metadata, sitemap or payment code.
- Page metadata is declared with the Next.js `metadata` or `generateMetadata` exports; `metadataBase` and a relative canonical are set in `src/app/layout.tsx`. Pages that must not be indexed (login, register, profile, watchlist) set `robots: { index: false }`.
- `src/lib/db/seed.ts` inserts 7 placeholder coins into any empty `coins` table, including a production one. Do not add more fake data.
- Payment callbacks (`/api/webhooks/*`) must verify their signature before touching the database. Demo checkout is only for deployments with no payment provider configured; never make it reachable when a provider is set.
- `.env*` files are gitignored; never commit credentials. Read configuration from environment variables.
- Commit messages follow `type(scope): what changed and why a reader would care`.
- Keep `README.md` accurate: update it in the same commit when behaviour, commands or configuration change.
- No TODO comments, stubs, placeholder data or commented-out code.

## Where to raise things

- Bugs and feature requests: https://github.com/nirholas/memescope-monday-directory/issues
- Security issues: report privately at https://github.com/nirholas/memescope-monday-directory/security/advisories/new, never in a public issue.
