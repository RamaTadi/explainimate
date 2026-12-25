'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = Desk, success = Lamp, accent = the value being moved or computed, warning = no earlier year, danger = the trap.
const query = (hundred: string) => `SELECT product, year, spend, prev,
  ROUND(${hundred}, 1) AS yoy_pct
FROM (
  SELECT product, year, spend, LAG(spend) OVER (
    PARTITION BY product ORDER BY year) AS prev
  FROM yearly_spend
) AS t
ORDER BY product, year;`;
const GOOD = query('100.0 * (spend - prev) / prev');
const BAD = query('(spend - prev) / prev * 100');

type Row = readonly [product: string, year: number, spend: number, prev: number | null, pct: string];
const ROWS: Row[] = [
  ['Desk', 2023, 200, null, 'NULL'],
  ['Desk', 2024, 250, 200, '25.0'],
  ['Desk', 2025, 300, 250, '20.0'],
  ['Lamp', 2024, 400, null, 'NULL'],
  ['Lamp', 2025, 300, 400, '-25.0'],
];

const TX = 40;
const TY = 415;
const RH = 48;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const COLS = [100, 80, 90, 90, 120];
const SPEND_X = TX + 180 + 38;
const PREV_X = TX + 270 + 14;
const PCT_X = TX + 360 + 14;
const NX = 560;
const LAG: Point[][] = ROWS.map((_, i) => [[SPEND_X, rowY(i - 1)], [PREV_X + 25, rowY(i)]]);
const pctPath = (i: number, y: number): Point[] => [[NX + 330, y], [PCT_X + 35, rowY(i)]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const prevShown = (i: number) => (i < 3 ? c.at(2) : c.at(3));
  const pctShown = (i: number) => s !== 6 && (i === 1 ? c.at(4) : c.at(5));

  const tint: Record<number, Tone> = {};
  if (c.during(1, 3)) ROWS.forEach((r, i) => (tint[i] = r[0] === 'Desk' ? 'info' : 'success'));
  if (s === 4 || s === 6) tint[1] = s === 6 ? 'danger' : 'accent';
  if (s === 5) {
    tint[2] = 'accent';
    tint[4] = 'accent';
  }

  return (
    <>
      <SceneTitle>Year-over-year growth per product</SceneTitle>
      <CodeBlock x={40} y={90} w={850} lineH={32} lang="sql" code={s === 6 ? BAD : GOOD} focus highlightTone={s === 6 ? 'danger' : 'accent'} highlight={c.pick<number[]>({ 0: [], 1: [5], 2: [4, 5], 4: [2], 7: [1, 2, 8] })} />

      <Table label={s === 0 ? 'yearly_spend' : s === 7 ? 'result' : 't'} columns={s === 0 ? ['product', 'year', 'spend'] : ['product', 'year', 'spend', 'prev', 'yoy_pct']} rows={ROWS.map((r) => (s === 0 ? [r[0], r[1], r[2]] : [r[0], r[1], r[2], '', '']))} x={TX} y={TY} rowH={RH} colW={s === 0 ? COLS.slice(0, 3) : COLS} highlightRows={tint} />
      {ROWS.map((r, i) => {
        const now = (s === 2 && i < 3) || (s === 3 && i > 2);
        return (
          <Label key={`p${i}`} x={PREV_X} y={rowY(i)} anchor="start" size="sm" mono weight={now ? 700 : 500} tone={r[3] === null ? (now ? 'warning' : 'faint') : now ? 'accent' : 'ink'} show={prevShown(i)} delay={now ? (r[3] === null ? 0.5 : 1.5 + (i === 2 ? 0.4 : 0)) : 0}>
            {r[3] === null ? 'NULL' : String(r[3])}
          </Label>
        );
      })}
      {ROWS.map((r, i) => {
        const now = (s === 4 && i === 1) || (s === 5 && i !== 1);
        return (
          <Label key={`y${i}`} x={PCT_X} y={rowY(i)} anchor="start" size="sm" mono weight={now ? 700 : 500} tone={r[3] === null ? 'faint' : now ? 'accent' : 'ink'} show={pctShown(i)} delay={now ? (r[3] === null ? 0.3 : 2 + (i === 4 ? 0.8 : 0)) : 0}>
            {r[4]}
          </Label>
        );
      })}
      <Label x={PCT_X} y={rowY(1)} anchor="start" size="sm" mono weight={700} tone="danger" show={s === 6} delay={1.6}>
        0.0
      </Label>

      {s === 2 && [1, 2].map((i) => <Travel key={i} path={LAG[i]!} label={String(ROWS[i]![3])} tone="accent" delay={0.6 + (i - 1) * 0.4} duration={0.8} absorb />)}
      {s === 3 && <Travel path={LAG[4]!} label="400" tone="accent" delay={0.6} duration={0.8} absorb />}

      <Label key={`n${s}`} x={NX} y={rowY(1)} anchor="start" size="sm" tone={s === 3 ? 'warning' : 'muted'} weight={s === 3 ? 650 : 500} wrap={400} show={c.during(0, 3)} delay={0.4}>
        {c.pick<string>({ 0: 'Growth compares two rows: this year and the year before', 1: 'One group per product, oldest year first', 2: 'LAG(spend) = the spend from one row above', 3: 'First year of Lamp: nothing above it in its own group' })}
      </Label>

      <Label x={NX} y={rowY(1)} anchor="start" size="sm" mono weight={600} show={s === 4} delay={0.4}>
        {'Desk 2024\n100.0 * (250-200) / 200\n= 5000.0 / 200\n= 25.0'}
      </Label>
      {s === 4 && <Travel path={pctPath(1, rowY(1) + 40)} label="25.0" tone="accent" delay={1.3} duration={0.7} absorb />}
      <Label x={NX} y={rowY(1)} anchor="start" size="sm" mono weight={600} show={s === 5} delay={0.4}>
        {'Desk 2025\n100.0 * (300-250) / 250\n= 20.0'}
      </Label>
      <Label x={NX} y={rowY(3) + 24} anchor="start" size="sm" mono weight={600} show={s === 5} delay={1.2}>
        {'Lamp 2025\n100.0 * (300-400) / 400\n= -25.0'}
      </Label>
      {s === 5 && (
        <>
          <Travel path={pctPath(2, rowY(1) + 30)} label="20.0" tone="accent" delay={1.3} duration={0.7} absorb />
          <Travel path={pctPath(4, rowY(3) + 54)} label="-25.0" tone="accent" delay={2.1} duration={0.7} absorb />
        </>
      )}
      <Label x={NX} y={rowY(1)} anchor="start" size="sm" mono weight={650} tone="danger" show={s === 6} delay={0.4}>
        {'(250-200) / 200 * 100\n= 50 / 200 * 100\n= 0 * 100\n= 0'}
      </Label>
      <Label x={NX} y={rowY(3) + 24} anchor="start" size="sm" tone="muted" wrap={400} show={s === 6} delay={1}>
        Whole number / whole number drops the decimals: 0.25 becomes 0
      </Label>
      <Label x={NX} y={rowY(2)} anchor="start" size="sm" tone="muted" wrap={400} show={s === 7} delay={0.3}>
        NULL means "nothing to compare with", not zero growth
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Compute year-over-year growth in spend per product',
  steps: [
    { caption: '**Year-over-year growth** asks: how much did spend change compared with the year before, in percent? The two numbers we need are in different rows.' },
    { caption: 'The inner query runs first. It makes one group per product and sorts the years inside each group.' },
    { caption: '`LAG(spend)` copies the spend from the row above. Desk 2024 gets 200 and Desk 2025 gets 250. Desk 2023 has no row above, so it gets **NULL**.', duration: 10000 },
    {
      caption: 'Lamp is a new group. Its first year also gets **NULL**, not the 300 of Desk. Lamp 2025 gets 400.',
      checkpoint: {
        prompt: 'The row above Lamp 2024 is Desk 2025, with 300. What does `LAG` give Lamp 2024?',
        options: ['300', 'NULL', '0'],
        answer: 1,
        explanation: 'PARTITION BY product keeps the groups apart, so LAG never looks into another product.',
      },
    },
    { caption: 'Now both numbers are in one row. The change is 250 - 200 = 50. Compared with 200, that is **25 percent** growth.', duration: 9000 },
    { caption: 'The other rows use the same formula. Lamp fell from 400 to 300, so its growth is negative: **-25 percent**.', duration: 9500 },
    { caption: 'The trap is **integer division**. When both numbers are whole, 50 / 200 gives 0, and every small change looks like no growth. Multiplying by `100.0` first keeps the decimals.', duration: 11000 },
    { caption: 'The final result. First years stay NULL. Say it as: *use LAG per product to bring last year’s spend into the row, then divide the change by it*.', duration: 9500 },
  ],
  Scene,
});
