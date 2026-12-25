'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: North info · South warning · the product with two orders accent · kept rows success · dropped rows and the mistake danger
 */

const CODE = 'totals = orders.groupby(\n    ["region", "product"], as_index=False\n)["revenue"].sum()\nranked = totals.sort_values(\n    ["region", "revenue"], ascending=[True, False])\ntop3 = ranked.groupby("region").head(3)';
type Row = [string, string, number];
const ORDERS: Row[] = [
  ['North', 'pen', 50],
  ['North', 'mug', 30],
  ['North', 'bag', 40],
  ['North', 'cap', 35],
  ['North', 'mug', 25],
  ['South', 'bag', 60],
  ['South', 'pen', 20],
];
const TOTALS: Row[] = [
  ['North', 'bag', 40],
  ['North', 'cap', 35],
  ['North', 'mug', 55],
  ['North', 'pen', 50],
  ['South', 'bag', 60],
  ['South', 'pen', 20],
];
const RANKED = [2, 3, 0, 1, 4, 5].map((k) => TOTALS[k] as Row);
const WRONG: Row[] = [
  ['North', 'pen', 50],
  ['North', 'bag', 40],
  ['North', 'cap', 35],
  ['South', 'bag', 60],
  ['South', 'pen', 20],
];
const COLS = ['region', 'product', 'revenue'];
const CW = [95, 110, 115];
const RH = 39;
const TY = 405;
const LX = 40;
const RX = 425;
const NX = 775;
const rowY = (i: number) => TY + RH * (i + 1.5);
const key = (r: Row) => `${r[0]}${r[1]}`;
const region = (r: Row): Tone => (r[0] === 'North' ? 'info' : 'warning');

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 7;
  const sorted = s >= 3;
  const filtered = s >= 6;
  const right = trap ? WRONG : filtered ? RANKED.filter((r) => r[1] !== 'cap') : sorted ? RANKED : TOTALS;
  const tint: Record<number, Tone> = {};
  right.forEach((r, i) => {
    if (s === 2 && r[1] === 'mug') tint[i] = 'accent';
    if (s === 3 || s === 4) tint[i] = region(r);
    if (s === 5) tint[i] = r[1] === 'cap' ? 'danger' : 'success';
    if (s === 6 || s === 8) tint[i] = 'success';
    if (trap && r[1] === 'cap') tint[i] = 'danger';
  });
  const left: Record<number, Tone> = {};
  ORDERS.forEach((r, i) => {
    if (s === 1) left[i] = r[1] === 'mug' ? 'accent' : region(r);
    if ((s === 2 || trap) && r[1] === 'mug') left[i] = 'accent';
  });
  const rank = [1, 2, 3, 4, 1, 2];
  const note = c.pick<[string, Tone]>({
    0: ['', 'muted'],
    1: ['mug in North has two orders', 'accent'],
    2: ['30 + 25 = 55', 'accent'],
    3: ['regions together, highest total first', 'muted'],
    4: ['place inside each region', 'muted'],
    5: ['head(3): the first 3 rows of each region', 'success'],
    6: ['South has only two products, so two rows', 'success'],
    7: ['mug is missing, cap is there: wrong', 'danger'],
    8: ['sum, sort, head(3)', 'success'],
  });

  return (
    <>
      <SceneTitle sub="highest total revenue first">Top 3 products per region</SceneTitle>
      <CodeBlock x={40} y={125} w={800} lineH={34} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [1, 2], 2: [3], 3: [4, 5], 5: [6], 7: [1, 2, 3], 8: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label="orders" columns={COLS} colW={CW} rowH={RH} x={LX} y={TY} rows={ORDERS} highlightRows={left} dimRows={s >= 3 && !trap ? ORDERS.map((_, i) => i) : []} />
      <Table
        key={trap ? 'wrong' : 'right'}
        label={trap ? 'without the sum' : filtered ? 'top3' : sorted ? 'ranked' : 'totals'}
        columns={COLS}
        colW={CW}
        rowH={RH}
        x={RX}
        y={TY}
        rows={right}
        rowKeys={right.map(key)}
        highlightRows={tint}
        show={s >= 2}
        delay={s === 2 ? 1.5 : 0}
      />
      {s === 2 && ORDERS.map((r, i) => (
        <Travel key={i} path={[[LX + 250, rowY(i)], [RX + 230, rowY(TOTALS.findIndex((t) => key(t) === key(r)))]]} label={String(r[2])} tone={r[1] === 'mug' ? 'accent' : region(r)} delay={0.4 + i * 0.08} duration={1.2} absorb />
      ))}
      {RANKED.map((r, i) => (
        <Label key={key(r)} x={RX + 345} y={rowY(i)} size="sm" mono weight={700} tone={s === 5 && i === 3 ? 'danger' : 'ink'} show={c.during(4, 5)} delay={s === 4 ? 0.4 + i * 0.35 : 0}>{String(rank[i])}</Label>
      ))}
      <Label key={`note${s}`} x={c.during(4, 5) ? NX + 25 : NX} y={530} anchor="start" size="sm" weight={650} tone={note[1]} wrap={c.during(4, 5) ? 185 : 210} show={s >= 1} delay={s === 2 ? 2 : 0.5}>
        {note[0]}
      </Label>
      <Label x={400} y={530} anchor="start" size="sm" tone="muted" wrap={420} show={s === 0}>Each row is one order. Which three products earn the most in each region?</Label>
    </>
  );
}

export default defineChapter({
  title: 'Add up, sort, take the first three',
  steps: [
    { caption: 'Seven orders. For each region we want the three products with the highest **total** revenue. The table is a pandas **DataFrame**: rows and named columns.' },
    { caption: 'One product can have several orders. `groupby` puts rows with the same region **and** product together. In the North, mug has two rows.' },
    { caption: '`.sum()` turns each group into one row. Mug becomes 30 + 25 = **55**. Seven orders become six totals.', duration: 8000 },
    { caption: '`sort_values` orders the rows: by region first, and inside a region by revenue from high to low. That is what `[True, False]` says.', duration: 9000 },
    { caption: 'Now a product\'s place is simply its position inside its region. The count starts again at 1 for the South.', duration: 7500 },
    {
      caption: '`groupby("region").head(3)` takes the **first three rows of each region**. Cap is fourth in the North, so it is out.',
      checkpoint: {
        prompt: 'What does `ranked.groupby("region").head(3)` return?',
        options: ['The first 3 rows of the table', 'The first 3 rows of each region', '3 regions'],
        answer: 1,
        explanation: 'After groupby, head(3) counts separately inside every group.',
      },
    },
    { caption: 'The result: mug, pen and bag for the North, bag and pen for the South. A region with fewer than three products just returns what it has.', duration: 9000 },
    { caption: 'A trap: ranking the **orders** without adding them up first. Mug\'s two orders, 30 and 25, each look small, so cap takes its place.', duration: 9000 },
    { caption: 'In the interview: **sum** per region and product, **sort**, then take the first three per region. Ask how ties should count: `head(3)` always stops at three rows.' },
  ],
  Scene,
});
