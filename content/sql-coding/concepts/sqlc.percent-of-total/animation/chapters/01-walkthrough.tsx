'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: Games = info, Toys = warning, Books = success; accent = the grand total; danger = the wrong division.
const QUERY = `SELECT category,
  SUM(amount) AS sales,
  ROUND(100.0 * SUM(amount)
    / SUM(SUM(amount)) OVER (), 1) AS pct
FROM sales
GROUP BY category
ORDER BY sales DESC;`;

const SALES = [
  ['Toys', 30],
  ['Books', 30],
  ['Games', 70],
  ['Toys', 20],
  ['Games', 50],
] as const;
const GROUPS = [
  ['Games', 120, '60.0'],
  ['Toys', 50, '25.0'],
  ['Books', 30, '15.0'],
] as const;
const TONES: Tone[] = ['info', 'warning', 'success'];
const GROUP_OF = SALES.map((r) => GROUPS.findIndex((g) => g[0] === r[0]));

const TY = 392;
const RH = 52;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const X = 40;
const GX = 400;
const GW = [125, 95, 130, 95];
const SALES_X = GX + 125 + 14;
const TOTAL_X = GX + 220 + 14;
const PCT_X = GX + 350 + 14;
const BOX: Point = [TOTAL_X + 20, 685];
const TO_GROUP: Point[][] = SALES.map((_, i) => [[X + 160, rowY(i)], [SALES_X + 20, rowY(GROUP_OF[i]!)]]);
const TO_BOX: Point[][] = GROUPS.map((_, i) => [[SALES_X + 20, rowY(i)], BOX]);
const TO_ROWS: Point[][] = GROUPS.map((_, i) => [BOX, [TOTAL_X + 20, rowY(i)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const naive = s === 2;
  const last = s === 6;
  const cols = last ? ['category', 'sales', 'pct'] : c.at(4) ? ['category', 'sales', 'all sales', 'pct'] : ['category', 'sales'];
  const tint: Record<number, Tone> = {};
  if (s === 1) GROUP_OF.forEach((g, i) => (tint[i] = TONES[g]!));

  return (
    <>
      <SceneTitle>Share of total sales</SceneTitle>
      <CodeBlock x={40} y={88} w={680} lineH={34} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 6], 2: [3], 3: [4], 5: [3, 4], 6: [7] })} />

      <Table label="sales" columns={['category', 'amount']} rows={SALES} x={X} y={TY} rowH={RH} colW={[125, 105]} highlightRows={tint} dimRows={c.at(2) ? [0, 1, 2, 3, 4] : []} />
      <Label x={GX} y={540} anchor="start" weight={650} tone="accent" wrap={520} show={s === 0}>
        Goal: how big is each category compared with everything?
      </Label>

      <Table label={last ? 'result' : 'one row per category'} columns={cols} rows={GROUPS.map((g) => [g[0], ...cols.slice(1).map(() => '')])} x={GX} y={TY} rowH={RH} colW={last ? [125, 110, 95] : GW} show={c.at(1)} />
      {GROUPS.map((g, i) => (
        <g key={g[0]}>
          <Label x={SALES_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={TONES[i]} show={c.at(1)} delay={s === 1 ? 1.5 : 0}>
            {String(g[1])}
          </Label>
          <Label x={GX + 240} y={rowY(i)} anchor="start" size="sm" mono tone="danger" show={naive} delay={0.5 + i * 0.3}>
            {`${g[1]} / ${g[1]} = 100%`}
          </Label>
          <Label x={TOTAL_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone="accent" show={c.during(4, 5)} delay={s === 4 ? 1.4 : 0}>
            200
          </Label>
          <Label key={last ? 'final' : 'calc'} x={last ? GX + 235 + 14 : PCT_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={TONES[i]} show={c.at(5)} delay={s === 5 ? 0.5 + i * 0.7 : 0}>
            {g[2]}
          </Label>
        </g>
      ))}

      <Label x={GX} y={685} anchor="start" size="sm" weight={650} tone="danger" wrap={540} show={naive} delay={1.5}>
        Inside a group, a row sees only its own category
      </Label>
      <Box x={BOX[0]} y={BOX[1]} w={110} h={54} label="200" mono tone="accent" fill="soft" show={c.during(3, 4)} delay={s === 3 ? 1.5 : 0} glow={s === 3} />
      <Label x={BOX[0] + 80} y={BOX[1]} anchor="start" size="sm" weight={650} tone="accent" show={c.during(3, 4)} delay={s === 3 ? 1.7 : 0}>
        120 + 50 + 30
      </Label>
      <Label x={GX} y={685} anchor="start" size="sm" weight={650} tone="muted" wrap={540} show={s === 5} delay={2.6}>
        100.0 x 120 / 200 = 60.0
      </Label>
      <Label x={GX} y={685} anchor="start" size="sm" weight={650} tone="muted" wrap={540} show={last}>
        Quick check: 60 + 25 + 15 = 100
      </Label>

      {s === 1 && SALES.map((r, i) => <Travel key={i} path={TO_GROUP[i]!} label={String(r[1])} tone={TONES[GROUP_OF[i]!]!} delay={0.3 + i * 0.08} duration={1} absorb />)}
      {s === 3 && GROUPS.map((g, i) => <Travel key={g[0]} path={TO_BOX[i]!} label={String(g[1])} tone={TONES[i]!} delay={0.3 + (2 - i) * 0.2} duration={1} absorb />)}
      {s === 4 && GROUPS.map((g, i) => <Travel key={g[0]} path={TO_ROWS[i]!} label="200" tone="accent" delay={0.3} duration={1} absorb />)}
    </>
  );
}

export default defineChapter({
  title: "Each category's share of total sales",
  steps: [
    { caption: 'Five sales in three categories. How large is each category as a **percentage** of all sales?' },
    { caption: 'Start with the easy half. `GROUP BY category` and `SUM(amount)` give one total per category: 120, 50 and 30.' },
    {
      caption: 'Dividing by a plain `SUM(amount)` does not help. After grouping, each row sees only its own category, so everyone gets 100 percent.',
      duration: 9000,
      checkpoint: {
        prompt: 'What does `SUM(amount) / SUM(amount)` give in each category row?',
        options: ['The share of all sales', 'Always 1, meaning 100 percent', 'An error'],
        answer: 1,
        explanation: 'Both sums are taken inside the same group, so each category is divided by itself.',
      },
    },
    { caption: 'We need the sum **of the sums**. In `SUM(SUM(amount)) OVER ()`, the inner sums are 120, 50 and 30. The outer one adds them up to 200.', duration: 9500 },
    { caption: '`OVER ()` makes it a **window function**: the rows are not merged. The empty brackets mean all rows, so the 200 is written next to every category.', duration: 9500 },
    { caption: 'Now both numbers are in the same row, and we can divide. The `100.0` keeps it a decimal calculation. In many databases, plain `120 / 200` with whole numbers gives 0.', duration: 10000 },
    { caption: 'Sorted by sales, largest first. Say it as: *sum per group, then divide by the sum of the sums over all rows*.', duration: 7500 },
  ],
  Scene,
});
