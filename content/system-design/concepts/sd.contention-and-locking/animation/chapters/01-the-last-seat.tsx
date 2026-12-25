'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user A info · user B warning · the seat row ink
 *   double booking danger · the fix working success · the lock accent
 */

const NAIVE = `SELECT booked_by FROM seats WHERE id = '12A';  -- free?
UPDATE seats SET booked_by = :user WHERE id = '12A';`;
const PESSIMISTIC = `BEGIN;
SELECT booked_by FROM seats WHERE id = '12A' FOR UPDATE;
UPDATE seats SET booked_by = :user WHERE id = '12A';
COMMIT;   -- releases the lock`;
const OPTIMISTIC = `SELECT booked_by, version FROM seats WHERE id = '12A';
UPDATE seats SET booked_by = :user, version = version + 1
WHERE id = '12A' AND version = 3;
-- 1 row changed: yours · 0 rows: someone won first`;

type Row = [string, string, string, string];
const RACE: Row[] = [
  ['1', 'read → free', 'read → free', 'free'],
  ['2', 'write A: "booked!"', '', 'A'],
  ['3', '', 'write B: "booked!"', 'B'],
];
const LOCK: Row[] = [
  ['1', 'lock + read → free', 'read: waits…', 'locked by A'],
  ['2', 'write A, COMMIT', '…still waiting', 'A'],
  ['3', '', 'read → A: sold out', 'A'],
];
const OPT: Row[] = [
  ['1', 'read → free, v3', 'read → free, v3', 'free, v3'],
  ['2', 'update if v3: 1 row', '', 'A, v4'],
  ['3', '', 'update if v3: 0 rows', 'A, v4'],
];

function Timeline({ rows, show, hl }: { rows: Row[]; show: boolean; hl: Record<number, 'danger' | 'success' | 'accent'> }) {
  return (
    <Table
      x={40}
      y={410}
      columns={['', 'user A', 'user B', 'seat 12A']}
      colW={[60, 330, 330, 200]}
      rowH={52}
      rows={rows}
      rowKeys={rows.map((r, i) => `${r[1]}${r[2]}${i}`)}
      highlightRows={hl}
      show={show}
    />
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  return (
    <>
      <SceneTitle sub="two users, one seat, the same moment">Double booking</SceneTitle>

      {/* the naive code and the race */}
      <CodeBlock x={40} y={160} w={920} code={NAIVE} highlight={s === 1 ? [1] : []} show={s <= 1} />
      <Box x={500} y={330} w={300} h={64} label="seat 12A: free" labelSize="sm" show={s === 0} />
      <Label x={500} y={405} size="sm" tone="muted" show={s === 0}>
        A and B both click "book" now
      </Label>
      <Timeline rows={RACE} show={s === 1} hl={{ 2: 'danger' }} />
      <Label x={500} y={350} size="md" tone="danger" weight={650} show={s === 1} delay={1}>
        both told "booked": double booking
      </Label>

      {/* pessimistic */}
      <CodeBlock x={40} y={150} w={920} lineH={40} code={PESSIMISTIC} title="pessimistic: lock while reading" highlight={[2]} highlightTone="accent" show={s === 2 || s === 3} />
      <Timeline rows={s === 2 ? LOCK.slice(0, 1) : LOCK} show={s === 2 || s === 3} hl={s === 3 ? { 2: 'success' } : { 0: 'accent' }} />
      <Label x={500} y={665} size="sm" tone="success" weight={650} show={s === 3} delay={0.8}>
        B waited, then saw the truth: one booking
      </Label>

      {/* optimistic */}
      <CodeBlock x={40} y={150} w={920} lineH={40} code={OPTIMISTIC} title="optimistic: no lock, check a version" highlight={[3]} show={s === 4} />
      <Timeline rows={OPT} show={s === 4} hl={{ 2: 'success' }} />
      <Label x={500} y={665} size="sm" tone="success" weight={650} show={s === 4} delay={0.8}>
        B changed 0 rows: tell B, or retry
      </Label>

      {/* which one */}
      <Table
        x={40}
        y={180}
        columns={['', 'pessimistic', 'optimistic']}
        colW={[240, 340, 340]}
        rowH={66}
        rows={[
          ['assumes', 'conflicts likely', 'conflicts rare'],
          ['loser', 'waits, then reads', 'gets 0 rows, retries'],
          ['cost', 'waiting, deadlocks', 'wasted retries'],
          ['use for', 'hot seats, stock', 'profiles, documents'],
        ]}
        highlightRows={{ 3: 'accent' }}
        show={s >= 5}
      />
    </>
  );
}

export default defineChapter({
  title: 'The last seat',
  steps: [
    { caption: 'Seat 12A is the last one. The booking code reads the seat, checks in the app that it is free, then writes. Users A and B click "book" at the same moment: **contention** for one row.', duration: 10500 },
    { caption: 'Both reads happen before either write, so both see "free". A writes, then B writes over it. Both users are told "booked". This **race condition** is a double booking.', duration: 11000 },
    { caption: '**Pessimistic locking**: assume a conflict and block it. `SELECT ... FOR UPDATE` takes an exclusive **lock** on the row until the transaction ends. A gets the lock first; B\'s read arrives.', duration: 11000 },
    {
      caption: 'B\'s read **waits** until A commits and the lock is released. Then B reads the row, sees A\'s name and shows "sold out". One booking. The cost: B waited, so keep locked transactions short.',
      duration: 12000,
      checkpoint: {
        prompt: 'A holds the lock from SELECT ... FOR UPDATE. What happens to B\'s SELECT ... FOR UPDATE on the same row?',
        options: ['It reads "free" right away', 'It waits until A commits, then reads the new value', 'It fails with an error immediately'],
        answer: 1,
        explanation: 'An exclusive row lock makes the second locking read wait. When A commits, B sees the committed booking.',
      },
    },
    { caption: '**Optimistic locking**: no lock, but a `version` column. Both read version 3. Each update says "only if version is still 3". A\'s matches: 1 row, version 4. B\'s finds 4: **0 rows**, so the app tells B or retries.', duration: 13000 },
    { caption: 'Which one? Pessimistic when contention is high and transactions are short. Optimistic when conflicts are rare and you want nobody waiting. Interview answer: read-then-write double-books; lock the row, or update only if the version is unchanged.', duration: 13000 },
  ],
  Scene,
});
