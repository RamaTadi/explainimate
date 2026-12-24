'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: success = a row that survives / a paid order, danger = a row thrown away or a customer lost, warning = the half fix.
const query = (line5: string) => `SELECT c.name, COUNT(o.id) AS paid_orders
FROM customers AS c
LEFT JOIN orders AS o
  ON o.customer_id = c.id
${line5}
GROUP BY c.id, c.name
ORDER BY c.name;`;
const IN_WHERE = query("WHERE o.status = 'paid'");
const HALF_FIX = query("WHERE o.status = 'paid' OR o.status IS NULL");
const IN_ON = query("  AND o.status = 'paid'");

const CUSTOMERS = [[1, 'Ana'], [2, 'Ben'], [3, 'Cara']] as const;
const ORDERS = [[11, 1, 'paid'], [12, 1, 'paid'], [13, 1, 'refunded'], [14, 2, 'refunded']] as const;
type Row = readonly [name: string, id: number | null, status: string | null];
const JOINED: Row[] = [['Ana', 11, 'paid'], ['Ana', 12, 'paid'], ['Ana', 13, 'refunded'], ['Ben', 14, 'refunded'], ['Cara', null, null]];
const FIXED: Row[] = [['Ana', 11, 'paid'], ['Ana', 12, 'paid'], ['Ben', null, null], ['Cara', null, null]];

