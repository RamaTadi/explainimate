'use client';
import { CodeBlock, Dim, Highlight, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const COLS = ['id', 'ordered_on'];
const COLW = [80, 170];
const TW = 250;
const PY = 455;
const BOTTOM = 722;

const ALL = [
  ['101', '2026-01-05'],
  ['102', '2026-01-07'],
  ['103', '2026-02-11'],
  ['104', '2026-02-14'],
  ['106', '2026-03-03'],
];

const PARTS = [
  { name: 'orders_2026_01', range: 'January', x: 85, rows: [ALL[0]!, ALL[1]!] },
  { name: 'orders_2026_02', range: 'February', x: 375, rows: [ALL[2]!, ALL[3]!] },
  { name: 'orders_2026_03', range: 'March', x: 665, rows: [ALL[4]!] },
];
const NEW_ROW = ['105', '2026-02-20'];

const CODE: Record<number, string> = {
  0: "SELECT SUM(amount)\nFROM orders\nWHERE ordered_on >= '2026-02-01'\n  AND ordered_on < '2026-03-01';",
  1: "CREATE TABLE orders (...)\nPARTITION BY RANGE (ordered_on);\n\nCREATE TABLE orders_2026_02\nPARTITION OF orders\nFOR VALUES FROM ('2026-02-01')\n           TO ('2026-03-01');",
  2: "INSERT INTO orders\nVALUES (105, 4, 20.00, '2026-02-20');",
  3: "SELECT SUM(amount)\nFROM orders\nWHERE ordered_on >= '2026-02-01'\n  AND ordered_on < '2026-03-01';",
  4: 'SELECT *\nFROM orders\nWHERE customer_id = 1;',
  5: 'DROP TABLE orders_2026_01;',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = CODE[Math.min(s, 5)] ?? CODE[5]!;
  const partsTop = PY;

  // which partitions a step reads: tone per partition index
  const scan: Record<number, Tone> = s === 2 ? { 1: 'accent' } : s === 3 ? { 1: 'success' } : s === 4 ? { 0: 'warning', 1: 'warning', 2: 'warning' } : {};
  const skipped = (i: number) => s === 3 && i !== 1;

  return (
    <>
      <SceneTitle sub="one table name, several physical pieces">Table partitioning</SceneTitle>

      <CodeBlock x={40} y={130} w={620} lineH={32} lang="sql" code={code} show={s <= 5} highlight={s === 3 ? [3, 4] : s === 4 ? [3] : []} />

      {/* step 0: one big table */}
      <Table
        label="orders (stored table): years of rows"
        columns={COLS}
        colW={COLW}
        x={375}
        y={390}
        rows={ALL}
        rowKeys={ALL.map((r) => r[0]!)}
        highlightRows={{ 0: 'warning', 1: 'warning', 2: 'warning', 3: 'warning', 4: 'warning' }}
        show={s === 0}
      />
      <Label x={375 + TW + 30} y={540} anchor="start" size="sm" tone="warning" wrap={300} show={s === 0}>
        every row is read, even the months you do not want
      </Label>

      {/* steps 1+: three partitions */}
      {PARTS.map((p, i) => {
        const rows = i === 1 && s >= 2 ? [...p.rows, NEW_ROW] : p.rows;
        const tone = scan[i];
        const gone = (i === 0 && s >= 5) || s >= 6;
        return (
          <Dim key={p.name} when={skipped(i)} to={0.3}>
            <Highlight x={p.x + TW / 2} y={partsTop + 80} w={TW + 28} h={240} tone={tone ?? 'faint'} show={s >= 1 && !gone} label={p.range} labelPos="bottom" />
            <Table label={p.name} columns={COLS} colW={COLW} x={p.x} y={partsTop} rows={rows} rowKeys={rows.map((r) => r[0]!)} highlightRows={i === 1 && s === 2 ? { 2: 'accent' } : {}} show={s >= 1 && !gone} />
            <Label x={p.x + TW / 2} y={partsTop + 170} size="sm" tone="faint" show={skipped(i)}>
              skipped
            </Label>
          </Dim>
        );
      })}
      <Label x={85 + TW / 2} y={PY + 90} size="sm" tone="danger" wrap={260} show={s === 5}>
        January dropped in one quick step
      </Label>

      <Label x={700} y={250} anchor="start" size="sm" tone="success" mono weight={650} show={s === 3}>
        result: 73.00
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={900} show={s === 0}>
        one huge table: a query for February still scans everything
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 1}>
        same table name, stored as one partition per month of ordered_on
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 2}>
        an insert is routed by its date: 2026-02-20 lands in February
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={900} show={s === 3}>
        partition pruning: only the February partition is read
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={900} show={s === 4}>
        no filter on the key: every partition must be searched
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 5}>
        old data leaves a whole partition at a time, not row by row
      </Label>

      <Label x={60} y={170} anchor="start" size="md" weight={650} show={s === 6}>
        Partitioning, in one breath
      </Label>
      <Label x={60} y={250} anchor="start" size="sm" tone="success" wrap={940} show={s === 6}>
        helps: filters on the key (pruning), dropping old months
      </Label>
      <Label x={60} y={320} anchor="start" size="sm" tone="warning" wrap={940} show={s === 6}>
        no help: queries that ignore the key search every partition
      </Label>
      <Label x={60} y={390} anchor="start" size="sm" tone="muted" wrap={940} show={s === 6}>
        not an index: you still index inside each partition
      </Label>
      <Label x={60} y={460} anchor="start" size="sm" tone="muted" wrap={940} show={s === 6}>
        not sharding: every partition lives on the same server
      </Label>
      <Label x={60} y={550} anchor="start" size="sm" tone="accent" wrap={940} show={s === 6}>
        check with EXPLAIN that the plan really skips partitions
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One table, split into date ranges',
  steps: [
    { caption: 'An `orders` table holds years of rows. To total February, the database still has to look through **all** of them, and every clean-up or backup also works on the whole table.', duration: 8500 },
    { caption: '**Partitioning** stores the table as smaller physical pieces, **partitions**, one per range of a chosen column: the **partition key**, here one month of `ordered_on`. You still use the single name `orders`.', duration: 10000 },
    { caption: 'You insert into `orders` as before. The database reads the key and **routes** the row: `2026-02-20` falls in the February range, so it is stored in `orders_2026_02`.', duration: 8500 },
    {
      caption: 'The February query filters on the key, so the database reads **only** `orders_2026_02` and skips January and March without opening them. Skipping partitions is called **partition pruning**.',
      checkpoint: {
        prompt: 'The query filters ordered_on to February. How many partitions does the database read?',
        options: ['All three, then filters the rows', 'Only the February partition', 'None: partitioning answers sums from memory'],
        answer: 1,
        explanation: 'The filter is on the partition key, so the planner knows January and March cannot contain matching rows and skips them: partition pruning.',
      },
      duration: 10000,
    },
    { caption: 'Now filter on `customer_id`, which is **not** the key. The month of a customer\'s orders is unknown, so **every** partition must be searched. Partitioning helps only queries that filter on its key.', duration: 9500 },
    { caption: 'Removing old data becomes cheap: `DROP TABLE orders_2026_01` throws away a whole month in one quick step, while `DELETE ... WHERE` would remove its rows one at a time.', duration: 9000 },
    { caption: 'Interview judgment: partition only very large tables whose queries almost always filter on one column, usually a date. It is **not an index** and **not sharding** (all partitions sit on one server). Confirm pruning with `EXPLAIN`.', duration: 10500 },
  ],
  Scene,
});
