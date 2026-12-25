'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const A = "SELECT id\nFROM customers\nWHERE city = 'Pune'";
const B = 'SELECT customer_id\nFROM orders\nWHERE amount > 20;';
const Q = {
  two: `${A};\n\n${B}`,
  all: `${A}\nUNION ALL\n${B}`,
  union: `${A}\nUNION\n${B}`,
  bad: "SELECT id, name\nFROM customers\nWHERE city = 'Pune'\nUNION\nSELECT customer_id\nFROM orders\nWHERE amount > 20;",
};

const TY = 470;
const AX = 40;
const BX = 220;
const RX = 640;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const qk = c.pick<keyof typeof Q>({ 0: 'two', 1: 'all', 2: 'union', 4: 'bad', 5: 'union' });
  const stacked = s === 1 || s === 3;
  const unioned = s === 2 || s === 5;
  const rows = stacked ? [['A', 1], ['A', 3], ['B', 1], ['B', 2]] : [['U', 2], ['U', 3], ['U', 1]];
  const tint: Record<number, Tone> = stacked ? { 0: 'accent', 1: 'accent', 2: 'info', 3: 'info' } : { 2: 'success' };
  if (s === 3) (tint[0] = 'warning'), (tint[2] = 'warning');

  return (
    <>
      <SceneTitle sub="append the rows, then (maybe) drop duplicates">UNION and UNION ALL</SceneTitle>
      <CodeBlock x={40} y={128} w={540} lineH={34} lang="sql" code={Q[qk]} highlight={c.pick<number[]>({ 0: [], 1: [4], 4: [1], 5: [4] })} highlightTone={s === 4 ? 'danger' : 'accent'} />

      <Table x={AX} y={TY} label="first query" columns={['id']} colW={[140]} rows={[[1], [3]]} rowKeys={['a1', 'a3']} highlightRows={{ 0: 'accent', 1: 'accent' }} show={s !== 4} />
      <Table x={BX} y={TY} label="second query" columns={['customer_id']} colW={[190]} rows={[[1], [2]]} rowKeys={['b1', 'b2']} highlightRows={{ 0: 'info', 1: 'info' }} show={s !== 4} />
      <Arrow from={[440, TY + 75]} to={[RX - 30, TY + 75]} tone="muted" show={s >= 1 && s !== 4} label={s === 1 ? 'UNION ALL' : 'UNION'} labelSize="sm" />

      <Table
        key={stacked ? 'all' : 'union'}
        x={RX}
        y={TY}
        label={s === 3 ? 'stacked, before removal' : `result: ${rows.length} rows`}
        columns={['id']}
        colW={[160]}
        rows={rows.map((r) => [r[1]!])}
        rowKeys={rows.map((r) => `${r[0]}${r[1]}`)}
        highlightRows={tint}
        stagger={0.15}
        show={s >= 1 && s !== 4}
      />
      <Label x={RX + 180} y={TY + 125} anchor="start" size="sm" tone="muted" wrap={170} show={s === 1}>
        name from the first query
      </Label>
      <Label x={RX + 180} y={TY + 150} anchor="start" size="sm" tone="success" wrap={170} show={s === 2}>
        the two 1s became one
      </Label>
      <Label x={RX + 180} y={TY + 100} anchor="start" size="sm" tone="warning" wrap={170} show={s === 3}>
        UNION must compare every row to find these
      </Label>
      <Label x={790} y={300} size="sm" tone="muted" wrap={300} show={s === 2}>
        order not guaranteed: add ORDER BY if it matters
      </Label>

      <Label x={40} y={TY + 30} anchor="start" size="sm" mono weight={650} tone="danger" wrap={900} show={s === 4}>
        ERROR: each UNION query must have the same number of columns
      </Label>
      <Label x={40} y={TY + 100} anchor="start" size="sm" tone="muted" wrap={900} show={s === 4}>
        2 columns on top, 1 below: columns are matched by position, so the counts must agree
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Stack two results',
  steps: [
    { caption: 'Two questions, two small results: customers in Pune (ids 1 and 3), and customers who placed an order over 20 (ids 1 and 2). We want them as **one** list.' },
    { caption: '**`UNION ALL`** puts the second result under the first and keeps **every** row: 1, 3, 1, 2. The column takes its name, `id`, from the first query.', duration: 8000 },
    {
      caption: '**`UNION`** stacks them too, then **removes duplicate rows**. Customer 1 was in both lists, so only one copy stays: 3 rows. Without `ORDER BY`, the order is not guaranteed.',
      checkpoint: {
        prompt: 'The first query gives 1, 3 and the second gives 1, 2. How many rows does UNION return?',
        options: ['4', '3', '2'],
        answer: 1,
        explanation: 'UNION removes duplicate rows: 1, 3, 1, 2 becomes 1, 2, 3.',
      },
      duration: 9000,
    },
    { caption: 'That removal has a cost: `UNION` must compare all the rows, usually by sorting or hashing them, to spot duplicates. `UNION ALL` just appends, so it is cheaper. Use it unless you need duplicates removed.', duration: 10000 },
    { caption: 'Both need the **same number of columns**, with compatible types, matched **by position**. Two columns on top and one below is an error.', duration: 7500 },
    { caption: 'The interview line: **UNION ALL** appends the results and keeps every row; **UNION** also removes duplicate rows, which costs extra work. Both need the same number of compatible columns, matched by position.', duration: 10000 },
  ],
  Scene,
});
