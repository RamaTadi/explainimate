'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   staging batch info · target table ink · matched row / update accent
 *   inserted row success · duplicate-key trap danger
 */

const SX = 40;
const TX = 520;
const TY = 190;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

const STAGING = [
  ['2', 'Ben', 'Paris'],
  ['4', 'Dana', 'Austin'],
];
const STAGING_DUP = [...STAGING, ['2', 'Ben', 'Rome']];
const BEFORE = [
  ['1', 'Asha', 'Pune'],
  ['2', 'Ben', 'London'],
  ['3', 'Chen', 'Pune'],
];
const AFTER_UPDATE = [BEFORE[0]!, ['2', 'Ben', 'Paris'], BEFORE[2]!];
const AFTER = [...AFTER_UPDATE, ['4', 'Dana', 'Austin']];

const CODE = `MERGE INTO customers AS t
USING staging_customers AS s
ON t.id = s.id
WHEN MATCHED THEN UPDATE SET city = s.city
WHEN NOT MATCHED THEN
  INSERT (id, name, city) VALUES (s.id, s.name, s.city);`;
const CODE_LINES: Record<number, number[]> = { 0: [1, 2], 1: [3], 2: [4], 3: [5, 6], 4: [1, 2, 3, 4, 5, 6] };

const across = (from: number, to: number): Point[] => [[SX + 330, rowY(from)], [TX - 10, rowY(to)]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5;
  const target = s <= 1 ? BEFORE : s === 2 ? AFTER_UPDATE : AFTER;
  const staging = s === 5 ? STAGING_DUP : STAGING;

  const targetHl: Record<number, Tone> = s === 1 || s === 2 ? { 1: 'accent' } : s === 3 ? { 3: 'success' } : s === 4 ? { 1: 'accent', 3: 'success' } : s === 5 ? { 1: 'danger' } : {};
  const stagingHl: Record<number, Tone> = s === 5 ? { 0: 'danger', 2: 'danger' } : s === 1 ? { 0: 'accent', 1: 'success' } : { 0: 'info', 1: 'info' };

  return (
    <>
      <SceneTitle sub="matches update, new keys insert">MERGE</SceneTitle>

      <Table x={SX} y={TY} label="staging_customers (today)" columns={['id', 'name', 'city']} colW={[70, 120, 140]} rowH={RH} rows={staging} rowKeys={staging.map((r, i) => `${r[0]}-${i}`)} highlightRows={stagingHl} show={main} />
      <Table x={TX} y={TY} label="customers (target)" columns={['id', 'name', 'city']} colW={[70, 130, 160]} rowH={RH} rows={target} rowKeys={target.map((r) => r[0]!)} highlightRows={targetHl} show={main} delay={s === 2 || s === 3 ? 1.2 : 0} />

      {/* step 1: match by key */}
      <Arrow from={across(0, 1)[0]!} to={across(0, 1)[1]!} tone="accent" show={s === 1} delay={0.3} />
      <Label x={445} y={rowY(0) - 34} size="sm" tone="accent" show={s === 1} delay={0.6}>
        same id
      </Label>
      <Label x={TX + 180} y={rowY(3) + 10} size="sm" tone="success" show={s === 1} delay={0.9}>
        id 4: no match
      </Label>

      {/* step 2: update; step 3: insert; step 4: rerun */}
      {s === 2 && <Travel key="upd" path={across(0, 1)} label="Paris" tone="accent" absorb />}
      {s === 3 && <Travel key="ins" path={[[SX + 330, rowY(1)], [TX - 10, rowY(3)]]} label="Dana" tone="success" absorb />}
      {s === 4 && [0, 1].map((i) => <Travel key={`re${i}`} path={across(i, i === 0 ? 1 : 3)} label="again" tone="info" absorb delay={i * 0.3} />)}
      <Box x={205} y={400} w={330} h={56} label="still 4 rows, same values" labelSize="sm" tone="success" fill="soft" show={s === 4} delay={1.4} />

      {/* step 5: duplicate keys in the batch */}
      <Label x={SX + 165} y={rowY(3) + 14} size="sm" tone="danger" wrap={330} show={s === 5} delay={0.5}>
        two rows for id 2: which wins?
      </Label>
      <Box x={TX + 180} y={500} w={400} h={90} label="ERROR" sub="cannot affect row a second time" labelSize="sm" tone="danger" fill="soft" show={s === 5} delay={1} />
      <Label x={500} y={620} size="sm" tone="success" wrap={880} show={s === 5} delay={1.6}>
        fix: keep only the latest row per key, then MERGE
      </Label>

      <CodeBlock x={40} y={470} w={920} lineH={38} lang="sql" code={CODE} highlight={c.pick(CODE_LINES)} focus show={s <= 4} />

      {/* summary */}
      <Table
        x={90}
        y={200}
        columns={['incoming row', 'MERGE does']}
        colW={[360, 460]}
        rowH={70}
        rows={[
          ['key matches', 'UPDATE the target row'],
          ['key is new', 'INSERT a new row'],
          ['same batch again', 'nothing changes'],
          ['two rows, one key', 'error: dedupe first'],
        ]}
        highlightRows={{ 0: 'accent', 1: 'success', 3: 'danger' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Match, update, insert',
  steps: [
    { caption: 'The pipeline lands today\'s changed rows in a **staging table**, a temporary table for just this batch. Now it must load them into `customers`: update Ben, add Dana. That is an **upsert**, and `MERGE` does it in one statement.', duration: 11000 },
    { caption: '`ON t.id = s.id` matches each staging row to the target by key. Ben\'s id 2 finds a row. Dana\'s id 4 finds nothing.', duration: 8500 },
    { caption: '**WHEN MATCHED**: update the existing row. Ben\'s city changes from London to Paris. Asha and Chen, who are not in the batch, are left alone.', duration: 9000 },
    { caption: '**WHEN NOT MATCHED**: insert. Dana arrives as a new row.', duration: 6500 },
    {
      caption: 'A retry runs the same MERGE with the same batch. Ben matches and is set to Paris again; Dana now matches and is set to the same values. Still four rows: the load is **idempotent**.',
      duration: 11000,
      checkpoint: {
        prompt: 'The job is retried with the same staging batch after the MERGE already succeeded. How many rows does customers have afterwards?',
        options: ['4', '5', '6'],
        answer: 0,
        explanation: 'Both staging rows now match existing keys, so they are updated to the same values. Nothing is added. An append would have made 6.',
      },
    },
    { caption: 'The trap: if the batch holds two rows for id 2, both match the same target row and the database stops with an error. **Deduplicate the batch first**, keeping the latest row per key.', duration: 10500 },
    { caption: 'The interview answer: land the batch in staging, then MERGE INTO the target ON the key. Matches update, new keys insert, reruns change nothing, and the batch must have one row per key.', duration: 9500 },
  ],
  Scene,
});
