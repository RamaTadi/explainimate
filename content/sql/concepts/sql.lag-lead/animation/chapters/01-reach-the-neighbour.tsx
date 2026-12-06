'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// orders by date: [id, customer_id, ordered_on, amount]
const ORD = [
  [101, 1, '2026-01-05', '30.00'],
  [102, 3, '2026-01-07', '12.50'],
  [103, 1, '2026-02-11', '8.00'],
  [104, 2, '2026-02-14', '45.00'],
] as const;
const PREV = [null, '30.00', '12.50', '8.00'];
const CHANGE = [null, '-17.50', '-4.50', '37.00'];
const NEXT = ['12.50', '8.00', '45.00', null];
// partitioned by customer: 101, 103 (customer 1), 104 (2), 102 (3)
const BY_CUST = [0, 2, 3, 1].map((i) => ORD[i]!);
const DAYS = [null, 37, null, null];

const CODE: Record<number, string> = {
  0: 'SELECT id, ordered_on, amount\nFROM orders\nORDER BY ordered_on;',
  1: 'SELECT id, ordered_on, amount,\n       LAG(amount) OVER (ORDER BY ordered_on) AS prev\nFROM orders;',
  2: 'SELECT id, ordered_on, amount,\n       LAG(amount) OVER (ORDER BY ordered_on) AS prev,\n       amount - LAG(amount) OVER (ORDER BY ordered_on)\n         AS change\nFROM orders;',
  3: 'SELECT id, ordered_on, amount,\n       LEAD(amount) OVER (ORDER BY ordered_on) AS next\nFROM orders;',
  4: 'SELECT id, customer_id, ordered_on,\n       ordered_on - LAG(ordered_on) OVER (\n           PARTITION BY customer_id ORDER BY ordered_on\n       ) AS days_since\nFROM orders;',
};
const HL: Record<number, number[]> = { 0: [], 1: [2], 2: [3, 4], 3: [2], 4: [2, 3, 4], 5: [2, 3, 4] };

