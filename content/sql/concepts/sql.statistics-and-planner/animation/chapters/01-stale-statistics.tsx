'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOTTOM = 722;
const STATS = { x: 240, y: 360, w: 400, h: 150 };
const DATA = { x: 240, y: 590, w: 400, h: 130 };
const PLAN = { x: 740, y: 360, w: 400, h: 150 };
const RUN = { x: 740, y: 590, w: 400, h: 130 };

function Card({ at, title, lines, tone, glow, show = true }: { at: { x: number; y: number; w: number; h: number }; title: string; lines: string[]; tone: Tone; glow?: boolean; show?: boolean }) {
  const left = at.x - at.w / 2 + 18;
  const top = at.y - at.h / 2;
  return (
    <>
      <Box x={at.x} y={at.y} w={at.w} h={at.h} tone={tone} fill="soft" glow={glow} show={show} />
      <Label x={left} y={top + 30} anchor="start" size="sm" weight={650} show={show}>
        {title}
      </Label>
      {lines.map((l, i) => (
        <Label key={i} x={left} y={top + 66 + i * 32} anchor="start" size="xs" mono tone={tone === 'ink' ? 'muted' : tone} show={show}>
          {l}
        </Label>
      ))}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const loaded = s >= 2;
  const refreshed = s >= 4;
  const bad = s === 3;

  const statsLines = refreshed ? ['rows: 1,300,000', 'latest ordered_on: 2026-03-31', 'gathered: after the import'] : ['rows: 1,000,000', 'latest ordered_on: 2026-02-28', 'gathered: Feb 28'];
  const dataLines = loaded ? ['rows: 1,300,000', 'March orders: 300,000'] : ['rows: 1,000,000', 'March orders: 0'];
  const planLines = refreshed ? ['estimate: ~300,000 rows', 'plan: full table scan'] : ['estimate: ~1 row', 'plan: index scan'];
  const runLines = !loaded ? ['actual rows: 0', 'time: 1 ms'] : refreshed ? ['actual rows: 300,000', 'time: fast again'] : ['actual rows: 300,000', 'time: seconds'];

  return (
    <>
      <SceneTitle sub="the planner decides from a summary, not the data">Stale statistics</SceneTitle>

      <CodeBlock x={40} y={130} w={560} lineH={32} lang="sql" code={"SELECT *\nFROM orders\nWHERE ordered_on >= '2026-03-01';"} highlight={s >= 1 ? [3] : []} />
      <Label x={660} y={190} anchor="start" size="md" mono weight={650} tone="success" show={s >= 4}>
        ANALYZE orders;
      </Label>

      <Card at={STATS} title="statistics (planner's view)" lines={statsLines} tone={refreshed ? 'success' : bad ? 'warning' : 'accent'} glow={s === 4} />
      <Card at={DATA} title="the real table" lines={dataLines} tone={loaded && !refreshed ? 'warning' : 'ink'} show={s >= 1} />
      <Card at={PLAN} title="planner" lines={planLines} tone={refreshed ? 'success' : bad ? 'danger' : 'ink'} show={s >= 1} />
      <Card at={RUN} title="EXPLAIN ANALYZE" lines={runLines} tone={!loaded ? 'ink' : refreshed ? 'success' : 'danger'} glow={s === 3} show={s >= 1} />

      <Arrow from={[STATS.x + STATS.w / 2, STATS.y]} to={[PLAN.x - PLAN.w / 2, PLAN.y]} trim={[6, 6]} tone="accent" show={s >= 1} label="estimates from" labelSize="xs" />
      <Arrow from={[PLAN.x, PLAN.y + PLAN.h / 2]} to={[RUN.x, RUN.y - RUN.h / 2]} trim={[6, 6]} tone="faint" show={s >= 1} />
      <Label x={DATA.x + DATA.w / 2 + 14} y={DATA.y - DATA.h / 2 - 16} anchor="start" size="xs" tone="warning" show={s === 2 || s === 3}>
        overnight import: +300,000
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        statistics: a small summary of each table, gathered by ANALYZE
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 1}>
        no March orders, so ~1 row: an index scan is the right choice
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={900} show={s === 2}>
        the table changed, but the statistics still describe yesterday
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={900} show={s === 3}>
        estimated 1 vs actual 300,000: the signature of stale statistics
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={900} show={s === 4}>
        fresh statistics: the planner switches to a full scan
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 5}>
        compare estimates with actuals; refresh statistics after big loads
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A plan built on stale statistics',
  steps: [
    { caption: 'The planner chooses a plan by **estimating** how many rows each step returns. It cannot read the table to find out, so it uses **statistics**: a small summary per table and column, gathered by the `ANALYZE` command.', duration: 9000 },
    { caption: 'On Feb 28 the statistics say the latest order is from February. A query for March orders? The planner estimates **about 1 row** and picks an **index scan**. Correct, and fast.', duration: 8500 },
    { caption: 'Overnight, a bulk import loads **300,000 March orders**. The real table has changed, but nobody refreshed the statistics. PostgreSQL refreshes them in the background eventually, but that can lag.', duration: 8500 },
    {
      caption: 'The planner still believes "about 1 row" and keeps the index scan, which now jumps to 300,000 rows one at a time. Seconds instead of milliseconds. `EXPLAIN ANALYZE` shows **estimated 1 vs actual 300,000**.',
      checkpoint: {
        prompt: 'Statistics still say there are no March orders, but 300,000 were just loaded. What does the planner do?',
        options: ['It notices the new rows and switches to a full scan', 'It still estimates about 1 row and keeps the index scan', 'It refuses to run the query'],
        answer: 1,
        explanation: 'The planner only sees the statistics. Until they are refreshed, it plans as if there were no March orders.',
      },
      duration: 10500,
    },
    { caption: 'Run `ANALYZE orders;`. The statistics now include March, the planner estimates ~300,000 rows, a big share of the table, and switches to a **full table scan** that reads every page once. Fast again.', duration: 9000 },
    { caption: '"Why did the plan change overnight?" Because the data changed and the statistics did (or did not) follow. Interview line: compare estimated vs actual rows, refresh statistics after big loads, re-check the plan; don\'t just force an index.', duration: 10500 },
  ],
  Scene,
});
