# Deploy (Vercel + Supabase Postgres)

Every push to GitHub auto-deploys: branch pushes → **Preview**, `main` → **Production**. Nothing needs to be run locally.

## What the build does (`npm run build`)
1. `content:build` — validates all content (fails the build on any violation) and generates the registry.
2. `db:migrate` — applies pending SQL migrations from `drizzle/` and carries merged-item cards over. Idempotent; advisory-locked.
3. `next build`.

`vercel.json` pins the framework to Next.js and the build command to `npm run build`.

## Environment variables

Created by the Supabase Marketplace integration with the custom prefix `EXPLAINIMATE_` (Production + Preview), plus `SESSION_SECRET`.

| Purpose | Read from (first match wins) |
|---|---|
| Runtime queries (pooled; Supavisor transaction mode, port 6543) | `EXPLAINIMATE_POSTGRES_URL` → `DATABASE_URL` → `POSTGRES_URL` |
| Migrations (direct / session mode) | `EXPLAINIMATE_POSTGRES_URL_NON_POOLING` → `DIRECT_URL` → `POSTGRES_URL_NON_POOLING` |
| Session cookie signing | `SESSION_SECRET` (long random string; ≥ 32 chars recommended) |

Notes:
- URLs are normalized (`src/db/env.ts`): provider-only query params such as `supa=…` and `pgbouncer=…` are stripped (postgres.js would otherwise send them to the server), `sslmode` maps to TLS, and prepared statements are disabled on transaction poolers (port 6543 / `pgbouncer=true`).
- If the direct URL is unreachable from the build machine, migrations retry once over the pooled URL.
- **Not used, never read:** any Supabase API key (anon/publishable, service role, secret, JWT secret) and any `NEXT_PUBLIC_EXPLAINIMATE_*` variable. No secret is ever sent to the browser.
- On Vercel, a missing database URL or `SESSION_SECRET` **fails the build** with a message listing what is missing. To deploy intentionally without accounts (guest-only), set `SKIP_DB_MIGRATIONS=1` and leave the DB vars unset; the account page then explains that accounts are disabled.
- Preview and Production use the **same** database here, so migrations from a preview branch apply to production data. Keep migrations backwards-compatible (see `docs/DATABASE.md`). For isolation later, point Preview at a separate Supabase project/branch.

## Local development (optional)
```bash
cp .env.example .env.local   # fill in, never commit
npm install
npm run dev                  # guest mode works without a database
```
With a local Postgres: set both URLs to it (`?sslmode=disable` or a localhost host disables TLS), then `npm run db:migrate`.

## Checking a deploy (from a phone)
- Vercel dashboard → project → Deployments → newest → **Build Logs**: look for `✓ Content built`, `✓ Migrations up to date.`
- Open the deployment URL: `/` (dashboard), `/concepts/python/py.gil` (player), `/today` (review), `/account` (should *not* say accounts are disabled), `/dev/gallery`.
- Production URL serves `main` only; previews have their own URLs.
