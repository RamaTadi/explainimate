'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: info = the earlier amount, success = a step up, danger = a step down or a wrong answer, accent = the row at work.
const QUERY = `WITH steps AS (
  SELECT customer,
    amount - LAG(amount) OVER (
      PARTITION BY customer ORDER BY ordered_on, id) AS diff
  FROM orders
)
SELECT customer FROM steps
GROUP BY customer
HAVING MIN(diff) > 0;`;
const TRAP = QUERY.replace('GROUP BY customer\nHAVING MIN(diff) > 0;', 'WHERE diff > 0\nGROUP BY customer;');

const ROWS = [
  ['Ana', '2026-01-03', 20, 'NULL'],
  ['Ana', '2026-02-10', 35, '15'],
  ['Ana', '2026-03-01', 60, '25'],
  ['Ben', '2026-01-05', 50, 'NULL'],
  ['Ben', '2026-02-12', 40, '-10'],
  ['Ben', '2026-03-15', 70, '30'],
  ['Cara', '2026-02-20', 90, 'NULL'],
] as const;
const STORED = [0, 3, 1, 4, 6, 2, 5];
const GROUPS = [
  { name: 'Ana', min: '15', from: 1, rows: [0, 1, 2] },
  { name: 'Ben', min: '-10', from: 4, rows: [3, 4, 5] },
  { name: 'Cara', min: 'NULL', from: 6, rows: [6] },
] as const;

