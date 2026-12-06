'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const ORDERS = [
  [101, '30.00'],
  [102, '12.50'],
  [103, '8.00'],
  [104, '45.00'],
] as const;

const COLS = [
  { key: 'del', x: 180, code: 'DELETE FROM orders\nWHERE amount < 20;', tone: 'accent' as Tone },
  { key: 'tru', x: 500, code: 'TRUNCATE orders;', tone: 'warning' as Tone },
  { key: 'drop', x: 820, code: 'DROP TABLE orders;', tone: 'danger' as Tone },
];
const TY = 340;
const RH = 46;

const COMPARE = [
  ['DELETE', 'chosen rows', 'yes', 'row by row', 'kept'],
  ['TRUNCATE', 'all rows', 'no', 'all at once', 'kept, empty'],
  ['DROP', 'table + rows', 'no', 'all at once', 'gone'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trio = s <= 4;
  const rowsFor = (i: number) => {
    if (i === 0) return s >= 1 ? ORDERS.filter((r) => Number(r[1]) >= 20) : [...ORDERS];
    if (i === 1) return s === 2 || s === 3 ? [] : [...ORDERS];
    return [...ORDERS];
  };
  const tableShown = (i: number) => i !== 2 || s < 3;
  return (
    <>
      <SceneTitle sub="some rows, all rows, or the whole table">DELETE vs TRUNCATE vs DROP</SceneTitle>

      {COLS.map((col, i) => {
        const rows = rowsFor(i);
        const active = (i === 0 && s === 1) || (i === 1 && (s === 2 || s === 4)) || (i === 2 && s === 3);
        const code = i === 1 && s === 4 ? 'BEGIN;\nTRUNCATE orders;\nROLLBACK;' : col.code;
        return (
          <g key={col.key}>
            <CodeBlock x={col.x - 155} y={150} w={310} lineH={40} lang="sql" code={code} lineNumbers={false} highlight={active ? (i === 1 && s === 4 ? [3] : [1]) : []} highlightTone={i === 1 && s === 4 ? 'success' : col.tone} show={trio} />
            <Table x={col.x - 95} y={TY} colW={[80, 110]} rowH={RH} columns={['id', 'amount']} rows={rows} rowKeys={rows.map((r) => r[0])} stagger={i === 0 ? 0.4 : 0} highlightRows={i === 1 && s === 4 ? { 0: 'success', 1: 'success', 2: 'success', 3: 'success' } : {}} label="orders" show={trio && tableShown(i)} />
            <Box x={col.x} y={TY + 100} w={200} h={200} dashed fill="none" tone="faint" label="(no table)" show={trio && i === 2 && s === 3} />
          </g>
        );
      })}

      <Label x={180} y={620} size="sm" tone="accent" wrap={300} show={s === 1}>
        tests WHERE on each row, removes matches one by one: DELETE 2
      </Label>
      <Label x={500} y={620} size="sm" tone="warning" wrap={300} show={s === 2}>
        all rows at once, no WHERE; the empty table stays
      </Label>
      <Label x={820} y={620} size="sm" tone="danger" wrap={300} show={s === 3}>
        the table itself is gone: name, columns, rows
      </Label>
      <Label x={500} y={610} size="sm" tone="success" wrap={320} show={s === 4}>
        ROLLBACK: all 4 orders are back
      </Label>
      <Label x={500} y={695} size="sm" tone="muted" wrap={900} show={s === 4}>
        in PostgreSQL DELETE, TRUNCATE and DROP all roll back; some other databases cannot undo TRUNCATE
      </Label>

      <Table x={70} y={230} colW={[150, 210, 100, 180, 200]} rowH={64} columns={['command', 'removes', 'WHERE?', 'works', 'table after']} rows={COMPARE} rowKeys={COMPARE.map((r) => r[0]!)} highlightRows={{ 0: 'accent', 1: 'warning', 2: 'danger' }} label="the difference" show={s >= 5} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={900} show={s === 5}>
        row by row is why DELETE is slow on a huge table; TRUNCATE swaps in fresh empty storage
      </Label>
      <Label x={500} y={560} size="sm" weight={650} tone="accent" wrap={900} show={s === 6}>
        some rows: DELETE · empty but keep: TRUNCATE · get rid of it: DROP
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Some rows, all rows, or the table',
  steps: [
    { caption: 'Three commands remove data from `orders`. They differ in **how much** goes and **how** it goes.' },
    { caption: '**`DELETE`** works row by row. It tests the `WHERE` on each row and removes each match separately, so it can remove just **some** rows. It reports `DELETE 2`.', duration: 8000 },
    { caption: '**`TRUNCATE`** removes **all** rows in one action and accepts no `WHERE`. Instead of visiting rows, it swaps in fresh, empty storage, so it is fast however big the table is. The empty table stays.', duration: 9500 },
    { caption: '**`DROP TABLE`** removes the table itself: its name, its columns and its rows. A later query on `orders` fails because there is nothing to query.', duration: 8000 },
    {
      caption: 'A transaction groups statements: `BEGIN` starts it, `ROLLBACK` undoes everything since. In PostgreSQL even `TRUNCATE` is undone: all four orders come back.',
      duration: 9500,
      checkpoint: {
        prompt: 'In PostgreSQL: BEGIN; TRUNCATE orders; ROLLBACK; How many rows does orders have afterwards?',
        options: ['0: TRUNCATE cannot be rolled back', '4: the rows come back', 'An error: ROLLBACK is not allowed after TRUNCATE'],
        answer: 1,
        explanation: 'In PostgreSQL, TRUNCATE (and DROP) are transactional, so ROLLBACK undoes them. Some other databases make TRUNCATE permanent immediately.',
      },
    },
    { caption: 'Side by side: `DELETE` removes chosen rows one by one; `TRUNCATE` removes all rows at once and keeps the empty table; `DROP` removes the table. Row by row is why `DELETE` is slow on a huge table.', duration: 9500 },
    { caption: 'Interview line: remove **some** rows with `DELETE ... WHERE`; empty a table you keep using with `TRUNCATE`; get rid of the table with `DROP`. In PostgreSQL all three roll back inside a transaction; after `COMMIT`, only a backup helps.', duration: 10000 },
  ],
  Scene,
});
