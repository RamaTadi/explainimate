'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: ink = detail rows, info = product subtotals, accent = grand total, danger = the NULL that is hard to tell apart.
const PLAIN = `SELECT product, region, SUM(amount) AS total
FROM sales
GROUP BY ROLLUP (product, region);`;
const QUERY = `SELECT
  CASE WHEN GROUPING(product) = 1 THEN 'All products'
    ELSE product END AS product,
  CASE WHEN GROUPING(region) = 1 THEN 'All regions'
    ELSE region END AS region,
  SUM(amount) AS total
FROM sales
GROUP BY ROLLUP (product, region)
ORDER BY GROUPING(product), 1, GROUPING(region), 2;`;

const SALES = [
  ['Pen', 'East', 10],
  ['Pen', 'East', 5],
  ['Pen', 'West', 20],
  ['Book', 'East', 30],
  ['Book', 'West', 40],
  ['Book', null, 25],
] as const;
/** Final order. level 0 = detail, 1 = product subtotal, 2 = grand total. */
const RESULT = [
  { p: 'Book', r: 'East', total: 30, level: 0 },
  { p: 'Book', r: 'West', total: 40, level: 0 },
  { p: 'Book', r: null, total: 25, level: 0 },
  { p: 'Book', r: 'All regions', total: 95, level: 1 },
  { p: 'Pen', r: 'East', total: 15, level: 0 },
  { p: 'Pen', r: 'West', total: 20, level: 0 },
  { p: 'Pen', r: 'All regions', total: 35, level: 1 },
  { p: 'All products', r: 'All regions', total: 130, level: 2 },
] as const;
const LEVEL_TONE: Tone[] = ['ink', 'info', 'accent'];

