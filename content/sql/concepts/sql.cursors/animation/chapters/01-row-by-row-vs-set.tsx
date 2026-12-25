'use client';
import { CodeBlock, Counter, Label, Pointer, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const DECLARE = 'BEGIN;\nDECLARE cur CURSOR FOR\n  SELECT id, amount\n  FROM orders\n  ORDER BY id;';
const LOOP = 'FETCH NEXT FROM cur;\n-- if amount < 20:\nUPDATE orders\nSET amount = amount * 0.9\nWHERE CURRENT OF cur;\n-- repeat until no row';
const SET = 'UPDATE orders\nSET amount = amount * 0.9\nWHERE amount < 20;';
const BATCH = 'DECLARE big CURSOR FOR\n  SELECT * FROM orders;\nFETCH 1000 FROM big;\nFETCH 1000 FROM big;\n-- ... until no rows';

const TX = 690;
const TY = 200;
const RH = 48;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = s <= 1 ? DECLARE : s <= 4 ? LOOP : s === 5 ? SET : BATCH;
  const hl = c.pick<number[]>({ 0: [], 1: [2], 2: [1], 3: [1, 3, 4, 5], 4: [6], 5: [1, 2, 3], 6: [3, 4] });
  const a102 = s >= 3 ? '11.25' : '12.50';
  const a103 = s >= 4 ? '7.20' : '8.00';
  const rows = [
    [101, '30.00'],
    [102, a102],
    [103, a103],
    [104, '45.00'],
  ];
  const hlRows: Record<number, Tone> = s === 2 ? { 0: 'muted' } : s === 3 ? { 1: 'success' } : s === 4 ? { 2: 'success' } : s === 5 ? { 1: 'success', 2: 'success' } : {};
  // cursor position: before row 0 on DECLARE, then on the fetched row, then past the end
  const ptr = s === 1 ? TY + RH : s === 2 ? rowY(0) : s === 3 ? rowY(1) : rowY(3) + RH * 0.75;
  const count = s <= 0 ? 0 : s === 1 ? 1 : s === 2 ? 2 : s === 3 ? 4 : 8;
  return (
    <>
      <SceneTitle sub="fetching rows one at a time vs one statement for all">Cursors and set-based thinking</SceneTitle>

      <CodeBlock x={40} y={150} w={520} lineH={40} lang="sql" code={code} highlight={hl} show={true} />

      <Table x={TX} y={TY} colW={[90, 130]} rowH={RH} columns={['id', 'amount']} rows={rows} rowKeys={[101, 102, 103, 104]} highlightRows={hlRows} label="orders (stored table)" show={s <= 5} />
      <Pointer x={TX - 10} y={ptr} dir="right" label="cur" show={s >= 1 && s <= 4} />

      <Label x={40} y={480} anchor="start" size="sm" tone="accent" weight={650} show={s === 0}>
        job: 10% off every order under 20
      </Label>
      <Label x={40} y={480} anchor="start" size="sm" tone="muted" wrap={540} show={s === 2}>
        101 is 30.00, not under 20: nothing to change
      </Label>
      <Label x={40} y={480} anchor="start" size="sm" tone="muted" wrap={540} show={s === 4}>
        …103 fetched and updated, 104 fetched, one more fetch finds no row
      </Label>

      <Counter x={320} y={600} value={s === 5 ? 1 : count} tone={s === 5 ? 'success' : s === 4 ? 'warning' : 'ink'} label={s === 5 ? 'STATEMENTS: SET-BASED' : 'STATEMENTS: ROW BY ROW'} show={s >= 1 && s <= 5} />
      <Label x={830} y={570} size="sm" tone="warning" wrap={300} show={s === 4}>
        4 rows → 8 statements. A million rows → millions.
      </Label>
      <Label x={830} y={570} size="sm" tone="success" wrap={300} show={s === 5}>
        UPDATE 2: both rows in one pass
      </Label>

      <Label x={40} y={420} anchor="start" size="sm" tone="ink" wrap={900} show={s === 6}>
        The right job for a cursor: reading a result too big to hold at once, in batches, so the app never loads it all.
      </Label>
      <Label x={40} y={520} anchor="start" size="sm" tone="accent" weight={650} wrap={900} show={s === 6}>
        Read in chunks with a cursor; change rows with one set-based statement.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Row by row vs one statement',
  steps: [
    { caption: 'The job: give 10% off every order under 20. There are two ways to think about it: **row by row**, or as **one set** of rows.', duration: 7000 },
    {
      caption: 'A **cursor** is a bookmark into a query\'s result. `DECLARE` creates it, positioned just before the first row. (In PostgreSQL it lives inside a transaction, hence `BEGIN`.)',
      duration: 9000,
    },
    { caption: '`FETCH NEXT` moves the bookmark one row forward and returns that row. Order 101 is 30.00, so nothing changes.', duration: 7500 },
    { caption: 'Next fetch: 102 is 12.50. `UPDATE ... WHERE CURRENT OF cur` changes the row the cursor is on, to 11.25. That is two more statements.', duration: 8500 },
    {
      caption: 'Keep going until a fetch finds no row. Four orders took **eight** statements. A million orders take millions, and from an application each one is a trip over the network.',
      duration: 9500,
    },
    {
      caption: '**Set-based**: describe *which* rows should change and let the database do them all at once. One `UPDATE ... WHERE amount < 20`, same result.',
      duration: 9000,
      checkpoint: {
        prompt: 'The cursor loop needed 8 statements for 4 orders. How many statements does the set-based version need?',
        options: ['1', '2, one per changed row', '4, one per order'],
        answer: 0,
        explanation: 'UPDATE orders SET amount = amount * 0.9 WHERE amount < 20; changes both matching rows in a single statement.',
      },
    },
    {
      caption: 'Interview line: a cursor fetches rows one at a time. Do not loop over rows to change them; write one set-based statement. Keep cursors for **reading** a very large result in batches.',
      duration: 10000,
    },
  ],
  Scene,
});
