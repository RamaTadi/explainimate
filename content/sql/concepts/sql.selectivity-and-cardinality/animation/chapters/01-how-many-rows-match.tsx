'use client';
import { Box, CodeBlock, Label, LineChart, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const CONDS = [
  { id: 'id', cond: 'id = 42', share: 0, rows: '1 row', verdict: 'index', from: 1 },
  { id: 'cust', cond: 'customer_id = 7', share: 0.01, rows: '~100 rows', verdict: 'index', from: 2 },
  { id: 'paid', cond: "status = 'paid'", share: 99, rows: '~990,000 rows (99%)', verdict: 'full scan', from: 3 },
  { id: 'ref', cond: "status = 'refunded'", share: 1, rows: '~10,000 rows (1%)', verdict: 'index', from: 5 },
] as const;

const TRACK_X = 360;
const TRACK_W = 440;
const rowY = (i: number) => 320 + i * 95;

const CODE: Record<number, string> = {
  0: 'SELECT COUNT(DISTINCT status) FROM orders;   -- 2',
  1: 'SELECT * FROM orders WHERE id = 42;',
  2: 'SELECT * FROM orders WHERE customer_id = 7;',
  3: "SELECT * FROM orders WHERE status = 'paid';",
  4: '-- index: one jump per matching row\n-- full scan: read every row once, in order',
  5: "SELECT * FROM orders WHERE status = 'refunded';",
  6: '',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(6);
  const bars = s >= 1 && s !== 4 && !final;

  return (
    <>
      <SceneTitle sub="an index helps only when few rows match">Selectivity and cardinality</SceneTitle>

      <CodeBlock x={40} y={130} w={920} lineH={40} lang="sql" code={c.pick(CODE)} show={!final} />

      {/* cardinality */}
      <Table
        x={60}
        y={330}
        label="orders: 1,000,000 rows (illustrative)"
        columns={['column', 'distinct values']}
        colW={[240, 240]}
        rowH={50}
        rows={[
          ['id', '1,000,000'],
          ['customer_id', '10,000'],
          ['status', '2'],
        ]}
        highlightRows={{ 2: 'accent' }}
        show={c.during(0, 0)}
      />
      <Label x={620} y={430} anchor="start" size="sm" tone="muted" wrap={340} show={c.during(0, 0)}>
        Cardinality = how many distinct values a column has. status: low (paid, refunded).
      </Label>

      {/* selectivity bars */}
      <Label x={TRACK_X} y={262} anchor="start" size="xs" tone="faint" show={bars}>
        share of the table each condition matches
      </Label>
      {CONDS.map((k, i) => {
        const on = s >= k.from && bars;
        const fw = Math.max(4, (k.share / 100) * TRACK_W);
        const tone: Tone = k.verdict === 'index' ? 'success' : 'danger';
        const current = s === k.from;
        return (
          <g key={k.id}>
            <Label x={60} y={rowY(i)} anchor="start" size="sm" mono weight={current ? 650 : 500} tone={current ? 'accent' : 'ink'} show={on}>
              {k.cond}
            </Label>
            <Box x={TRACK_X + TRACK_W / 2} y={rowY(i)} w={TRACK_W} h={30} fill="none" tone="faint" show={on} />
            <Box x={TRACK_X + fw / 2} y={rowY(i)} w={fw} h={30} radius={4} fill="solid" tone={tone} show={on} delay={0.2} />
            <Label x={TRACK_X} y={rowY(i) + 32} anchor="start" size="xs" tone="muted" show={on}>
              {k.rows}
            </Label>
            <Box x={890} y={rowY(i)} w={130} h={44} label={k.verdict} labelSize="xs" tone={tone} fill="soft" show={on} delay={0.4} glow={current && (s === 3 || s === 5)} />
          </g>
        );
      })}

      {/* break-even chart */}
      <LineChart
        x={140}
        y={320}
        w={600}
        h={300}
        xDomain={[0, 20]}
        yDomain={[0, 100]}
        xLabel="% of rows matched"
        yLabel="cost (illustrative)"
        series={[
          { id: 'full', points: [[0, 40], [20, 40]], tone: 'muted', label: 'full scan' },
          { id: 'idx', points: [[0, 0], [8, 100]], tone: 'accent', label: 'index' },
        ]}
        show={c.during(4, 4)}
      />
      <Label x={290} y={660} size="xs" tone="accent" show={c.during(4, 4)}>
        break-even: a few percent
      </Label>
      <Label x={780} y={560} anchor="start" size="xs" tone="danger" wrap={200} show={c.during(4, 4)}>
        paid (99%) is far off to the right
      </Label>

      <Label x={60} y={700} anchor="start" size="sm" weight={620} tone="accent" wrap={900} show={c.during(5, 5)}>
        Same column, same index: what matters is how many rows this value matches.
      </Label>

      {/* summary */}
      <Box x={500} y={340} w={860} h={280} tone="accent" fill="soft" show={final}>
        <Label y={-90} size="md" weight={650}>
          cardinality: distinct values in a column
        </Label>
        <Label y={-40} size="md" weight={650}>
          selectivity: share of rows a condition matches
        </Label>
        <Label y={50} size="sm" wrap={780}>
          An index pays off only for selective conditions: each match is a jump into the table, while a full scan reads everything once.
        </Label>
      </Box>
      <Label x={500} y={540} size="sm" tone="muted" show={final} delay={0.3}>
        The planner estimates this from column statistics. Check it with EXPLAIN.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'How many rows does the condition match?',
  steps: [
    { caption: '**Cardinality** is how many distinct values a column has. In a million orders, `id` has a million, `customer_id` 10,000, and `status` only 2.', duration: 7500 },
    { caption: '**Selectivity** is the share of rows a condition matches. `id = 42` matches 1 row in a million: highly selective. The index finds it in a few steps.', duration: 7500 },
    { caption: '`customer_id = 7` matches about 100 rows: still a tiny share. The index finds them and the database jumps to each one.' },
    {
      caption: "`status = 'paid'` matches **99% of the rows**. The planner ignores the index and reads the whole table.",
      checkpoint: {
        prompt: "There is an index on status. `WHERE status = 'paid'` matches 99% of a million rows. What does the database do?",
        options: ['Use the index', 'Read the whole table (full scan)'],
        answer: 1,
        explanation: 'Jumping to 990,000 rows one by one through the index costs more than reading the table once.',
      },
      duration: 8000,
    },
    { caption: 'Why: each match found through an index costs a **separate jump** into the table; a full scan reads every row once, in order. The index wins only while few rows match, below a few percent.', duration: 9500 },
    { caption: "Now `status = 'refunded'`: only 1% of rows. The **same index** on the same low-cardinality column is worth using. Selectivity of the value is what counts.", duration: 8500 },
    { caption: 'Interview answer: cardinality is distinct values, selectivity is the share of rows matched. An index helps selective conditions; a low-cardinality column rarely benefits unless you query a rare value.', duration: 8500 },
  ],
  Scene,
});
