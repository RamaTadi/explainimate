'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOTTOM = 722;
const ROOT = { x: 760, y: 215, w: 400, h: 120 };
const LEFT = { x: 240, y: 520, w: 400, h: 120 };
const RIGHT = { x: 735, y: 520, w: 410, h: 150 };

const query = (head: string) => `${head}\nSELECT c.name, o.amount\nFROM orders AS o\nJOIN customers AS c\n  ON c.id = o.customer_id\nWHERE o.customer_id = 3;`;

interface NodeProps {
  at: { x: number; y: number; w: number; h: number };
  name: string;
  est: string;
  actual?: string;
  time?: string;
  extra?: string;
  tone: Tone;
  glow?: boolean;
  showActual: boolean;
}

function PlanNode({ at, name, est, actual, time, extra, tone, glow, showActual }: NodeProps) {
  const top = at.y - at.h / 2;
  const left = at.x - at.w / 2 + 18;
  return (
    <>
      <Box x={at.x} y={at.y} w={at.w} h={at.h} tone={tone} fill="soft" glow={glow} />
      <Label x={left} y={top + 30} anchor="start" size="sm" mono weight={650}>
        {name}
      </Label>
      <Label x={left} y={top + 64} anchor="start" size="xs" mono tone="muted">
        {`estimated rows: ${est}`}
      </Label>
      <Label x={left} y={top + 94} anchor="start" size="xs" mono tone={tone === 'ink' ? 'accent' : tone} show={showActual}>
        {`actual rows: ${actual ?? ''}   time: ${time ?? ''}`}
      </Label>
      {extra && (
        <Label x={left} y={top + 124} anchor="start" size="xs" mono tone={tone === 'ink' ? 'muted' : tone} show={showActual}>
          {extra}
        </Label>
      )}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const analyze = s >= 2;
  const fixed = s >= 5;
  const slow = s >= 3 && !fixed;

  return (
    <>
      <SceneTitle sub="ask the database how it ran the query">EXPLAIN ANALYZE</SceneTitle>

      <CodeBlock
        x={40}
        y={130}
        w={470}
        lineH={34}
        lang="sql"
        code={c.pick<string>({ 0: query('EXPLAIN'), 2: query('EXPLAIN ANALYZE'), 5: 'CREATE INDEX\n  ON orders (customer_id);\n\n-- then the same\n-- EXPLAIN ANALYZE again' })}
        highlight={c.pick<number[]>({ 0: [1], 1: [], 2: [1], 3: [], 5: [1, 2], 6: [] })}
        highlightTone={s >= 5 ? 'success' : 'accent'}
      />

      <PlanNode at={ROOT} name="Nested Loop (join)" est="5" actual="6" time={fixed ? '0.1 ms' : '95.3 ms'} tone={fixed ? 'success' : 'ink'} showActual={analyze} />
      <PlanNode at={LEFT} name="Index Scan on customers" est="1" actual="1" time="0.03 ms" tone="ink" showActual={analyze} />
      <PlanNode
        at={RIGHT}
        name={fixed ? 'Index Scan on orders' : 'Seq Scan on orders'}
        est="5"
        actual="6"
        time={fixed ? '0.05 ms' : '95.1 ms'}
        extra={fixed ? 'used the new index' : 'rows removed by filter: 999,994'}
        tone={fixed ? 'success' : slow ? 'danger' : 'ink'}
        glow={s === 3}
        showActual={analyze}
      />

      {/* rows flow upward: children feed the parent */}
      <Arrow from={[LEFT.x + 60, LEFT.y - LEFT.h / 2]} to={[ROOT.x - 100, ROOT.y + ROOT.h / 2]} trim={[6, 6]} tone={s === 1 ? 'accent' : 'faint'} draw={s === 1} label={s === 1 ? 'rows' : undefined} labelSize="xs" />
      <Arrow from={[RIGHT.x + 60, RIGHT.y - RIGHT.h / 2]} to={[ROOT.x + 60, ROOT.y + ROOT.h / 2]} trim={[6, 6]} tone={s === 1 ? 'accent' : 'faint'} draw={s === 1} label={s === 1 ? 'rows' : undefined} labelSize="xs" />

      <Label x={RIGHT.x - RIGHT.w / 2 + 18} y={RIGHT.y + RIGHT.h / 2 + 34} anchor="start" size="xs" tone="muted" show={s === 4}>
        estimated 5 vs actual 6: close, the planner was well informed
      </Label>
      <Label x={40} y={420} anchor="start" size="sm" mono weight={650} tone={fixed ? 'success' : 'danger'} show={analyze && s !== 4}>
        {fixed ? 'Execution Time: 0.1 ms' : 'Execution Time: 95.4 ms'}
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        EXPLAIN: the plan and its estimates, without running the query
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 1}>
        a tree: the innermost steps run first and feed rows upward
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 2}>
        EXPLAIN ANALYZE runs it: actual rows and time on every step
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={900} show={s === 3}>
        read a million rows to keep 6: the classic missing index
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 4}>
        far-apart estimated and actual rows: a misinformed planner
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={900} show={s === 5}>
        fix the slow node, then measure again
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={900} show={s === 6}>
        careful: it really runs UPDATE and DELETE
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the slow node',
  steps: [
    { caption: 'This query is slow. Don\'t guess: put `EXPLAIN` in front. The database shows its **plan**, the steps the planner chose, with **estimated** row counts. The query itself does not run.', duration: 8500 },
    { caption: 'The plan is a **tree**. The innermost steps run first: scan `customers`, scan `orders`, and feed their rows up to the **Nested Loop**, the step that joins them. Read it from the bottom up.', duration: 8500 },
    { caption: '`EXPLAIN ANALYZE` actually **runs** the query and adds what really happened to every step: **actual rows** and **actual time**. A step\'s time includes the steps beneath it.', duration: 8500 },
    {
      caption: 'Find where the time jumps: the **Seq Scan on orders**, a full table scan, takes 95 of the 95 ms. It read a million rows and **removed 999,994** of them to keep 6. That is the classic sign of a **missing index**.',
      checkpoint: {
        prompt: 'Which step is the slow node?',
        options: ['Nested Loop: it shows 95.3 ms', 'Index Scan on customers', 'Seq Scan on orders'],
        answer: 2,
        explanation: 'The Nested Loop\'s time includes its children. Almost all of it comes from the Seq Scan on orders, which reads a million rows to keep 6.',
      },
      duration: 10500,
    },
    { caption: 'Also compare **estimated** with **actual** rows on each step. Here 5 vs 6: close, so the planner knew the data. When they are far apart, the planner was misinformed and may have picked a bad plan.', duration: 9000 },
    { caption: 'Fix the slow node: add an index on `orders (customer_id)` and run `EXPLAIN ANALYZE` again. The step becomes an **Index Scan** and the whole query drops from 95 ms to about 0.1 ms. Always re-measure.', duration: 9500 },
    { caption: 'Careful: `EXPLAIN ANALYZE` **really executes** the statement, so on an `UPDATE` or `DELETE` wrap it in `BEGIN ... ROLLBACK`. Interview line: measure first, find the node where time and rows explode, compare estimates with actuals, fix, re-measure.', duration: 10500 },
  ],
  Scene,
});