const TX = 24;
const TY = 412;
const RH = 38;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const AMT_X = TX + 110 + 164 + 32;
const DIFF_X = TX + 110 + 164 + 96 + 14;
const GX = 590;
const GH = 46;
const gY = (i: number) => TY + GH * (i + 1) + GH / 2;
const diffTone = (d: string): Tone => (d === 'NULL' ? 'faint' : d.startsWith('-') ? 'danger' : 'success');

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const final = s === 7;
  const order = s === 0 ? STORED : [0, 1, 2, 3, 4, 5, 6];
  const tint: Record<number, Tone> = {};
  if (s === 1) order.forEach((r, i) => (tint[i] = r < 3 ? 'info' : r < 6 ? 'warning' : 'success'));
  if (s === 2) [0, 1, 2].forEach((i) => (tint[i] = 'accent'));
  if (s === 3) [3, 4, 5, 6].forEach((i) => (tint[i] = 'accent'));
  if (trap) [1, 2, 5].forEach((i) => (tint[i] = 'success'));
  const hops = s === 2 ? [[0, 1], [1, 2]] : s === 3 ? [[3, 4], [4, 5]] : [];
  const firstStep = (i: number) => (i < 3 ? 2 : 3);
  const diffDelay = (i: number) => (s !== firstStep(i) ? 0 : ([0.4, 1.9, 3, 0.4, 1.9, 3, 0.4][i] ?? 0));

  return (
    <>
      <SceneTitle>{trap ? 'The trap: filtering the steps with WHERE' : 'Did every order go up?'}</SceneTitle>
      <CodeBlock x={24} y={86} w={946} lineH={29} lang="sql" code={trap ? TRAP : QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [4], 2: [3, 4], 4: [8, 9], 5: [9], 6: [8], 7: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table
        label={s === 0 || final ? 'orders' : 'steps'}
        columns={s === 0 || final ? ['customer', 'ordered_on', 'amount'] : ['customer', 'ordered_on', 'amount', 'diff']}
        rows={order.map((r) => (s === 0 || final ? ROWS[r]!.slice(0, 3) : [...ROWS[r]!.slice(0, 3), '']))}
        rowKeys={order}
        x={TX}
        y={TY}
        rowH={RH}
        colW={s === 0 || final ? [110, 164, 96] : [110, 164, 96, 90]}
        highlightRows={tint}
        dimRows={trap ? [0, 3, 4, 6] : final ? [0, 1, 2, 3, 4, 5, 6] : []}
      />
      {ROWS.map((r, i) => (
        <Label key={`d${i}`} x={DIFF_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={diffTone(r[3])} show={s >= firstStep(i) && !final} delay={diffDelay(i)} opacity={trap && ![1, 2, 5].includes(i) ? 0.3 : 1}>
          {r[3]}
        </Label>
      ))}
      {hops.map(([a, b], n) => (
        <Travel key={`${s}h${n}`} path={[[AMT_X, rowY(a!)], [DIFF_X + 20, rowY(b!)]]} label={String(ROWS[a!]![2])} tone="info" delay={0.7 + n * 1.1} duration={1.1} absorb />
      ))}

      <Table
        key={trap ? 'trap' : final ? 'res' : 'grp'}
        label={trap ? 'wrong result' : final ? 'result' : 'one row per customer'}
        columns={trap || final ? ['customer'] : ['customer', 'MIN(diff)']}
        rows={trap ? [['Ana'], ['Ben']] : final ? [['Ana']] : GROUPS.map((g) => [g.name, ''])}
        x={GX}
        y={TY}
        rowH={GH}
        colW={trap || final ? [140] : [140, 140]}
        highlightRows={s === 5 ? { 0: 'success', 1: 'danger', 2: 'danger' } : trap ? { 1: 'danger' } : final ? { 0: 'success' } : {}}
        show={s >= 4}
        delay={trap ? 1 : 0}
      />
      {GROUPS.map((g, i) => (
        <Label key={`m${g.name}`} x={GX + 154} y={gY(i)} anchor="start" size="sm" mono weight={700} tone={diffTone(g.min)} show={c.during(4, 5)} delay={s === 4 ? 1.7 + i * 0.4 : 0}>
          {g.min}
        </Label>
      ))}
      {s === 4 &&
        GROUPS.map((g, i) => <Travel key={`g${g.name}`} path={[[DIFF_X + 20, rowY(g.from)], [GX + 180, gY(i)]]} label={g.min} tone={g.min === 'NULL' ? 'muted' : diffTone(g.min)} delay={0.6 + i * 0.4} duration={1.1} absorb />)}

      <Label key={`n${s}`} x={s === 0 ? 440 : c.during(1, 3) ? 540 : GX} y={c.during(0, 3) ? 540 : 670} anchor="start" weight={650} tone={trap ? 'danger' : final ? 'success' : 'accent'} wrap={s === 0 ? 520 : 390} delay={s === 2 || s === 3 ? 3.2 : s === 4 ? 2.8 : trap ? 1.6 : 0.3}>
        {c.pick<string>({
          0: 'Whose amounts only ever went up?',
          1: 'One group per customer, oldest order first',
          2: 'Ana: +15, then +25',
          3: 'Ben: -10, then +30.\nCara: only one order.',
          4: 'The smallest step tells us about all the steps',
          5: 'Ben had a drop. For Cara there is no step to check.',
          6: 'Ben’s drop was filtered out, so nobody sees it',
          7: 'Only Ana went up every time',
        })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find customers whose every order was bigger than the last',
  steps: [
    { caption: 'Seven orders from three customers. Whose order amount went **up every single time**?' },
    { caption: 'First, one group per customer, sorted by date. Now each order stands right under the one before it.' },
    { caption: '`LAG(amount)` reads the amount from the row before. Subtract it to get the step. Ana goes from 20 to 35 to 60: steps of **15** and **25**.', duration: 9500 },
    { caption: 'Ben goes down by 10 and then up by 30. A first order has no row before it, so its step is `NULL`, which means "no value".', duration: 9000 },
    { caption: 'Now one row per customer with the **smallest** step. If the smallest step is above 0, all the steps are above 0. `MIN` skips `NULL` values.', duration: 9500 },
    { caption: '`HAVING` tests each group. Ana’s 15 passes and Ben’s -10 fails. Cara has only `NULL`, and `NULL > 0` is not true, so Cara is left out too.', duration: 9500 },
    {
      caption: 'Do not move the test into `WHERE`. It removes the row with -10 **before** the groups are made. Only Ben’s step of 30 is left, and Ben looks fine.',
      duration: 10500,
      checkpoint: {
        prompt: 'We replace the `HAVING` line with `WHERE diff > 0` before the grouping. Who is in the result?',
        options: ['Only Ana', 'Ana and Ben', 'Nobody'],
        answer: 1,
        explanation: 'Ben still has one row with a positive step, 30. The row that shows the drop is gone.',
      },
    },
    { caption: 'Say it as: *I calculate each step with LAG, and keep the customers whose smallest step is above zero*.', duration: 8000 },
  ],
  Scene,
});
