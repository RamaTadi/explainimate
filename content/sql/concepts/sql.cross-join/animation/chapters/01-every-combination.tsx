'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const RH = 42;
const NAMES = ['Asha', 'Ben', 'Chen', 'Dana'];
const MONTHS = ['Jan', 'Feb', 'Mar'];
const ORDERS = [
  [101, 1],
  [102, 3],
  [103, 1],
  [104, 2],
] as const;

const Q_CROSS = 'SELECT c.name, m.month\nFROM customers AS c\nCROSS JOIN months AS m;';
const Q_COMMA = 'SELECT c.name, o.id\nFROM customers AS c, orders AS o;';

const CELL_W = 116;
const CELL_H = 44;
const colX = (j: number) => 186 + j * (CELL_W + 6);
const rowYc = (i: number) => 380 + i * (CELL_H + 8);
const BOTTOM = 712;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const accident = s >= 3;
  const cols: string[] = accident ? ORDERS.map((o) => String(o[0])) : MONTHS;
  // how many customer rows of the grid are filled
  const filled = c.pick<number>({ 0: 0, 1: 1, 2: 4 });
  return (
    <>
      <SceneTitle sub="every row paired with every row">CROSS JOIN</SceneTitle>

      <CodeBlock x={40} y={130} w={560} lineH={38} lang="sql" code={accident ? Q_COMMA : Q_CROSS} highlight={accident ? [2] : [3]} highlightTone={accident ? 'danger' : 'accent'} />

      <Table x={640} y={180} columns={['id', 'name']} colW={[50, 90]} rowH={RH} rows={NAMES.map((n, i) => [i + 1, n])} label="customers (stored table)" highlightRows={s === 1 ? { 0: 'accent' } : {}} />
      <Table x={640} y={450} columns={['month']} colW={[120]} rowH={RH} rows={MONTHS.map((m) => [m])} label="months (stored table)" show={!accident} />
      <Table x={640} y={450} columns={['id', 'customer_id']} colW={[80, 160]} rowH={RH} rows={ORDERS} label="orders (stored table)" show={accident} />

      {/* the grid of combinations */}
      {cols.map((h, j) => (
        <Label key={`h-${h}`} x={colX(j)} y={335} size="sm" mono weight={650} tone="muted">
          {h}
        </Label>
      ))}
      {NAMES.map((n, i) => (
        <Label key={`r-${n}`} x={50} y={rowYc(i)} anchor="start" size="sm" mono weight={650} tone="muted">
          {n}
        </Label>
      ))}
      {NAMES.map((n, i) =>
        cols.map((h, j) => {
          const on = accident ? s >= 4 : i < filled;
          const real = accident && ORDERS[j]![1] === i + 1;
          const tone: Tone = accident ? (real ? 'success' : 'danger') : i === 0 && s === 1 ? 'accent' : 'ink';
          return (
            <Box key={`${n}-${h}`} x={colX(j)} y={rowYc(i)} w={CELL_W} h={CELL_H} label={on ? `${n} ${h}` : ''} mono labelSize="xs" tone={on ? tone : 'faint'} fill={on ? 'soft' : 'none'} dashed={!on} delay={on && s <= 2 ? (i === 0 ? j * 0.2 : 0.2 + (i - 1) * 0.25) : on && s === 4 ? 0.1 * (i * 4 + j) : 0} />
          );
        }),
      )}

      <Label x={330} y={600} size="md" mono weight={650} tone="accent" show={s === 2}>
        4 × 3 = 12 rows
      </Label>
      <Label x={330} y={600} size="md" mono weight={650} tone="danger" show={s >= 4}>
        4 × 4 = 16 rows
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        no ON: nothing is tested, nothing is thrown away
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={900} show={s === 2}>
        useful on purpose: every customer for every month
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={900} show={s === 3}>
        two tables, a comma, and no join condition
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="danger" wrap={900} show={s === 4}>
        only the 4 green pairs are real orders; the other 12 are wrong
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 5}>
        rows = rows in A × rows in B
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Every row with every row',
  steps: [
    { caption: 'A **CROSS JOIN** has no `ON` condition. It pairs every row of `customers` with every row of a small `months` table. Watch the grid of combinations fill.' },
    { caption: 'Asha is paired with Jan, with Feb and with Mar: three rows, one per month.' },
    { caption: 'Every other customer gets the same treatment. 4 customers × 3 months = **12 rows**. This every-combination result is called the **Cartesian product**. On purpose, it builds report grids such as each customer for each month.', duration: 10000 },
    { caption: 'The accident: someone lists two tables in `FROM` with a comma and **forgets** the join condition, `WHERE o.customer_id = c.id`. A comma between tables is a cross join.', duration: 8000 },
    {
      caption: 'Every order is paired with every customer: **16 rows**, and only the 4 green ones are real. No error appears; the result is simply wrong. With thousands of rows per table, it can reach millions of rows.',
      checkpoint: {
        prompt: '4 customers, 4 orders, `FROM customers AS c, orders AS o` with no condition. How many rows come back?',
        options: ['4', '8', '16', 'An error'],
        answer: 2,
        explanation: 'Without a condition, two tables in FROM form a cross join: 4 × 4 = 16 pairs, most of them meaningless.',
      },
      duration: 10000,
    },
    { caption: 'The interview line: a cross join returns the **Cartesian product**, so its row count is the product of the two tables\' counts. Useful for combinations; a bug when a join condition is missing.' },
  ],
  Scene,
});
