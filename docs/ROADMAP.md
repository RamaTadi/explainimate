# Roadmap

## Done — Milestone 1
- Next.js app, dark-first design tokens with light theme, responsive shell (top nav / phone tab bar), PWA (manifest, icons, service worker, offline fallback).
- Content system: zod schemas, registry generator, validator (incl. server-rendering every lesson step and a color-literal lint), ID ledger, scaffold command.
- LessonPlayer + 25-primitive library + `/dev/gallery`.
- FSRS review loop (Today session, item pages), ProgressStore with guest IndexedDB and account/Postgres implementations, export/import, guest → account upload.
- Username/password auth with argon2id, signed `__Host-` session cookies, server sessions, rate limits, recovery codes, password change; auto-migrations on Vercel.
- 5 flagship Python lessons (~30 min total), 5 Python questions, 4 Think items.

## Next
- **Content**: scale every domain toward its soft target via batch authoring (`docs/BATCH_PROMPT.md`); first DSA patterns (two pointers, sliding window, binary search on answer, BFS/DFS, heaps); first SQL lessons (B-tree index lookup, join algorithms, query execution).
- **Player**: lesson-wide scrubber across chapters (needs per-chapter durations at load time — already in the manifest); captions as optional TTS narration; per-step deep links (`?ch=2&step=5`); swipe gestures on phones; a "phone layout" variant for scenes (portrait-optimized viewBox).
- **SRS**: undo last rating; leech detection; per-domain/section daily caps; optional FSRS parameter optimization from a user's own review log; migrate from the deprecated `fsrs()` API to ts-fsrs's `DefaultScheduler` (wrapped in one file: `src/lib/srs/scheduler.ts`).
- **Recall from lessons**: missed checkpoints currently surface in the recall section; next, feed them into scheduling (e.g. shorten the first interval).
- **Auth phase 2**: optional email (recovery + verification), OAuth (Google/GitHub) as new `credentials` types, account deletion, session list / sign out other devices UI.
- **Ops**: separate Supabase project for Preview; CI workflow running `lint:content`, `typecheck` and the E2E test on pull requests; content-build caching for thousands of lessons (validation currently imports and renders every chapter on every build).
- **Search** across concepts/questions; tags pages; prerequisite graph view.

## Known limitations
- Lesson scenes are designed on a 1000×750 stage; on a phone in portrait the diagram is small (captions stay readable). Landscape or focus mode helps; a portrait layout is on the list above.
- Guest progress lives in one browser; clearing site data deletes it (export first, or create an account).
- No password reset by email (by design in phase 1) — the recovery code is the only way back in.
