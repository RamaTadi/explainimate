'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   correct partition success · wrong partition danger · partition being rebuilt accent
 *   code ink · checks and notes muted
 */

const X0 = 60;
const CELL = 60;
const GAP = 10;
const ROW_Y = [230, 310, 390];
const DAYS = Array.from({ length: 30 }, (_, i) => i + 1);
const ROWS = [DAYS.slice(0, 10), DAYS.slice(10, 20), DAYS.slice(20, 30)];

const CODE = `def run_day(day):
    total = transform(read_orders(day))
    overwrite_partition("sales", day, total)

for day in november_days:   # the backfill
    run_day(day)`;
const CODE_LINES: Record<number, number[]> = { 0: [1, 2, 3], 1: [2], 3: [5, 6], 4: [6] };

/** Tone of day d (1-based) at this step. */
function dayTone(s: number, d: number): Tone {
  if (s === 0) return 'success';
  if (s <= 2) return 'danger';
  if (s === 3) return d <= 10 ? 'success' : d === 11 ? 'accent' : 'danger';
  if (s === 4) return d <= 16 ? 'success' : d === 17 ? 'accent' : 'danger';
  if (s === 5) return d <= 17 ? (d === 17 ? 'accent' : 'success') : 'danger';
  return 'success';
}

const cx = (i: number) => cellX(X0, i, CELL, GAP);
/** A route over the tops of days 1..17, row by row, for the restarted sweep. */
const RESTART: Point[] = [
  [cx(0), ROW_Y[0]!],
  [cx(9), ROW_Y[0]!],
  [cx(9), ROW_Y[1]!],
  [cx(0), ROW_Y[1]!],
  [cx(0), ROW_Y[1]! + 40],
  [cx(6), ROW_Y[1]! + 40],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grid = s <= 6;

  const side: Record<number, { text: string; tone: Tone }> = {
    0: { text: 'each day built by its own run', tone: 'success' },
    1: { text: 'bug: refunds counted as sales, all month', tone: 'danger' },
    2: { text: 'fixed code ships; November is still wrong', tone: 'danger' },
    3: { text: 'rebuilding Nov 11', tone: 'accent' },
    4: { text: 'crash while rebuilding Nov 17', tone: 'danger' },
    5: { text: 'restarted from Nov 1: days 1-16 rebuilt identically', tone: 'success' },
    6: { text: 'all 30 rebuilt with the fix', tone: 'success' },
  };

  return (
    <>
      <SceneTitle sub="rerun past dates, one partition at a time">Backfill</SceneTitle>

      {/* the calendar of daily partitions */}
      {ROWS.map((row, r) => (
        <Cells
          key={r}
          x={X0}
          y={ROW_Y[r]!}
          cell={CELL}
          gap={GAP}
          values={row}
          indices={false}
          label={r === 0 ? 'sales partitions, November' : undefined}
          highlight={Object.fromEntries(row.map((d, i) => [i, dayTone(s, d)]))}
          show={grid}
          stagger={s === 0 ? 0.02 : 0}
        />
      ))}
      {s === 5 && <Travel key="restart" path={RESTART} label="rerun" tone="accent" duration={3.2} absorb glow />}

      {grid && side[s] && (
        <Label key={`side${s}`} x={890} y={310} size="sm" tone={side[s]!.tone} wrap={190} delay={s === 5 ? 3.2 : 0.3}>
          {side[s]!.text}
        </Label>
      )}

      {/* the job and the backfill loop */}
      <CodeBlock x={40} y={450} w={920} lineH={40} code={CODE} highlight={c.pick(CODE_LINES)} focus={s >= 1} reveal={s <= 2 ? 3 : undefined} show={s <= 4} />

      {/* why a restart is harmless */}
      <Table
        x={140}
        y={500}
        label="Nov 5 total after the rerun (illustrative)"
        columns={['if the job...', 'Nov 5 total']}
        colW={[300, 420]}
        rowH={52}
        rows={[
          ['overwrites', '1,240  (same as before)'],
          ['appends', '2,480  (counted twice)'],
        ]}
        highlightRows={{ 0: 'success', 1: 'danger' }}
        show={s === 5}
        delay={3.4}
      />

      {/* validation */}
      <Table
        x={140}
        y={480}
        label="check before calling it done"
        columns={['check', 'result']}
        colW={[330, 390]}
        rowH={50}
        rows={[
          ['partitions rebuilt', '30 of 30'],
          ['row counts', 'match the input'],
          ['November total', 'lower: refunds out'],
        ]}
        highlightRows={{ 0: 'success', 1: 'success', 2: 'success' }}
        show={s === 6}
        delay={0.6}
      />

      {/* the interview summary */}
      <Box x={500} y={175} w={840} h={70} label="a backfill = rerun the pipeline for past dates" labelSize="md" tone="accent" fill="soft" show={s === 7} />
      <Table
        x={90}
        y={270}
        columns={['habit', 'why']}
        colW={[460, 360]}
        rowH={66}
        rows={[
          ['take the date as a parameter', 'any day can be rerun'],
          ['overwrite that day only', 'reruns never double'],
          ['one partition at a time', 'small, resumable'],
          ['compare before and after', 'catch surprises'],
        ]}
        highlightRows={{ 1: 'accent' }}
        show={s === 7}
        delay={0.3}
      />
    </>
  );
}

export default defineChapter({
  title: 'Rerunning the past, one day at a time',
  steps: [
    { caption: 'A daily sales job writes one **partition** per day: the slice of the table holding that day\'s rows. `run_day(day)` reads only that day\'s orders and writes only that day\'s partition.', duration: 10000 },
    { caption: 'On December 1 someone finds a bug: the transform counted refunds as sales. Every November partition is wrong.', duration: 7500 },
    { caption: 'The fix ships, so new days are correct. But the 30 old partitions still hold wrong totals. Rerunning the pipeline for past dates is a **backfill**.', duration: 9000 },
    { caption: 'The backfill is just a loop: call `run_day` for each November day, one partition at a time. Each run replaces one wrong partition with a correct one.', duration: 9500 },
    { caption: 'On Nov 17 the backfill crashes. Days 1 to 16 are already rebuilt; 17 is half-done; the rest are still wrong.', duration: 8000 },
    {
      caption: 'Restarting from Nov 1 is harmless. Each run **overwrites** its partition, so days 1 to 16 come out exactly the same: the job is **idempotent**. A job that appended rows would have counted those days twice.',
      duration: 13000,
      checkpoint: {
        prompt: 'You restart the whole backfill from Nov 1. What happens to the totals for days 1 to 16, which were already rebuilt?',
        options: ['They double', 'They come out exactly the same', 'They are deleted'],
        answer: 1,
        explanation: 'Each run overwrites only its own day\'s partition with a result computed from that day\'s input, so a rerun gives the same result.',
      },
    },
    { caption: 'When all 30 are rebuilt, check before calling it done: every partition rebuilt, row counts match the input, and the total moved the way the fix predicts.', duration: 9500 },
    { caption: 'The interview answer: a backfill reruns the pipeline for past dates. It is safe when the job takes the date as a parameter and overwrites only that day, run one partition at a time and validated.', duration: 10000 },
  ],
  Scene,
});
