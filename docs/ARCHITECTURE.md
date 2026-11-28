# Architecture

## Big picture

```
content/ (files, in git)            browser                                  server (Vercel)
  domain.json                         Next.js pages (mostly static)           /api/auth/*  /api/progress/*
  concepts/<id>/…  ──build──►  src/generated/manifest.json  ──SSG──► HTML      │
  questions/*.json             src/generated/lessons.ts (lazy imports)         ▼
                               public/content/{manifest, items/<id>}.json    Postgres (Supabase)
                                                                              users, credentials, sessions,
                               ProgressStore ──guest──► IndexedDB             card_state, review_log, …
                                             └account─► /api/progress ──────►
```

- **Content lives in files; the database stores only users and progress.** Progress references content by the permanent string `item_id` (no foreign key), so content can change freely without touching user data.
- `npm run content:build` (runs first in every build) validates everything with zod, *executes* every lesson chapter and server-renders every step (so a broken scene fails the build), and generates:
  - `src/generated/manifest.json` — full metadata (server only; pages are statically generated from it),
  - `src/generated/lessons.ts` — `{ id: () => import(lesson) }`; each lesson and each chapter is its own chunk, so 3,000 lessons cost nothing until opened,
  - `public/content/manifest.json` — slim manifest for the client queue builder,
  - `public/content/items/<id>.json` — per-item bodies (explanation HTML, recall prompts, answers) fetched by the review UI and cached by the service worker.
- Pages under `/concepts`, `/questions`, `/think`, `/dsa` are **static (SSG)**. Everything user-specific (cards, settings, lesson position) is loaded client-side through the ProgressStore, so the same static page works for guests and accounts.

## Modules

| Path | Responsibility |
|---|---|
| `src/content/schema.ts` | zod schemas + manifest types (shared by build scripts and app) |
| `scripts/content/build.ts` | validator + registry generator; `--check` = validate only |
| `src/lesson/` | Animation engine: `LessonPlayer`, `useLessonClock`, primitive library |
| `src/lib/srs/scheduler.ts` | The one FSRS engine (ts-fsrs). Pure; used by browser *and* server |
| `src/lib/srs/queue.ts` | Daily queue: learning → due reviews, interleaved capped new items, prerequisite-aware, active items only; merged-item carry-over |
| `src/lib/progress/` | `ProgressStore` interface; `GuestStore` (IndexedDB via `idb`), `AccountStore` (HTTP); `ProgressProvider` context |
| `src/lib/auth/` | argon2id passwords, recovery codes, sessions, rate limits, validation |
| `src/db/` | Drizzle schema (`explainimate` Postgres schema), lazy client, env resolution |
| `scripts/db/migrate.ts` | Applies migrations during build (advisory-locked, idempotent) + merged-item carry-over |

## Lesson engine

A lesson (`animation/index.tsx`) is an ordered list of chapters with lazy `load()` functions. A chapter is `{ title, steps: StepDef[], Scene }`.
- Each step has a caption (the narration, always visible), optional duration, optional predict-then-reveal `checkpoint`, optional `notes`.
- `Scene` renders the visual state for the current step using primitives. `useLessonClock()` gives `step`, `at(n)`, `during(a,b)`, `pick({0: x, 4: y})`.
- The player advances time with `requestAnimationFrame`, but per-frame progress lives in Motion `MotionValue`s — the React scene only re-renders on **step changes**, which keeps 20-minute lessons smooth on phones. Primitives animate with transforms/opacity/`d`, unmount when hidden, and respect `prefers-reduced-motion` (instant transitions = step-through stills).
- Player features: play/pause, step ±, chapter list/jump, scrubbable chapter timeline with step + checkpoint ticks, speed 0.5–2× (also scales animation durations), restart chapter, keyboard shortcuts, resume position (ProgressStore), focus/fullscreen mode, notes panel.

## Auth (phase 1)

Username + password only. argon2id (`@node-rs/argon2`, m=19 MiB, t=2). Session: 32 random bytes in an httpOnly, Secure, SameSite=Lax, `__Host-` cookie, HMAC-signed with `SESSION_SECRET`; the DB stores only `sha256(token)`. 30-day sliding expiry. Mutations require a same-origin `Origin`. Rate limits in Postgres (per user+IP, per IP, per user). One-time recovery code (≈124 bits) shown at signup, rotated on use. Identity lives in `credentials` (`type` = password | recovery_code | future email/google/github), so adding providers needs no change to `users`.

Guest → account: after signup/login the app offers to upload IndexedDB progress (merge: newest review wins; review logs dedupe by UUID). Export/Import JSON works in both modes.

## PWA

`app/manifest.ts`, icons in `public/icons`, service worker `public/sw.js` (network-only for `/api`, cache-first for hashed assets, stale-while-revalidate for `/content`, network-first pages with offline fallback). Registered in production only.
