'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = orders of last quarter, warning = orders of this month, muted = orders in neither period, success = kept, danger = dropped or wrong.
const QUERY = `SELECT customer
FROM orders
GROUP BY customer
HAVING COUNT(*) FILTER (
    WHERE ordered_on >= '2026-01-01'
      AND ordered_on <  '2026-04-01') >= 2
   AND COUNT(*) FILTER (
    WHERE ordered_on >= '2026-05-01') = 0;`;
const WRONG = `SELECT customer
FROM orders
WHERE ordered_on >= '2026-01-01'
  AND ordered_on <  '2026-04-01'
GROUP BY customer
HAVING COUNT(*) >= 2;`;

const TX = 36;
const TY = 408;
const RH = 38;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const GX = 366;
const GH = 58;
const GW = [122, 180, 84, 84, 72, 72];
const colMid = (i: number) => GX + GW.slice(0, i).reduce((a, b) => a + b, 0) + GW[i]! / 2;
const groupY = (g: number) => TY + GH * (g + 1) + GH / 2;

/** [customer, date, group row, x of the chip, tone]. */
const ORDERS: (readonly [string, string, number, number, Tone])[] = [
  ['Ana', '2026-01-10', 0, colMid(1) - 42, 'info'],
  ['Ben', '2026-02-03', 1, colMid(1) - 42, 'info'],
  ['Ben', '2026-02-20', 1, colMid(1) + 42, 'info'],
  ['Ana', '2026-03-05', 0, colMid(1) + 42, 'info'],
  ['Cy', '2026-03-12', 2, colMid(1) - 42, 'info'],
  ['Ana', '2026-04-20', 0, colMid(2), 'muted'],
  ['Ben', '2026-05-04', 1, colMid(3), 'warning'],
];
const QUARTER = [2, 2, 1];
const MONTH = [0, 1, 0];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 5;
  const tint: Record<number, Tone> = s === 4 ? { 0: 'success', 1: 'danger', 2: 'danger' } : trap ? { 0: 'success', 1: 'danger' } : s === 6 ? { 0: 'success' } : {};
  const outside = [5, 6];

  return (
    <>
      <SceneTitle>Bought last quarter, gone quiet in May</SceneTitle>
      <CodeBlock x={36} y={86} w={690} lineH={32} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3], 2: [4, 5, 6], 3: [7, 8], 4: [4, 5, 6, 7, 8], 6: [1] })} show={!trap} />
      <CodeBlock x={36} y={86} w={690} lineH={32} lang="sql" code={WRONG} title="wrong: filter first" focus highlight={[3, 4]} highlightTone="danger" show={trap} />

      <Label x={748} y={125} anchor="start" size="sm" mono tone="muted">
        today: 15 May
      </Label>
      <Label key={s} x={748} y={250} anchor="start" size="sm" weight={650} tone={trap ? 'danger' : s === 4 || s === 6 ? 'success' : s === 3 ? 'warning' : 'accent'} wrap={230} delay={0.4}>
        {c.pick<string>({
          0: 'Goal: at least 2 orders from January to March, and none in May',
          1: 'One row per customer, each order under its period',
          2: 'First count: only January to March',
          3: 'Second count: only from 1 May on',
          4: 'First count: 2 or more. Second count: 0.',
          5: 'Ben’s May order is already gone',
          6: 'Result: Ana',
        })}
      </Label>

      <Table label="orders" columns={['customer', 'ordered_on']} rows={ORDERS.map((o) => [o[0], o[1]])} x={TX} y={TY} rowH={RH} colW={[122, 175]} dimRows={trap ? outside : []} highlightRows={trap ? { 5: 'danger', 6: 'danger' } : {}} />

      <Table
        label="one group per customer"
        columns={['customer', 'Jan–Mar', 'Apr', 'May', '1st', '2nd']}
        rows={['Ana', 'Ben', 'Cy'].map((n) => [n, '', '', '', '', ''])}
        x={GX}
        y={TY}
        rowH={GH}
        colW={GW}
        highlightRows={tint}
        highlightCols={s === 2 ? { 1: 'info', 4: 'info' } : s === 3 ? { 3: 'warning', 5: 'warning' } : {}}
        dimRows={s === 6 ? [1, 2] : trap ? [2] : []}
        show={s >= 1}
      />
      {ORDERS.map((o, i) => (
        <Travel
          key={o[1]}
          path={[[TX + 200, rowY(i)], [o[3], groupY(o[2])]] as Point[]}
          label={Number(o[1].slice(8)) + ' ' + ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May'][Number(o[1].slice(5, 7))]!}
          size="xs"
          w={79}
          h={34}
          tone={o[4]}
          delay={s === 1 ? 0.3 + i * 0.3 : 0}
          duration={s === 1 ? 0.9 : 0.01}
          show={s >= 1 && !(trap && outside.includes(i))}
        />
      ))}
      {QUARTER.map((n, g) => (
        <Label key={`q${g}`} x={colMid(4)} y={groupY(g)} mono weight={700} tone="info" show={s >= 2} delay={s === 2 ? 0.5 + g * 0.4 : 0} opacity={(s === 6 && g > 0) || (trap && g === 2) ? 0.3 : 1}>
          {String(n)}
        </Label>
      ))}
      {MONTH.map((n, g) => (
        <Label key={`m${g}`} x={colMid(5)} y={groupY(g)} mono weight={700} tone="warning" show={s >= 3 && !trap} delay={s === 3 ? 0.5 + g * 0.4 : 0} opacity={s === 6 && g > 0 ? 0.3 : 1}>
          {String(n)}
        </Label>
      ))}
      <Label x={colMid(5)} y={groupY(1)} mono weight={700} tone="danger" show={trap} delay={0.6}>
        ?
      </Label>
      <Label key={`v${s}`} x={GX} y={685} anchor="start" size="sm" weight={650} tone={trap ? 'danger' : 'ink'} show={s === 4 || trap} delay={1}>
        {trap ? 'This query returns Ana and Ben' : 'Ana: 2 and 0. Ben: 2 and 1. Cy: 1 and 0.'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find customers who ordered twice last quarter but not this month',
  steps: [
    { caption: 'Today is 15 May. Who ordered **at least twice last quarter**, January to March, but has **not ordered this month**?' },
    { caption: '`GROUP BY customer` collects all orders of one customer. Each group still holds orders from **every** period.', duration: 8000 },
    { caption: '`FILTER` lets a count look at only some rows of the group. The first count takes January to March: Ana 2, Ben 2, Cy 1.', duration: 8500 },
    { caption: 'The second count looks at the **same groups** again, but only from 1 May on. Ben has one order there. Ana’s April order is in neither count.', duration: 9000 },
    { caption: '`HAVING` tests each group. Ana passes both tests. Ben fails because of the May order, and Cy has only one order last quarter.', duration: 8500 },
    {
      caption: 'The common mistake is to filter the quarter in `WHERE`. It runs **before** the groups are made, so Ben’s May order is already gone and Ben is returned by mistake.',
      duration: 10500,
      checkpoint: {
        prompt: 'What if `WHERE` keeps only January to March, and `HAVING COUNT(*) >= 2` follows? Who is returned?',
        options: ['Only Ana', 'Ana and Ben', 'Nobody'],
        answer: 1,
        explanation: 'Both have two orders in that quarter, and the May order that rules Ben out is no longer there.',
      },
    },
    { caption: 'The answer is Ana. Say it as: *group by customer, count each period separately, and test both counts in HAVING*.', duration: 8000 },
  ],
  Scene,
});
