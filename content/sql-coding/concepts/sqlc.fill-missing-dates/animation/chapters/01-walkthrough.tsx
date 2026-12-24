'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = generated dates, warning = stores, success = real sales, accent = filled zeros, danger = a missing row.
const QUERY = `SELECT d.day::date, st.name AS store,
  COALESCE(SUM(s.amount), 0) AS sales
FROM generate_series(DATE '2026-03-01',
  DATE '2026-03-03', INTERVAL '1 day') AS d(day)
CROSS JOIN stores AS st
LEFT JOIN sales AS s
  ON s.day = d.day AND s.store = st.name
GROUP BY d.day, st.name
ORDER BY d.day, st.name;`;

const DAYS = ['2026-03-01', '2026-03-02', '2026-03-03'] as const;
const STORES = ['North', 'South'] as const;
const SALES = [
  ['2026-03-01', 'North', 40],
  ['2026-03-01', 'South', 25],
  ['2026-03-03', 'North', 30],
  ['2026-03-03', 'North', 15],
] as const;
const GRID = DAYS.flatMap((d) => STORES.map((st) => ({ day: d, store: st, sum: SALES.filter((r) => r[0] === d && r[1] === st).reduce((a, r) => a + r[2], 0) })));
const GRID_OF = SALES.map((r) => GRID.findIndex((g) => g.day === r[0] && g.store === r[1]));

