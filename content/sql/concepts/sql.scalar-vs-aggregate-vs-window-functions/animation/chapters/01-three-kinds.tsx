'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const ORDERS = [
  [101, '30.00'],
  [102, '12.50'],
  [103, '8.00'],
  [104, '45.00'],
];
const ROUNDED = [30, 13, 8, 45];

const CODE: Record<number, string> = {
  0: 'SELECT id, amount\nFROM orders;',
  1: 'SELECT id, ROUND(amount) AS rounded\nFROM orders;',
  2: 'SELECT SUM(amount) AS total\nFROM orders;',
  3: 'SELECT id, SUM(amount) OVER () AS total\nFROM orders;',
  4: 'SELECT AVG(amount) FROM orders;               -- aggregate\nSELECT id, AVG(amount) OVER () FROM orders;   -- window',
};

const KINDS = ['scalar', 'aggregate', 'window'];
const SX = 40;
const SY = 330;
const RX = 500;
const rowY = (i: number) => SY + 75 + i * 50;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const kind = s >= 1 && s <= 3 ? s - 1 : -1;
  const flow = s <= 3;

  const res =
    s === 1
      ? { cols: ['id', 'rounded'], w: [80, 130], rows: ORDERS.map((o, i) => [o[0]!, ROUNDED[i]!]), keys: [101, 102, 103, 104] as (string | number)[] }
      : s === 2
        ? { cols: ['total'], w: [140], rows: [['95.50']], keys: ['t'] as (string | number)[] }
        : s === 3
          ? { cols: ['id', 'total'], w: [80, 130], rows: ORDERS.map((o) => [o[0]!, '95.50']), keys: [101, 102, 103, 104] as (string | number)[] }
          : null;

  return (
    <>
      <SceneTitle sub="how many rows does it look at, and how many come out?">Three kinds of function</SceneTitle>

      <CodeBlock key={s} x={40} y={140} w={920} lineH={38} lang="sql" code={CODE[s] ?? ''} highlight={s >= 1 && s <= 3 ? [1] : []} />

      <Table x={SX} y={SY} label="orders (stored table)" columns={['id', 'amount']} colW={[80, 110]} rows={ORDERS} rowKeys={[101, 102, 103, 104]} highlightCols={kind >= 0 ? { 1: 'accent' } : {}} show={flow} />
      <Box x={SX + 95} y={SY + 150} w={214} h={206} fill="none" dashed tone="info" show={s === 2 || s === 3} />

      {/* scalar: row to row */}
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={`s${i}`} from={[SX + 200, rowY(i)]} to={[RX - 10, rowY(i)]} tone="accent" show={s === 1} delay={0.2 + i * 0.15} />
      ))}
      {/* aggregate: all to one */}
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={`a${i}`} from={[SX + 210, rowY(i)]} to={[RX - 10, rowY(0)]} tone="accent" show={s === 2} delay={0.2 + i * 0.1} />
      ))}
      {/* window: whole window to every row */}
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={`w${i}`} from={[SX + 210, SY + 150]} to={[RX - 10, rowY(i)]} tone="accent" show={s === 3} delay={0.2 + i * 0.1} />
      ))}

      {res && <Table key={s} x={RX} y={SY} label="result (temporary)" columns={res.cols} colW={res.w} rows={res.rows} rowKeys={res.keys} highlightCols={{ [res.cols.length - 1]: 'accent' }} stagger={0.12} delay={0.4} />}

      {[
        ['looks at: one row', '4 rows in, 4 rows out'],
        ['looks at: all rows', '4 rows in, 1 row out'],
        ['looks at: the window', '4 rows in, 4 rows out'],
      ].map((t, i) => (
        <g key={i}>
          <Label x={RX + 250} y={SY + 75} anchor="start" size="sm" tone="ink" weight={620} wrap={220} show={kind === i} delay={0.6}>
            {t[0]!}
          </Label>
          <Label x={RX + 250} y={SY + 150} anchor="start" size="sm" tone="muted" wrap={220} show={kind === i} delay={0.8}>
            {t[1]!}
          </Label>
        </g>
      ))}

      {KINDS.map((k, i) => (
        <Box key={k} x={200 + i * 300} y={665} w={240} h={66} label={k} labelSize="sm" tone={kind === i ? 'accent' : i < kind ? 'success' : 'muted'} fill={kind === i ? 'soft' : 'surface'} glow={kind === i} show={flow} delay={i * 0.1} />
      ))}

      {/* step 4: summary */}
      <Table
        x={45}
        y={330}
        label="the three kinds"
        columns={['kind', 'looks at', 'rows out', 'examples']}
        colW={[160, 230, 220, 300]}
        rows={[
          ['scalar', 'one row', 'one per row', 'ROUND, UPPER'],
          ['aggregate', 'a group', 'one per group', 'SUM, COUNT, AVG'],
          ['window', 'a window', 'one per row', 'AVG(...) OVER ()'],
        ]}
        rowKeys={['s', 'a', 'w']}
        highlightRows={{ 1: 'warning', 2: 'accent' }}
        show={s === 4}
      />
      <Label x={45} y={600} anchor="start" size="sm" tone="accent" weight={620} wrap={900} show={s === 4} delay={0.3}>
        same function name, different kind: the word OVER makes it a window function
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three kinds of function',
  steps: [
    { caption: 'Every SQL function is one of three kinds. To tell them apart, ask two questions: **how many rows does it look at**, and **how many rows come out**? Same input each time: 4 orders.', duration: 9000 },
    { caption: 'A **scalar** function looks at **one row** at a time. `ROUND(amount)` turns 12.50 into 13 without seeing any other order. 4 rows in, 4 out. String and date functions are scalar too.', duration: 9500 },
    { caption: 'An **aggregate** function looks at a **group** of rows and collapses it into one value. With no `GROUP BY`, the group is the whole table: 4 rows in, **1** out.', duration: 8500 },
    { caption: 'A **window** function also looks at many rows, its window, but **keeps every row**. `SUM(amount) OVER ()` sees all 4 amounts and writes 95.50 beside each one: 4 in, 4 out.', duration: 9000 },
    {
      caption: '`AVG(amount)` is an aggregate; `AVG(amount) OVER ()` is a **window** function. The name is the same: **`OVER`** is what decides. That is the interview answer: scalar per row, aggregate per group, window per row with the group\'s view.',
      duration: 11000,
      checkpoint: {
        prompt: 'Which kind of function is AVG(amount) OVER ()?',
        options: ['Scalar', 'Aggregate', 'Window'],
        answer: 2,
        explanation: 'AVG alone is an aggregate. Adding OVER makes it a window function: it averages over a window of rows but keeps every row.',
      },
    },
  ],
  Scene,
});
