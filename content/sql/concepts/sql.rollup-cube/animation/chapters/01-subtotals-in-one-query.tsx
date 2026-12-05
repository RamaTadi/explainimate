'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

type R = { key: string; region: string | null; product: string | null; total: number; kind: 'detail' | 'region' | 'product' | 'grand' };
const D = (region: string, product: string, total: number): R => ({ key: `${region}-${product}`, region, product, total, kind: 'detail' });
const NP = D('North', 'Pens', 10);
const NB = D('North', 'Books', 20);
const SP = D('South', 'Pens', 30);
const SB = D('South', 'Books', 40);
const N_SUB: R = { key: 'North-all', region: 'North', product: null, total: 30, kind: 'region' };
const S_SUB: R = { key: 'South-all', region: 'South', product: null, total: 70, kind: 'region' };
const P_SUB: R = { key: 'all-Pens', region: null, product: 'Pens', total: 40, kind: 'product' };
const B_SUB: R = { key: 'all-Books', region: null, product: 'Books', total: 60, kind: 'product' };
const GRAND: R = { key: 'all-all', region: null, product: null, total: 100, kind: 'grand' };

const KIND_TONE: Record<R['kind'], Tone | undefined> = { detail: undefined, region: 'info', product: 'success', grand: 'accent' };

const Q_PLAIN = 'SELECT region, product, SUM(amount) AS total\nFROM sales\nGROUP BY region, product;';
const Q_ROLLUP = 'SELECT region, product, SUM(amount) AS total\nFROM sales\nGROUP BY ROLLUP (region, product);';
const Q_CUBE = 'SELECT region, product, SUM(amount) AS total\nFROM sales\nGROUP BY CUBE (region, product);';
const Q_SETS = 'SELECT region, product, SUM(amount) AS total\nFROM sales\nGROUP BY GROUPING SETS ((region, product), (region), ());';

const TX = 40;
const TY = 318;
const RH = 40;
const SX = 560;

const SETS: { text: string; tone: Tone; from: number; note: string }[] = [
  { text: '(region, product)', tone: 'muted' as Tone, from: 4, note: 'detail rows' },
  { text: '(region)', tone: 'info', from: 4, note: 'region subtotals' },
  { text: '()', tone: 'accent', from: 4, note: 'grand total' },
  { text: '(product)', tone: 'success', from: 5, note: 'product subtotals: CUBE only' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = c.pick<R[]>({
    0: [NP, NB, SP, SB],
    2: [NP, NB, N_SUB, SP, SB, S_SUB],
    3: [NP, NB, N_SUB, SP, SB, S_SUB, GRAND],
    5: [NP, NB, N_SUB, SP, SB, S_SUB, P_SUB, B_SUB, GRAND],
    6: [NP, NB, N_SUB, SP, SB, S_SUB, GRAND],
  });
  const code = c.pick<string>({ 0: Q_PLAIN, 1: Q_ROLLUP, 5: Q_CUBE, 6: Q_SETS, 7: Q_ROLLUP });
  const tint: Record<number, Tone> = {};
  rows.forEach((r, i) => {
    const t = KIND_TONE[r.kind];
    if (t) tint[i] = t;
  });
  return (
    <>
      <SceneTitle sub="several levels of totals from one GROUP BY">ROLLUP and CUBE</SceneTitle>

      <CodeBlock x={TX} y={130} w={920} lineH={38} lang="sql" code={code} highlight={s >= 1 && s !== 7 ? [3] : []} />

      <Table
        columns={['region', 'product', 'total']}
        rows={rows.map((r) => [r.region, r.product, r.total])}
        rowKeys={rows.map((r) => r.key)}
        x={TX}
        y={TY}
        rowH={RH}
        colW={[140, 140, 100]}
        label={`result: ${rows.length} rows`}
        highlightRows={tint}
      />

      <Label x={SX} y={TY + 80} anchor="start" size="sm" tone="muted" wrap={400} show={s === 0}>
        plain GROUP BY: one row per (region, product), no totals
      </Label>
      <Label x={SX} y={TY + 80} anchor="start" size="sm" tone="muted" wrap={400} show={s === 1}>
        ROLLUP groups again and again, dropping one column at a time from the right
      </Label>
      <Label x={SX} y={TY + 80} anchor="start" size="sm" weight={650} tone="info" wrap={400} show={s === 2}>
        grouped by region only: NULL product means &quot;all products&quot;
      </Label>
      <Label x={SX} y={TY + 80} anchor="start" size="sm" weight={650} tone="accent" wrap={400} show={s === 3}>
        grouped by nothing: the grand total over everything
      </Label>

      {/* grouping sets */}
      <Label x={SX} y={TY - 22} anchor="start" size="xs" mono tone="faint" show={c.at(4)}>
        grouping levels
      </Label>
      {SETS.map((g, i) => (
        <g key={g.text}>
          <Label x={SX} y={TY + 25 + i * 70} anchor="start" size="sm" mono weight={650} tone={g.tone} show={c.at(g.from) && !(s === 6 && i === 3)} delay={s === g.from ? i * 0.25 : 0}>
            {g.text}
          </Label>
          <Label x={SX} y={TY + 55 + i * 70} anchor="start" size="xs" tone="muted" show={c.at(g.from) && !(s === 6 && i === 3)} delay={s === g.from ? i * 0.25 : 0}>
            {g.note}
          </Label>
        </g>
      ))}
      <Label x={SX} y={TY + 330} anchor="start" size="sm" tone="muted" wrap={410} show={s === 6}>
        GROUPING(product) = 1 marks a NULL that means &quot;all&quot;, not a real NULL
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Subtotals and totals in one query',
  steps: [
    { caption: 'A plain `GROUP BY region, product` gives four rows. But the report also wants a **subtotal per region** and a **grand total**.' },
    { caption: 'Swap in `GROUP BY ROLLUP (region, product)`. ROLLUP groups the same rows **several times**, dropping one column at a time from the right.' },
    { caption: 'Level two groups by `region` alone: a **subtotal** row per region. The rolled-up column shows **NULL**, which here means "all products".' },
    {
      caption: 'Level three groups by nothing: one **grand total**, NULL in both columns. Seven rows from one query instead of three queries glued with UNION ALL.',
      duration: 8000,
      checkpoint: {
        prompt: 'ROLLUP (region, product) on 2 regions × 2 products. How many rows in total?',
        options: ['5', '7', '9'],
        answer: 1,
        explanation: '4 detail rows + 2 region subtotals + 1 grand total = 7.',
      },
    },
    { caption: 'Each level is a **grouping set**: (region, product), then (region), then () for the grand total. ROLLUP is shorthand for that list, a hierarchy like year then month.' },
    { caption: '`CUBE` uses **every combination**, so it also adds (product): Pens 40 and Books 60 across all regions. Nine rows.', duration: 7000 },
    { caption: '`GROUPING SETS` lets you list exactly the levels you want. And if the data has real NULLs, `GROUPING(col)` tells a subtotal\'s NULL apart from a real one.', duration: 8000 },
    { caption: 'The interview line: ROLLUP adds subtotals and a grand total level by level from the right, CUBE adds every combination, and both are shorthand for **GROUPING SETS**. NULL marks the totalled column.' },
  ],
  Scene,
});
