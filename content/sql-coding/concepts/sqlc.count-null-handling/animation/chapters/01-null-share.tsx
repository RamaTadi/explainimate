'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: success = a sold item (has a price), muted = NULL, accent = the value being computed, danger = the trap.
const QUERY = `SELECT COUNT(*) AS listed,
  COUNT(sale_price) AS sold,
  ROUND(AVG(sale_price), 2) AS avg_price,
  ROUND(100.0 * COUNT(sale_price)
    / COUNT(*), 1) AS sold_pct,
  ROUND(100.0 * (COUNT(*) - COUNT(sale_price))
    / COUNT(*), 1) AS unsold_pct
FROM listings;`;

const PRICES = [20, null, 40, 30, null] as const;
const SOLD = [0, 2, 3];
const RESULT = [
  ['listed', '5'],
  ['sold', '3'],
  ['avg_price', '30.00'],
  ['sold_pct', '60.0'],
  ['unsold_pct', '40.0'],
] as const;

const TX = 40;
const TY = 400;
const RH = 46;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const T_END = TX + 230;
const RX = 420;
const VX = RX + 170;
const WHY = [
  'every row',
  'rows with a price',
  '(20 + 40 + 30) / 3',
  '100.0 * 3 / 5',
  '100.0 * (5 - 3) / 5',
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tint: Record<number, Tone> = {};
  PRICES.forEach((p, i) => {
    if (s === 1) tint[i] = 'accent';
    if (c.during(2, 3) && p !== null) tint[i] = 'success';
  });
  /** Pills that fly from the listings into the result cell of this step. */
  const pills = s === 1 ? [0, 1, 2, 3, 4] : c.during(2, 3) ? SOLD : [];
  const path = (i: number): Point[] => [[T_END - 40, rowY(i)], [VX + 25, rowY(s - 1)]];
  const done = 0.4 + pills.length * 0.25 + 0.9;

  return (
    <>
      <SceneTitle>Sold or unsold? Counting with NULLs</SceneTitle>
      <CodeBlock x={40} y={90} w={730} lineH={30} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [1], 2: [2], 3: [3], 4: [4, 5], 5: [6, 7], 6: [4], 7: [] })} />

      <Table label="listings" columns={['id', 'sale_price']} rows={PRICES.map((p, i) => [i + 1, p])} x={TX} y={TY} rowH={RH} colW={[70, 160]} highlightRows={tint} dimRows={c.during(2, 3) ? [1, 4] : []} />

      <Table label="result, one value per line" columns={['column', 'value']} rows={RESULT.map((r) => [r[0], ''])} x={RX} y={TY} rowH={RH} colW={[170, 120]} highlightRows={c.during(1, 5) ? { [s - 1]: 'accent' } : {}} show={s >= 1 && s !== 6} />
      {RESULT.map((r, i) => (
        <Label key={r[0]} x={VX + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} show={s >= i + 1 && s !== 6} delay={s === i + 1 ? (s <= 3 ? done : 0.7) : 0}>
          {r[1]}
        </Label>
      ))}
      {WHY.map((w, i) => (
        <Label key={w} x={RX + 310} y={rowY(i)} anchor="start" size="xs" tone="accent" weight={600} show={s === i + 1} delay={0.2}>
          {w}
        </Label>
      ))}
      {pills.map((i, n) => (
        <Travel key={`${s}-${i}`} path={path(i)} label={s === 3 ? String(PRICES[i]) : '+1'} tone={s === 1 ? 'accent' : 'success'} delay={0.4 + n * 0.25} duration={0.9} absorb />
      ))}

      <Label x={RX} y={rowY(2)} anchor="start" wrap={540} tone="muted" show={s === 0}>
        NULL means the item has no sale price yet: it is unsold
      </Label>
      <Label x={RX} y={rowY(0)} anchor="start" mono tone="danger" weight={650} show={s === 6}>
        {'3 / 5         = 0'}
      </Label>
      <Label x={RX} y={rowY(1)} anchor="start" mono tone="danger" weight={650} show={s === 6} delay={0.6}>
        {'0 * 100       = 0'}
      </Label>
      <Label x={RX} y={rowY(3)} anchor="start" mono tone="success" weight={650} show={s === 6} delay={1.4}>
        {'100.0 * 3 / 5 = 60.0'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Count rows, count prices, divide',
  steps: [
    { caption: 'Five items are listed for sale. A price of **NULL** ("no value") means the item is still unsold. We want the counts, the average price, and the sold and unsold share.' },
    { caption: '`COUNT(*)` counts **rows**. It does not look at the price, so every item adds one: **5** listed.' },
    {
      caption: '`COUNT(sale_price)` counts only rows where the price is **not NULL**. Two rows are skipped, so **3** items are sold.',
      duration: 8000,
      checkpoint: {
        prompt: 'Two of the five prices are NULL. What does `COUNT(sale_price)` return?',
        options: ['5', '3', 'NULL'],
        answer: 1,
        explanation: 'COUNT of a column skips NULLs, so only the three rows with a price are counted.',
      },
    },
    { caption: '`AVG(sale_price)` skips NULLs too. It adds the three prices and divides by **3**, not by 5: 90 / 3 = **30**.' },
    { caption: 'The sold share divides one count by the other: 3 of 5 items is **60 percent**.' },
    { caption: 'Unsold items are all rows minus the sold ones. 5 - 3 = 2, and 2 of 5 is **40 percent**.' },
    { caption: 'Why `100.0` at the start? Both counts are whole numbers, and PostgreSQL drops the fraction when it divides them. `3 / 5` gives **0**, and it stays 0.', duration: 10000 },
    { caption: 'The full answer comes from one pass over the table. Say it as: *star counts rows, a column counts values, and their ratio is the share*.' },
  ],
  Scene,
});
