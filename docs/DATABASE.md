# Database

Postgres (Supabase, used purely as Postgres — no Supabase client/API keys). Drizzle ORM. All tables live in the **`explainimate` schema** (not `public`, so Supabase's Data API never exposes them) with RLS enabled and no policies (defense in depth; the app connects as the table owner).

## Tables (`src/db/schema.ts`)

| Table | Key | Purpose |
|---|---|---|
| `users` | `id` uuid | `username` (unique, lowercase), `created_at` |
| `credentials` | `id` | one row per sign-in/recovery method: `type` (`password`, `recovery_code`; later `email`, `google`, `github`), `identifier` (provider subject/email), `secret_hash` (argon2id), `verified_at`, `last_used_at`. Unique (`type`, `identifier`) |
| `sessions` | `id` = sha256(token) | `user_id`, `expires_at`, `last_seen_at`, `user_agent` |
| `card_state` | (`user_id`, `item_id`) | FSRS state: `section`, `due`, `stability`, `difficulty`, `elapsed_days`, `scheduled_days`, `learning_steps`, `reps`, `lapses`, `state`, `last_review`, `first_reviewed_at`, `content_version_seen` |
| `review_log` | `id` uuid | **append-only**: `item_id`, `section`, `rating`, `reviewed_at`, `prior_state` (jsonb snapshot), `content_version` |
| `user_settings` | `user_id` | `daily_new_cap`, `theme`, `session_minutes` |
| `lesson_progress` | (`user_id`, `item_id`) | resume position: `chapter`, `step` |
| `rate_limits` | `key` | fixed-window counters for login/signup/recovery |

**Principle:** progress references content by the stable string `item_id` with **no foreign key** to content (content is in files). Deleting/deprecating/merging content can never cascade into user data. User-owned rows reference `users(id)` with `ON DELETE CASCADE` (account deletion only).

## Migrations

- Edit `src/db/schema.ts` → `npm run db:generate` → commit the new `drizzle/NNNN_*.sql` (+ `drizzle/meta`). Hand-written SQL: `npx drizzle-kit generate --custom --name <name>`.
- Applied **automatically in every Vercel build** by `scripts/db/migrate.ts` (`npm run build` = content → migrate → next build): drizzle's migrator records applied files in `drizzle.__drizzle_migrations`, so re-running is a no-op; a Postgres advisory lock serializes concurrent deploys; on Vercel missing env vars fail the build with a clear message.
- Migrations must be **backwards compatible** with the currently deployed code (previews and production share one database): add columns nullable/with defaults, backfill, then tighten in a later migration. Never drop/rename a column in the same deploy that stops using it.

## Content-change scenarios — what happens to user data

| Scenario | What you do in content | What happens to progress |
|---|---|---|
| **Remove 3 of 100 concepts** | Set `"status": "deprecated"` on the 3 (never delete the folders — `content/ids.json` makes deletion fail the build). | `card_state` and `review_log` rows stay untouched. The queue builder serves only `active` items, so the 3 are never scheduled again and don't count toward domain progress. Their pages still load with a "retired" notice. Re-activating restores the learner's exact schedule. |
| **Merge A into B** | A: `"status": "merged", "replacedBy": "B"` (B must be active). | During the next build, `scripts/db/merge-items.ts` copies each user's A card to B **if they have no B card** (`ON CONFLICT DO NOTHING`; idempotent). Guests get the same carry-over in the browser (`carryOverMerged`). A's card and reviews are retained. B's `content_version_seen` is set to 0 to mark "never seen this content version". |
| **Rewrite (same meaning)** | Edit files, bump `contentVersion`. | Schedules continue. The next review stores the new `content_version_seen`; `review_log.content_version` records which version each review saw (useful for analysis / a future "content changed — refresh?" prompt). |
| **Rename / meaning changed** | Never rename. Create a **new ID** for the new concept; mark the old one `deprecated` (different knowledge) or `merged` (same knowledge, better home). | New ID starts fresh (deprecated) or inherits memory state (merged). Old history is preserved under the old ID forever. |
| **Split one concept into two** | Create two new IDs; mark the old one `merged` into the closer one (or `deprecated`). | Memory carries to one of them; the other is new. |

## Guest progress

Same shapes in IndexedDB (`explainimate-guest`: `cards`, `reviews`, `lessons`, `meta`). Upload on signup/login and JSON import both merge with **"most recent review wins"** for cards and UUID de-duplication for review logs, so importing twice is harmless.

## Future (designed for, not built)
- Email recovery: `credentials(type='email', identifier=<email>, verified_at)` + a token table.
- OAuth: `credentials(type='google'|'github', identifier=<provider sub>)`; linking = another row for the same `user_id`.

## Quiz progress (migration 0002)
`quiz_record` (one row per user and question: Leitner box, due day, counts, last answer time) and `quiz_attempt` (append-only answer log). Written through `POST /api/quiz/sync`, which is push-and-pull: a stored record is overwritten only by one with a newer `last_at`. Guests keep the same data in IndexedDB (`src/lib/quiz/store.ts`); signed-in users sync (`src/lib/quiz/sync.ts`). Additive migration: safe to apply while older code is still deployed.
