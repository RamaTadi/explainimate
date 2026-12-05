'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const COLS = ['id', 'name', 'dept', 'salary'];
const ROWS = [
  [1, 'Ana', 'Sales', 3000],
  [2, 'Ben', 'Sales', 4000],
  [3, 'Cy', 'IT', 5000],
  [4, 'Di', 'IT', 6000],
  [5, 'Eve', 'HR', 2000],
] as const;
const W = [60, 100, 110, 120];

const Q_SUM = 'SELECT SUM(salary)\nFROM employees;';
const Q_ALL = 'SELECT COUNT(*), SUM(salary), AVG(salary),\n       MIN(salary), MAX(salary) FROM employees;';
const Q_UPPER = 'SELECT UPPER(name)\nFROM employees;';
const Q_BAD = 'SELECT name, MAX(salary)\nFROM employees;';

const TX = 40;
const TY = 300;
const RX = 560;

function Scene() {
  const c = useLessonClock();
  const code = c.pick<string>({ 0: Q_SUM, 4: Q_ALL, 6: Q_UPPER, 7: Q_BAD });
  const cols = c.pick<Record<number, 'accent' | 'info' | 'danger'>>({ 0: {}, 1: { 3: 'accent' }, 6: { 1: 'info' }, 7: { 1: 'danger', 3: 'accent' }, 8: {} });
  const collapsed = c.at(3);
  const sumRows = collapsed ? [[20000]] : ROWS.map((r) => [r[3]]);
  const sumKeys = collapsed ? ['total'] : ['a', 'b', 'c', 'd', 'e'];
  return (
    <>
      <SceneTitle sub="many rows go in, one value comes out">Aggregate functions</SceneTitle>

      <CodeBlock x={TX} y={140} w={920} lang="sql" code={code} show={c.during(1, 7)} highlight={c.during(7, 7) ? [1] : []} highlightTone="danger" />

      <Table columns={COLS} rows={ROWS} x={TX} y={TY} colW={W} label="employees (5 rows)" highlightCols={cols} />

      <Arrow from={[TX + 400, 450]} to={[RX - 20, 450]} tone="accent" show={c.during(2, 3) || c.during(6, 7)} />

      {/* SUM: the column flows in, then collapses */}
      <Table columns={['sum']} rows={sumRows} rowKeys={sumKeys} x={RX} y={TY} colW={160} label="result" highlightRows={collapsed ? { 0: 'accent' } : {}} show={c.during(2, 3)} />
      <Label x={RX + 200} y={TY + 75} anchor="start" size="sm" tone="muted" wrap={220} show={c.during(2, 2)}>
        all 5 values feed into SUM
      </Label>
      <Label x={RX + 200} y={TY + 75} anchor="start" size="sm" weight={650} tone="accent" wrap={220} show={c.during(3, 3)}>
        5 rows in, 1 value out
      </Label>

      {/* five aggregates, still one row */}
      <Table
        columns={['count', 'sum', 'avg', 'min', 'max']}
        rows={[[5, 20000, 4000, 2000, 6000]]}
        x={RX - 90}
        y={TY}
        colW={[86, 96, 86, 86, 86]}
        label="result"
        highlightCols={c.during(5, 5) ? { 2: 'accent' } : {}}
        highlightRows={c.during(4, 4) ? { 0: 'accent' } : {}}
        show={c.during(4, 5)}
      />
      <Label x={RX - 90} y={TY + 150} anchor="start" size="sm" weight={650} tone="accent" show={c.during(4, 4)}>
        still exactly one row
      </Label>
      <Label x={RX - 90} y={TY + 170} anchor="start" size="sm" tone="muted" wrap={520} show={c.during(5, 5)}>
        AVG = SUM / COUNT = 20000 / 5 = 4000
      </Label>
      <Label x={RX - 90} y={TY + 240} anchor="start" size="sm" tone="muted" wrap={520} show={c.during(5, 5)}>
        MIN and MAX also work on text and dates
      </Label>

      {/* scalar: one per row */}
      <Table columns={['upper']} rows={ROWS.map((r) => [String(r[1]).toUpperCase()])} x={RX} y={TY} colW={160} label="result" highlightCols={{ 0: 'info' }} show={c.during(6, 6)} />
      <Label x={RX + 200} y={TY + 75} anchor="start" size="sm" weight={650} tone="info" wrap={220} show={c.during(6, 6)}>
        scalar: 5 rows in, 5 rows out
      </Label>

      {/* the classic error */}
      <Box x={RX + 200} y={TY + 110} w={400} h={110} label="ERROR" sub="name must be grouped or aggregated" tone="danger" fill="soft" show={c.during(7, 7)} />
      <Label x={RX + 200} y={TY + 230} size="sm" tone="danger" weight={620} wrap={400} show={c.during(7, 7)}>
        5 names but 1 maximum: which name goes in the row?
      </Label>

      {/* summary */}
      <Box x={RX + 200} y={TY + 70} w={400} h={100} label="aggregate" sub="many rows → one value" tone="accent" fill="soft" show={c.at(8)} />
      <Box x={RX + 200} y={TY + 210} w={400} h={100} label="scalar" sub="one row → one value" tone="info" fill="soft" show={c.at(8)} />
    </>
  );
}

export default defineChapter({
  title: 'Many rows in, one value out',
  steps: [
    { caption: 'The `employees` table has five rows. A question like "what is the total salary bill?" wants **one number**, not five rows.' },
    { caption: '`SUM(salary)` is an **aggregate function**: its input is not one value but the whole `salary` column, every row of it.' },
    { caption: 'The database feeds all five salaries into `SUM`, one by one, while the function keeps a running total.' },
    { caption: 'When the rows run out, one value comes out: **20000**. Many rows in, one row out. That is what "aggregate" means.', duration: 7000 },
    {
      caption: 'SQL has five everyday aggregates: `COUNT(*)` counts rows, `SUM` adds, `AVG` averages, `MIN` and `MAX` pick the extremes. Together they still give **one row**; each just adds a column.',
      checkpoint: {
        prompt: 'This query uses five aggregate functions. How many rows does it return?',
        options: ['1 row', '5 rows', '25 rows'],
        answer: 0,
        explanation: 'With no GROUP BY, every aggregate reduces the whole table to one value, and they all share the same single result row.',
      },
    },
    { caption: 'Each function keeps a small running result: a count, a total, the smallest or largest so far. `AVG` is the total divided by the count: 20000 / 5 = 4000.', notes: 'PostgreSQL prints the average of whole numbers with decimal places (4000.0000…); the value is the same.' },
    { caption: 'Compare a **scalar function** such as `UPPER(name)`. It works on one row at a time, so five rows in means five rows out.' },
    { caption: '`SELECT name, MAX(salary)` asks for five names and one maximum in the same row. The database cannot choose a name, so PostgreSQL **rejects** it. Forming groups first, with `GROUP BY`, fixes that.' },
    { caption: 'The interview line: an aggregate collapses **many rows into one value**; a scalar function returns one value per row. Without `GROUP BY`, an aggregate query returns a single row.' },
  ],
  Scene,
});