const TX = 40;
const TY = 390;
const RH = 52;
const rowC = (i: number) => TY + RH * (i + 1) + RH / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const part = s >= 4;
  const base = part ? BY_CUST : ORD;

  let cols: string[];
  let widths: number[];
  let rows: (string | number | null)[][];
  if (part) {
    cols = ['id', 'customer_id', 'ordered_on', 'days_since'];
    widths = [80, 150, 170, 150];
    rows = base.map((o, i) => [o[0], o[1], o[2], DAYS[i]!]);
  } else {
    cols = ['id', 'ordered_on', 'amount'];
    widths = [80, 160, 130];
    rows = base.map((o) => [o[0], o[2], o[3]]);
    if (s === 1 || s === 2) {
      cols.push('prev');
      widths.push(100);
      rows = rows.map((r, i) => [...r, PREV[i]!]);
    }
    if (s === 2) {
      cols.push('change');
      widths.push(110);
      rows = rows.map((r, i) => [...r, CHANGE[i]!]);
    }
    if (s === 3) {
      cols.push('next');
      widths.push(100);
      rows = rows.map((r, i) => [...r, NEXT[i]!]);
    }
  }
  const colX = (k: number) => TX + widths.slice(0, k).reduce((a, b) => a + b, 0);
  const tint: Record<number, Tone> = {};
  if (s === 1 || s === 2) tint[0] = 'muted';
  if (s === 2) tint[3] = 'success';
  if (s === 3) tint[3] = 'muted';
  if (part) {
    tint[0] = 'accent';
    tint[1] = 'accent';
    tint[2] = 'info';
    tint[3] = 'success';
  }
  const colTone: Record<number, Tone> = {};
  if (s >= 1) colTone[cols.length - 1] = 'accent';
  if (s === 2) colTone[3] = 'accent';
  const NX = colX(cols.length) + 30;

  return (
    <>
      <SceneTitle sub="read a value from the previous or next row">LAG and LEAD</SceneTitle>

      <CodeBlock key={s >= 4 ? 4 : s} x={40} y={140} w={920} lineH={34} lang="sql" code={CODE[Math.min(s, 4)]!} highlight={HL[s] ?? []} />

      <Table key={cols.join()} x={TX} y={TY} rowH={RH} label="result (temporary)" columns={cols} colW={widths} rows={rows} rowKeys={base.map((o) => o[0])} highlightRows={tint} highlightCols={colTone} />

      {/* LAG: reach one row up */}
      {[1, 2, 3].map((i) => (
        <Arrow key={`lag${i}`} from={[colX(2) + 92, rowC(i - 1)]} to={[colX(3) + 6, rowC(i) - 4]} bend={-0.25} tone="accent" show={s === 1} delay={0.4 + i * 0.3} />
      ))}
      {/* LEAD: reach one row down */}
      {[0, 1, 2].map((i) => (
        <Arrow key={`lead${i}`} from={[colX(2) + 92, rowC(i + 1)]} to={[colX(3) + 6, rowC(i) + 4]} bend={0.25} tone="accent" show={s === 3} delay={0.4 + i * 0.3} />
      ))}
      {/* partition: 101 -> 103 */}
      <Arrow from={[colX(3) - 6, rowC(0)]} to={[colX(3) + 10, rowC(1) - 4]} bend={-0.3} tone="accent" show={s === 4} delay={0.6} />

      <Label x={540} y={rowC(0) - 70} anchor="start" size="sm" tone="muted" wrap={420} show={s === 0}>
        goal: compare each order with the one before it
      </Label>
      <Label x={NX} y={rowC(0)} anchor="start" size="sm" tone="warning" weight={620} wrap={960 - NX} show={s === 1} delay={0.3}>
        no previous row: NULL
      </Label>
      <Label x={NX} y={rowC(2)} anchor="start" size="sm" tone="accent" weight={620} wrap={960 - NX} show={s === 1} delay={1.2}>
        each row reaches one row up
      </Label>
      <Label x={NX} y={rowC(1)} anchor="start" size="sm" tone="muted" wrap={960 - NX} show={s === 2} delay={0.5}>
        amount minus prev
      </Label>
      <Label x={NX} y={rowC(3)} anchor="start" size="sm" tone="success" weight={620} wrap={960 - NX} show={s === 2} delay={0.8}>
        45.00 - 8.00 = 37.00
      </Label>
      <Label x={NX} y={rowC(1)} anchor="start" size="sm" tone="accent" weight={620} wrap={960 - NX} show={s === 3} delay={1.2}>
        each row reaches one row down
      </Label>
      <Label x={NX} y={rowC(3)} anchor="start" size="sm" tone="warning" weight={620} wrap={960 - NX} show={s === 3} delay={0.3}>
        no next row: NULL
      </Label>
      <Label x={40} y={TY + RH * 5 + 55} anchor="start" size="sm" tone="muted" wrap={920} show={s === 4} delay={0.9}>
        each customer&apos;s first order gets NULL: LAG never crosses into another partition
      </Label>
      <Label x={40} y={TY + RH * 5 + 40} anchor="start" size="sm" mono tone="success" wrap={900} show={s === 5}>
        LAG(amount, 1, 0): one row back, 0 if there is none
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Reach the previous or next row',
  steps: [
    { caption: 'The four orders, lined up by date. Goal: compare each order with **the one before it**. A plain query only sees one row at a time.', duration: 7000 },
    { caption: '**`LAG(amount) OVER (ORDER BY ordered_on)`** lets each row **reach one row up** and copy that row\'s amount beside its own. The first row has nothing above it, so it gets **NULL**.', duration: 10000 },
    {
      caption: 'Now ordinary arithmetic compares neighbours: **`amount - LAG(amount)`** is the change since the previous order. The first row\'s change is NULL too, because anything minus NULL is NULL.',
      duration: 10000,
      checkpoint: {
        prompt: 'Order 104 is 45.00 and the order before it is 8.00. What is change on order 104?',
        options: ['37.00', '-37.00', 'NULL'],
        answer: 0,
        explanation: 'LAG(amount) on 104 reads the previous row, 8.00, so 45.00 - 8.00 = 37.00. Only the first row, which has no previous row, gets NULL.',
      },
    },
    { caption: '**`LEAD`** is the mirror image: each row **reaches one row down** for the next value. Now the **last** row is the one with NULL.', duration: 8000 },
    { caption: 'Add **`PARTITION BY customer_id`** and the reach stays inside each customer. Customer 1\'s second order is **37 days** after the first; every customer\'s first order gets NULL.', duration: 10000 },
    { caption: 'A default replaces the NULL: `LAG(amount, 1, 0)`. Interview line: LAG reads the **previous** row and LEAD the **next**, in the OVER order; edges are NULL and partitions are never crossed.', duration: 10000 },
  ],
  Scene,
});
