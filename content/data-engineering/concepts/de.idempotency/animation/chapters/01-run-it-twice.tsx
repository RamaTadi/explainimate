'use client';
import { Box, CodeBlock, Counter, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the job and each run in flight info · blind append (not idempotent) danger
 *   replace the day (idempotent) success · the run counter accent
 */

const RUNS: Record<number, number> = { 0: 0, 1: 1, 2: 2, 3: 3 };
const LANES = [
  { k: 'append', x: 40, title: 'blind append (INSERT)', tone: 'danger' as const },
  { k: 'replace', x: 520, title: 'replace the day', tone: 'success' as const },
];

const UNSAFE = `# rerun-unsafe: the day depends on when it runs
dt = date.today() - timedelta(days=1)`;
const SAFE = `# rerun-safe: the run is told which day it is for
def run(dt):              # run(date(2025, 1, 1))
    load_day(dt)`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 3;
  const runs = RUNS[s] ?? 3;
  const appendRows = Array.from({ length: runs }, () => ['2025-01-01', '500']);
  const replaceRows = runs > 0 ? [['2025-01-01', '500']] : [];
  const land = 1.4; // seconds until a run reaches the tables

  return (
    <>
      <SceneTitle sub="same input, run again: same output?">Idempotent pipelines</SceneTitle>

      {/* the job */}
      <Box x={420} y={168} w={420} h={56} label="job for dt = 2025-01-01" mono labelSize="sm" tone="info" fill="soft" show={lanes} />
      <Label key={`run${runs}`} x={790} y={168} size="md" mono weight={650} tone="accent" show={lanes && runs > 0}>
        {`run #${runs}`}
      </Label>
      <Label x={790} y={168} size="sm" tone="faint" show={s === 0}>
        orders sum: 500
      </Label>

      {LANES.map((l) => (
        <Swimlane key={l.k} x={l.x} y={220} w={440} h={410} tone={l.tone} title={l.title} sub={l.k === 'append' ? 'adds rows every run' : 'delete + insert, in one transaction'} show={lanes} />
      ))}
      {lanes &&
        s >= 1 &&
        LANES.map((l) => (
          <Travel key={`${l.k}-${s}`} path={[[420, 196], [l.x + 220, 300]]} label="run" tone="info" absorb delay={0.2} duration={1.1} />
        ))}

      <Table
        x={70}
        y={320}
        columns={['dt', 'total']}
        colW={[230, 150]}
        rowH={48}
        rows={appendRows}
        rowKeys={appendRows.map((_, i) => `a${i}`)}
        highlightRows={runs >= 2 ? Object.fromEntries(appendRows.map((_, i) => [i, 'danger'])) : {}}
        show={lanes}
        delay={land}
      />
      <Table
        x={550}
        y={320}
        columns={['dt', 'total']}
        colW={[230, 150]}
        rowH={48}
        rows={replaceRows}
        rowKeys={replaceRows.map(() => `r${runs}`)}
        highlightRows={runs >= 1 ? { 0: 'success' } : {}}
        show={lanes}
        delay={land}
      />
      <Counter x={260} y={575} value={runs * 500} label="dashboard total" size="lg" tone={runs >= 2 ? 'danger' : 'ink'} show={lanes} delay={land + 0.3} />
      <Counter x={740} y={575} value={runs > 0 ? 500 : 0} label="dashboard total" size="lg" tone="success" show={lanes} delay={land + 0.3} />
      <Label x={500} y={680} size="sm" tone="muted" wrap={860} show={s === 3} delay={2.2}>
        idempotent: same input, same output, however many runs
      </Label>

      {/* ingredient 1: a fixed input window */}
      <CodeBlock x={60} y={160} w={880} code={UNSAFE} highlight={[2]} highlightTone="danger" show={s === 4} />
      <CodeBlock x={60} y={380} w={880} code={SAFE} highlight={[2, 3]} highlightTone="success" show={s === 4} delay={2.2} />
      <Label x={500} y={320} size="sm" tone="danger" wrap={860} show={s === 4} delay={0.8}>
        rerun on Jan 3: processes Jan 2, not Jan 1
      </Label>
      <Label x={500} y={580} size="sm" tone="success" wrap={860} show={s === 4} delay={2.6}>
        rerun with dt = 2025-01-01: same day, same output
      </Label>

      {/* the three ingredients */}
      <Table
        x={60}
        y={170}
        columns={['ingredient', 'how']}
        colW={[320, 560]}
        rowH={66}
        rows={[
          ['fixed input window', 'pass the date in, not the clock'],
          ['replace or merge', 'overwrite the day or upsert by key'],
          ['deterministic logic', 'no random ids or now() in keys'],
        ]}
        highlightRows={{ 1: 'success' }}
        show={s >= 5}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.2}>
        Then a retry, a restart or a backfill is just: run it again.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Run it twice',
  steps: [
    { caption: 'A daily job sums the orders of 2025-01-01, which add up to 500, and writes the result to `daily_sales`. Two versions: the left one **appends** a row; the right one **replaces** the day.', duration: 9500 },
    { caption: 'Run #1. Both versions write one row: 2025-01-01, 500. Both dashboards show 500. So far they look identical.', duration: 8000 },
    {
      caption: 'A timeout triggers a retry: run #2 for the **same day**. The append version adds a second row and the dashboard shows 1,000. The replace version deletes the day and inserts it again: still one row, still 500.',
      duration: 12000,
      checkpoint: {
        prompt: 'The same job for 2025-01-01 runs a second time. What does each dashboard show?',
        options: ['Both show 500', 'Append shows 1,000; replace shows 500', 'Both show 1,000'],
        answer: 1,
        explanation: 'A blind append adds another copy of the day. Replacing the day removes the old row first, so the result is the same as after one run.',
      },
    },
    { caption: 'Run #3 makes it worse on the left: 1,500. On the right nothing changes. That is **idempotent**: same input, same output, however many times it runs.', duration: 9500 },
    { caption: 'Ingredient one: a **fixed input window**. A job that computes "yesterday" from the clock processes a different day when rerun tomorrow. Pass the date in as a parameter instead.', duration: 11000 },
    { caption: 'The three ingredients: a fixed input window, **replace or merge** instead of blind append, and **deterministic** logic, with no random ids or current time inside keys.', duration: 10000 },
    { caption: 'The interview answer: a job is idempotent if running it again for the same input leaves the same output. Pass the date in, replace that date or merge on a key, and keep the logic deterministic, so reruns and backfills are safe.', duration: 11000 },
  ],
  Scene,
});
