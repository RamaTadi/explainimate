/**
 * When content item A is merged into B (A.status = "merged", A.replacedBy = B),
 * every user who has a card for A but none for B gets a COPY of A's memory state
 * under B. A's card and review history are retained (never deleted).
 *
 * Runs automatically after migrations in every build (idempotent: ON CONFLICT DO
 * NOTHING). Can also be run by hand: `npm run db:merge-items`.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import postgres from 'postgres';
import type { Manifest } from '../../src/content/schema';
import { MIGRATION_URL_VARS, firstEnv, normalizeUrl } from '../../src/db/env';

export async function mergeItems(sql: postgres.Sql): Promise<number> {
  const file = join(import.meta.dirname, '..', '..', 'src', 'generated', 'manifest.json');
  if (!existsSync(file)) return 0;
  const manifest = JSON.parse(readFileSync(file, 'utf8')) as Manifest;
  const sectionOf = new Map(manifest.items.map((i) => [i.id, i.section]));
  let total = 0;
  for (const it of manifest.items) {
    if (it.status !== 'merged' || !it.replacedBy) continue;
    const res = await sql`
      insert into explainimate.card_state
        (user_id, item_id, section, due, stability, difficulty, elapsed_days, scheduled_days, learning_steps,
         reps, lapses, state, last_review, first_reviewed_at, content_version_seen, updated_at)
      select user_id, ${it.replacedBy}, ${sectionOf.get(it.replacedBy) ?? it.section}, due, stability, difficulty, elapsed_days,
             scheduled_days, learning_steps, reps, lapses, state, last_review, first_reviewed_at, 0, now()
      from explainimate.card_state where item_id = ${it.id}
      on conflict (user_id, item_id) do nothing`;
    total += res.count;
  }
  return total;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const env = firstEnv(MIGRATION_URL_VARS);
  if (!env) {
    console.error(`Set one of ${MIGRATION_URL_VARS.join(', ')}`);
    process.exit(1);
  }
  const c = normalizeUrl(env.value);
  const sql = postgres(c.url, { ssl: c.ssl, prepare: c.prepare, max: 1 });
  mergeItems(sql)
    .then((n) => console.log(`✓ carried ${n} card(s) over to merged replacements`))
    .finally(() => sql.end());
}