const RH = 37;
const TY = 398;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const RX = 370;
const COLW = [200, 185, 85];
const TOTAL_X = RX + 385 + 14;
/** sale row → detail row */
const DETAIL_OF = [4, 4, 5, 0, 1, 2] as const;
const TO_DETAIL: Point[][] = DETAIL_OF.map((r, i) => [[262, rowY(i)], [TOTAL_X + 16, rowY(r)]]);
const TO_SUB: readonly (readonly [number, number])[] = [[0, 3], [1, 3], [2, 3], [4, 6], [5, 6]];
const SUB_PATHS: Point[][] = TO_SUB.map(([a, b]) => [[TOTAL_X + 16, rowY(a)], [900, rowY(a)], [900, rowY(b)], [TOTAL_X + 16, rowY(b)]]);
const GRAND_PATHS: Point[][] = [3, 6].map((a) => [[TOTAL_X + 16, rowY(a)], [900, rowY(a)], [900, rowY(7)], [TOTAL_X + 16, rowY(7)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const labelled = c.at(6);
  const tint: Record<number, Tone> = {};
  if (s === 2) Object.assign(tint, { 3: 'info', 6: 'info' });
  if (s === 3) tint[7] = 'accent';
  if (s === 4) Object.assign(tint, { 2: 'danger', 3: 'danger' });
  if (c.at(5)) Object.assign(tint, { 3: 'info', 6: 'info', 7: 'accent' });

  return (
    <>
      <SceneTitle>Subtotals and a grand total</SceneTitle>
      <CodeBlock x={30} y={92} w={790} lang="sql" lineH={40} code={PLAIN} focus highlight={c.pick<number[]>({ 0: [], 1: [1, 3], 2: [3], 4: [] })} show={!c.at(5)} />
      <CodeBlock x={30} y={80} w={850} lang="sql" lineH={27} code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 5: [4, 5], 6: [2, 3, 4, 5], 7: [9] })} show={c.at(5)} />

      <Table label="sales" columns={['product', 'region', 'amount']} rows={SALES} x={20} y={TY} rowH={RH} colW={[95, 105, 100]} />
      <Label x={400} y={500} anchor="start" weight={650} tone="accent" wrap={520} show={s === 0}>
        Goal: details, a subtotal per product, and one grand total
      </Label>

      <Table label={s === 7 ? 'result' : 'groups'} columns={['product', 'region', 'total']} rows={RESULT.map(() => ['', '', ''])} x={RX} y={TY} rowH={RH} colW={COLW} highlightRows={tint} show={c.at(1)} />
      {RESULT.map((r, i) => {
        const first = r.level + 1;
        const delay = s === first ? (r.level === 0 ? 1.6 : 1.9) : 0;
        const tone = LEVEL_TONE[r.level]!;
        const nullP = r.level === 2 && !labelled;
        const nullR = r.r === null || (r.level > 0 && !labelled);
        const relabel = labelled && r.level > 0;
        return (
          <g key={i}>
            <Label key={`p${relabel}`} x={RX + 14} y={rowY(i)} anchor="start" size="sm" mono tone={nullP ? 'faint' : tone} show={c.at(first)} delay={s === 6 && r.level === 2 ? 0.8 : delay}>
              {nullP ? 'NULL' : r.p}
            </Label>
            <Label key={`r${relabel}`} x={RX + 214} y={rowY(i)} anchor="start" size="sm" mono tone={s === 4 && (i === 2 || i === 3) ? 'danger' : nullR ? 'faint' : tone} show={c.at(first)} delay={s === 6 && relabel ? 0.5 : delay}>
              {nullR ? 'NULL' : r.r!}
            </Label>
            <Label x={TOTAL_X} y={rowY(i)} anchor="start" size="sm" mono weight={r.level > 0 ? 700 : 500} tone={tone} show={c.at(first)} delay={delay}>
              {String(r.total)}
            </Label>
            <Label x={905} y={rowY(i)} size="sm" mono weight={700} tone={r.level > 0 ? 'info' : 'faint'} show={c.during(5, 6)} delay={s === 5 ? 0.4 + i * 0.12 : 0}>
              {r.level > 0 ? '1' : '0'}
            </Label>
          </g>
        );
      })}
      <Label x={905} y={TY + 4} size="xs" mono tone="info" show={c.during(5, 6)}>
        {'GROUPING\n(region)'}
      </Label>

      {s === 1 && SALES.map((r, i) => <Travel key={i} path={TO_DETAIL[i]!} label={String(r[2])} tone="ink" delay={0.4 + i * 0.1} duration={1} absorb />)}
      {s === 2 && TO_SUB.map(([a], i) => <Travel key={i} path={SUB_PATHS[i]!} label={String(RESULT[a]!.total)} tone="info" delay={0.3 + (i % 3) * 0.2} duration={1.2} absorb />)}
      {s === 3 && [3, 6].map((a, i) => <Travel key={a} path={GRAND_PATHS[i]!} label={String(RESULT[a]!.total)} tone="accent" delay={0.4} duration={1.4} absorb />)}

      <Label x={20} y={702} anchor="start" size="sm" weight={650} tone="danger" wrap={330} show={s === 4} delay={0.5}>
        Unknown region, or all regions together?
      </Label>
      <Label x={20} y={702} anchor="start" size="sm" weight={650} tone="info" wrap={330} show={s === 5} delay={1.6}>
        1 = added up by ROLLUP
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Show sales with subtotals and a grand total',
  steps: [
    { caption: 'Six sales. We want a total per product and region, a subtotal per product, and one grand total. The last sale has **no region recorded**.' },
    { caption: '`ROLLUP (product, region)` first groups by **both** columns. The two Pen sales in East add up to 15.' },
    { caption: 'Then it drops the last column and groups by product only. That adds one **subtotal** row per product: 95 and 35. Their region is NULL, meaning no value.', duration: 9500 },
    { caption: 'Finally it drops product too. Everything is one group: the **grand total**, 130.' },
    { caption: 'Now a problem. Two Book rows have a NULL region: 25 is the sale with a missing region, 95 is the subtotal. They look the same.' },
    {
      caption: '`GROUPING(region)` tells them apart. It returns 1 when `ROLLUP` added the regions together, and 0 for an ordinary group, even if its region is missing.',
      duration: 10500,
      checkpoint: {
        prompt: "Suppose we label with `COALESCE(region, 'All regions')`. What happens to the Book sale of 25?",
        options: ['It keeps an empty region', 'It is also called All regions', 'It disappears'],
        answer: 1,
        explanation: 'COALESCE replaces every NULL, so the sale with a missing region gets the subtotal label too.',
      },
    },
    { caption: 'So `CASE` writes a label only where `GROUPING` is 1. The missing region stays NULL, and the totals are named clearly.' },
    { caption: 'Sorting by `GROUPING` puts every total after its details. Say it as: *ROLLUP builds the totals, GROUPING labels them*.', duration: 7500 },
  ],
  Scene,
});
