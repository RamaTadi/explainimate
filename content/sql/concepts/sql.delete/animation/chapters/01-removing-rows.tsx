'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const ORDERS = [
  [101, 1, '30.00', '2026-01-05'],
  [102, 3, '12.50', '2026-01-07'],
  [103, 1, '8.00', '2026-02-11'],
  [104, 2, '45.00', '2026-02-14'],
] as const;
const SMALL = [1, 2];

const Q_WHERE = 'DELETE FROM orders\nWHERE amount < 20;';
const Q_ALL = 'DELETE FROM orders;';
const Q_CHECK = 'SELECT *\nFROM orders\nWHERE amount < 20;';

const TX = 40;
const TY = 400;
const RH = 52;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = c.pick<(typeof ORDERS)[number][]>({
    0: [...ORDERS],
    2: ORDERS.filter((_, i) => !SMALL.includes(i)),
    4: [],
    6: [...ORDERS],
  });
  const hl: Record<number, Tone> = {};
  if (s === 1) SMALL.forEach((i) => (hl[i] = 'danger'));
  if (s === 6) SMALL.forEach((i) => (hl[i] = 'accent'));
  const code = c.pick<string>({ 0: Q_WHERE, 4: Q_ALL, 6: Q_CHECK });
  return (
    <>
      <SceneTitle sub="WHERE picks the rows; whole rows are removed">DELETE</SceneTitle>

      <CodeBlock x={40} y={150} w={480} lang="sql" code={code} highlight={c.pick<number[]>({ 0: [], 1: [2], 3: [], 4: [1], 6: [3] })} highlightTone={s === 4 || s === 5 ? 'danger' : 'accent'} title="query" />
      <Table x={TX} y={TY} colW={[80, 150, 110, 160]} rowH={RH} columns={['id', 'customer_id', 'amount', 'ordered_on']} rows={rows} rowKeys={rows.map((r) => r[0])} highlightRows={hl} highlightCols={s === 1 ? { 2: 'accent' } : {}} dimRows={s === 6 ? [0, 3] : []} stagger={0.35} label={s === 6 ? 'orders (before deleting)' : 'orders (stored table)'} />

      {/* step 1: WHERE on every row */}
      {ORDERS.map((r, i) => (
        <Label key={r[0]} x={TX + 520} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone={SMALL.includes(i) ? 'danger' : 'faint'} show={s === 1} delay={0.2 + i * 0.25}>
          {SMALL.includes(i) ? `${r[2]} < 20  TRUE` : `${r[2]} < 20  FALSE`}
        </Label>
      ))}

      <Label x={560} y={190} anchor="start" size="sm" mono weight={650} tone="danger" show={s === 2 || s === 3}>
        DELETE 2
      </Label>
      <Label x={560} y={240} anchor="start" size="sm" tone="muted" wrap={400} show={s === 2}>
        102 and 103 are removed, one row at a time
      </Label>
      <Label x={560} y={250} anchor="start" size="sm" tone="warning" wrap={400} show={s === 3}>
        no column list: DELETE always removes the whole row
      </Label>
      <Label x={560} y={335} anchor="start" size="sm" mono tone="muted" wrap={420} show={s === 3}>
        clear one value: UPDATE ... SET amount = NULL
      </Label>

      <Label x={560} y={190} anchor="start" size="sm" mono weight={650} tone="danger" show={s === 4 || s === 5}>
        DELETE 2
      </Label>
      <Label x={560} y={240} anchor="start" size="sm" tone="danger" wrap={400} show={s === 4}>
        no WHERE: every remaining row matches
      </Label>
      <Label x={TX + 520} y={TY + RH / 2} anchor="start" size="sm" tone="success" wrap={400} show={s === 5}>
        ← the table and its columns are still here
      </Label>
      <Label x={TX} y={TY + RH + 40} anchor="start" size="sm" mono tone="muted" show={s === 5}>
        SELECT * FROM orders;  -- 0 rows
      </Label>
      <Label x={TX} y={TY + RH + 100} anchor="start" size="sm" tone="muted" wrap={800} show={s === 5}>
        removing the table itself is DROP TABLE, a different command
      </Label>

      <Label x={560} y={190} anchor="start" size="sm" weight={650} tone="success" wrap={400} show={s === 6}>
        look first: these 2 rows are the ones to go
      </Label>
      <Label x={560} y={290} anchor="start" size="sm" tone="accent" wrap={400} show={s === 6}>
        then swap SELECT * for DELETE, same WHERE, same count
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Removing whole rows',
  steps: [
    { caption: '**`DELETE`** removes rows from a table. This one removes the orders `WHERE amount < 20`.' },
    { caption: 'The `WHERE` is tested on **every row**, exactly as in a `SELECT`. Orders 102 and 103 give TRUE.', duration: 7000 },
    { caption: 'Each matching row is removed, one at a time, and PostgreSQL reports **`DELETE 2`**. The other rows stay as they were.', duration: 7000 },
    { caption: '`DELETE` has no column list: it always removes **whole rows**. To clear a single value, you change the row instead, with an `UPDATE` that sets it to NULL.', duration: 8000 },
    {
      caption: 'Now `DELETE FROM orders;` with **no `WHERE`**. There is no filter, so every row matches and every row is removed, with no warning.',
      duration: 8000,
      checkpoint: {
        prompt: 'DELETE FROM orders; has no WHERE. What is left afterwards?',
        options: ['Nothing changes: PostgreSQL requires a WHERE', 'An empty orders table: its columns still exist', 'No orders table at all'],
        answer: 1,
        explanation: 'Every row is removed, but DELETE only removes rows. The table, its columns and types stay; removing the table is DROP TABLE.',
      },
    },
    { caption: 'What is left is an **empty table**. Its name, columns and types still exist, so a `SELECT` returns zero rows and new rows can be inserted. Removing the table itself is `DROP TABLE`.', duration: 8500 },
    { caption: 'The safe habit: run the same `WHERE` as a `SELECT` first, look at the rows, then turn it into the `DELETE` and check the count matches. Interview line: `DELETE` removes the **whole rows** that match `WHERE`; without `WHERE`, all of them.', duration: 10000 },
  ],
  Scene,
});