const TY = 392;
const RH = 52;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const X = 40;
const JW = [90, 90, 140];
const RX = 640;
const COUNT_X = RX + 95 + 14;
const TO_RESULT: Point[][] = [
  [[X + 125, rowY(0)], [COUNT_X + 10, rowY(0)]],
  [[X + 125, rowY(1)], [COUNT_X + 10, rowY(0)]],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const fixed = c.at(5);
  const joined = fixed ? FIXED : JOINED;
  const tint: Record<number, Tone> = {};
  if (s === 2) Object.assign(tint, { 0: 'success', 1: 'success', 2: 'danger', 3: 'danger', 4: 'danger' });
  if (s === 3) Object.assign(tint, { 0: 'success', 1: 'success', 4: 'success', 2: 'danger', 3: 'danger' });
  if (s === 4) tint[3] = 'danger';
  if (c.during(5, 6)) Object.assign(tint, { 0: 'success', 1: 'success' });
  /** Rows of the report per step: count, or null when the customer is missing. */
  const report: (number | null)[] = s === 2 ? [2, null, null] : c.during(3, 4) ? [2, null, 0] : [2, 0, 0];
  const showReport = c.during(2, 4) || c.at(6);

  return (
    <>
      <SceneTitle>Customers missing from the report</SceneTitle>
      <CodeBlock x={40} y={88} w={760} lineH={34} lang="sql" code={IN_WHERE} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 2: [5] })} highlightTone={s === 2 ? 'danger' : 'accent'} show={s <= 2} />
      <CodeBlock x={40} y={88} w={760} lineH={34} lang="sql" code={HALF_FIX} focus highlight={[5]} highlightTone="warning" show={c.during(3, 4)} />
      <CodeBlock x={40} y={88} w={760} lineH={34} lang="sql" code={IN_ON} focus highlight={c.pick<number[]>({ 0: [], 5: [4, 5], 6: [1], 7: [] })} show={fixed} />

      <Table label="customers c" columns={['id', 'name']} rows={CUSTOMERS} x={X} y={TY} rowH={RH} colW={[60, 95]} show={s === 0} />
      <Table label="orders o" columns={['id', 'customer_id', 'status']} rows={ORDERS} x={250} y={TY} rowH={RH} colW={[65, 145, 140]} show={s === 0} />
      <Label x={640} y={530} anchor="start" weight={650} tone="accent" wrap={320} show={s === 0}>
        Goal: paid orders per customer, zeros included
      </Label>

      <Table label={fixed ? 'after the join, with the new ON' : 'after the join'} columns={['c.name', 'o.id', 'o.status']} rows={joined} rowKeys={joined.map((r, i) => `${r[0]}${r[1] ?? 'none'}${fixed && i > 1 ? 'f' : ''}`)} x={X} y={TY} rowH={RH} colW={JW} highlightRows={tint} dimRows={s === 4 ? [0, 1, 2, 4] : []} show={c.at(1)} />
      <Label x={430} y={rowY(4)} anchor="start" size="sm" weight={650} tone="muted" wrap={500} show={s === 1} delay={0.8}>
        No orders: kept, with NULLs
      </Label>
      {JOINED.map((r, i) => {
        const pass = s === 2 ? i < 2 : i < 2 || i === 4;
        return (
          <Label key={`${i}${s}`} x={375} y={rowY(i)} anchor="start" size="sm" weight={650} tone={pass ? 'success' : 'danger'} show={c.during(2, 3)} delay={0.4 + i * 0.25}>
            {pass ? 'kept' : 'removed'}
          </Label>
        );
      })}
      <Label x={375} y={rowY(3)} anchor="start" size="sm" weight={650} tone="danger" wrap={250} show={s === 4} delay={0.4}>
        A match was found, so there is no NULL here
      </Label>
      <Label x={380} y={(rowY(2) + rowY(3)) / 2} anchor="start" size="sm" weight={650} tone="success" wrap={420} show={s === 5} delay={0.8}>
        No paid order matches, but both customers stay
      </Label>

      <Table label={s === 7 ? 'result' : 'report'} columns={['name', 'paid_orders']} rows={CUSTOMERS.map(() => ['', ''])} x={RX} y={TY} rowH={RH} colW={[95, 160]} show={showReport} />
      {CUSTOMERS.map(([, name], i) => {
        const n = report[i] ?? null;
        const key = `${name}${n}`;
        const delay = s === 2 ? 1.9 : s === 3 && i === 2 ? 1.9 : s === 6 ? (i === 0 ? 1.5 : 1.9) : 0;
        return (
          <g key={key}>
            <Label x={RX + 14} y={rowY(i)} anchor="start" size="sm" mono tone={n === null ? 'danger' : 'ink'} show={showReport} delay={delay}>
              {name}
            </Label>
            <Label x={COUNT_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={n === null ? 'danger' : 'success'} show={showReport} delay={delay}>
              {n === null ? 'missing' : String(n)}
            </Label>
          </g>
        );
      })}
      {s === 6 && TO_RESULT.map((p, i) => <Travel key={i} path={p} label={String(FIXED[i]![1])} tone="success" delay={0.3 + i * 0.15} duration={1} absorb />)}
      <Label x={RX} y={rowY(4)} anchor="start" size="sm" weight={650} tone="muted" wrap={320} show={s === 6} delay={2.2}>
        COUNT(*) would say 1 for Ben and Cara
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Count paid orders per customer, keeping customers with zero',
  steps: [
    { caption: 'We want the number of **paid** orders for every customer, zeros included. Ben has only a refunded order. Cara has no orders at all.' },
    { caption: 'The `LEFT JOIN` keeps every customer. Cara has no match, so the order columns are filled with NULL, which means no value.' },
    { caption: 'Then `WHERE` runs on the finished rows. A refunded order is not paid, and NULL is not paid either. Three rows are removed, and Ben and Cara vanish.', duration: 10500 },
    {
      caption: 'A popular quick fix also allows NULL. Cara comes back with 0. But look closely: **Ben is still missing**.',
      duration: 9000,
      checkpoint: {
        prompt: "We change the filter to `status = 'paid' OR status IS NULL`. Which customers are in the report now?",
        options: ['Ana, Ben and Cara', 'Ana and Cara', 'Only Ana'],
        answer: 1,
        explanation: 'Cara has a NULL row, so that row passes. Ben has a refunded order: not paid and not NULL.',
      },
    },
    { caption: 'Why? Ben does have an order, so the join found a match and never made a NULL row. The only row for Ben says refunded, and the filter removes it.', duration: 9500 },
    { caption: 'The real fix: move the test into `ON`. Now it only decides **which orders match**. Refunded orders do not match, but no customer is removed.', duration: 9500 },
    { caption: '`COUNT(o.id)` counts the matched orders and skips NULLs: 2 for Ana, 0 for Ben and 0 for Cara.' },
    { caption: 'Everyone is in the report. Say it as: *tests on the right table of a LEFT JOIN belong in ON, not in WHERE*.', duration: 7500 },
  ],
  Scene,
});