const TY = 402;
const RH = 38;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const X = 25;
const LX = 425;
const STORE_Y = 602;
const storeRowY = (i: number) => STORE_Y + RH * (i + 1) + RH / 2;
const GX = 640;
const SUM_X = GX + 255 + 14;
const DAY_PATHS: Point[][] = GRID.map((g, i) => [[LX + 80, rowY(DAYS.indexOf(g.day))], [GX + 75, rowY(i)]]);
const STORE_PATHS: Point[][] = GRID.map((g, i) => [[LX + 45, storeRowY(STORES.indexOf(g.store))], [GX + 210, rowY(i)]]);
const SALE_PATHS: Point[][] = SALES.map((_, i) => [[X + 290, rowY(i)], [SUM_X + 16, rowY(GRID_OF[i]!)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 5;
  const last = s === 6;
  const tint: Record<number, Tone> = {};
  if (s === 3) GRID.forEach((g, i) => g.sum > 0 && (tint[i] = 'success'));
  if (s === 4) GRID.forEach((g, i) => g.sum === 0 && (tint[i] = 'accent'));
  if (trap) (tint[2] = 'danger'), (tint[3] = 'danger'), (tint[5] = 'danger');

  return (
    <>
      <SceneTitle>Every store on every date</SceneTitle>
      <CodeBlock x={25} y={80} w={790} lineH={28} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 2: [5], 3: [6, 7, 8], 4: [2], 5: [5], 6: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label="sales" columns={['day', 'store', 'amount']} rows={SALES} x={X} y={TY} rowH={RH} colW={[165, 90, 100]} dimRows={s === 1 || s === 2 ? [0, 1, 2, 3] : []} />
      <Label x={450} y={510} anchor="start" weight={650} tone="accent" wrap={500} show={s === 0}>
        March 2 has no rows at all, and South sold nothing on March 3
      </Label>

      <Table label="d" columns={['day']} rows={DAYS.map((d) => [d])} x={LX} y={TY} rowH={RH} colW={[165]} highlightRows={c.during(1, 2) ? { 0: 'info', 1: 'info', 2: 'info' } : {}} show={c.during(1, 5)} stagger={s === 1 ? 0.35 : 0.05} />
      <Table label="stores st" columns={['name']} rows={STORES.map((x) => [x])} x={LX} y={STORE_Y} rowH={RH} colW={[120]} highlightRows={s === 2 ? { 0: 'warning', 1: 'warning' } : {}} dimRows={trap ? [0, 1] : []} show={c.during(2, 5)} />
      <Label x={GX} y={510} anchor="start" size="sm" weight={650} tone="info" wrap={320} show={s === 1} delay={1.4}>
        One row per date, even for the empty March 2
      </Label>

      <Table label={last ? 'result' : 'dates x stores'} columns={['day', 'store', 'sales']} rows={GRID.map(() => ['', '', ''])} x={GX} y={TY} rowH={RH} colW={[165, 90, 85]} highlightRows={tint} show={c.at(2)} />
      {GRID.map((g, i) => {
        const has = g.sum > 0;
        return (
          <g key={`${g.day}${g.store}`}>
            <Label x={GX + 14} y={rowY(i)} anchor="start" size="sm" mono show={c.at(2)} delay={s === 2 ? 1.4 : 0}>
              {g.day}
            </Label>
            <Label x={GX + 179} y={rowY(i)} anchor="start" size="sm" mono show={c.at(2)} delay={s === 2 ? 1.7 : 0}>
              {g.store}
            </Label>
            <Label key={has ? 'v' : s === 3 ? 'null' : 'zero'} x={SUM_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={has ? 'success' : s === 3 ? 'faint' : 'accent'} show={c.at(3)} delay={s === 3 ? 1.6 : s === 4 && !has ? 0.5 : 0}>
              {has ? String(g.sum) : s === 3 ? 'NULL' : '0'}
            </Label>
          </g>
        );
      })}
      {s === 2 && GRID.map((g, i) => <Travel key={`d${i}`} path={DAY_PATHS[i]!} label={g.day.slice(5)} tone="info" delay={0.3} duration={1} absorb />)}
      {s === 2 && GRID.map((g, i) => <Travel key={`s${i}`} path={STORE_PATHS[i]!} label={g.store} tone="warning" delay={0.6} duration={1} absorb />)}
      {s === 3 && SALES.map((r, i) => <Travel key={i} path={SALE_PATHS[i]!} label={String(r[2])} tone="success" delay={0.3 + (i === 3 ? 0.25 : 0)} duration={1.1} absorb />)}

      <Label x={GX} y={705} anchor="start" size="sm" weight={650} tone="warning" show={s === 2} delay={1.9}>
        3 dates x 2 stores = 6 rows
      </Label>
      <Label x={GX} y={705} anchor="start" size="sm" weight={650} tone="success" show={s === 3} delay={1.8}>
        30 + 15 = 45 on March 3
      </Label>
      <Label x={GX} y={705} anchor="start" size="sm" weight={650} tone="accent" show={s === 4} delay={0.8}>
        COALESCE: NULL becomes 0
      </Label>
      <Label x={X} y={665} anchor="start" size="sm" weight={650} tone="danger" wrap={370} show={trap} delay={0.5}>
        Filling only the dates loses these: March 2 has no store name, and South on March 3 is gone
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Daily sales per store, with 0 for empty days',
  steps: [
    { caption: 'The report must show both stores on all three dates. But when nothing was sold, the table simply has **no row**, and `GROUP BY` cannot invent one.' },
    { caption: 'So build the full list yourself. `generate_series` makes one row per date, from March 1 to March 3.' },
    { caption: '`CROSS JOIN` pairs **every date with every store**. Three dates times two stores gives six rows: the skeleton of the report.' },
    { caption: 'Now the `LEFT JOIN` attaches the real sales. Pairs without a sale stay in the list, and their sum is NULL, which means no value.' },
    { caption: '`COALESCE(..., 0)` replaces each NULL with 0. Now the empty days are visible.' },
    {
      caption: 'The step people forget is the `CROSS JOIN`. With dates only, March 2 appears once without a store, and South on March 3 never appears, because that date does have sales.',
      duration: 11500,
      checkpoint: {
        prompt: 'Suppose we generate only the dates and skip the stores. Is South on March 3 in the report?',
        options: ['Yes, with 0', 'No, it is missing'],
        answer: 1,
        explanation: 'March 3 finds a match, North, so the join is satisfied. Nothing tells the query that South should be there too.',
      },
    },
    { caption: 'Six rows, no gaps. Say it as: *build every combination first, left join the facts, then turn NULL into 0*.', duration: 7500 },
  ],
  Scene,
});
