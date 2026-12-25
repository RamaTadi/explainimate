'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = amounts being added, info / warning = the two regions, success = kept, danger = the mistake.
const QUERY = `SELECT region, user_id, total
FROM (
  SELECT region, user_id, SUM(amount) AS total,
    ROW_NUMBER() OVER (PARTITION BY region
      ORDER BY SUM(amount) DESC, user_id) AS rn
  FROM orders
  GROUP BY region, user_id
) AS ranked
WHERE rn = 1 ORDER BY region;`;

const ORDERS = [
  [7, 'East', 60],
  [5, 'West', 90],
  [3, 'East', 40],
  [2, 'West', 50],
  [3, 'East', 40],
  [2, 'West', 30],
  [7, 'East', 20],
] as const;
type Total = readonly [region: string, user: number, total: number, rn: number];
const GROUPED: Total[] = [
  ['East', 3, 80, 1],
  ['East', 7, 80, 2],
  ['West', 2, 80, 2],
  ['West', 5, 90, 1],
];
const RANKED: Total[] = [GROUPED[0]!, GROUPED[1]!, GROUPED[3]!, GROUPED[2]!];

const TY = 412;
const RH = 40;
const TX = 470;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const TOTAL_X = TX + 210;
const RN_X = TX + 310;
/** Which orders fly in which step, and how long after the step starts. */
const FLIGHTS: Record<number, { step: number; delay: number }> = {
  2: { step: 1, delay: 0.3 },
  4: { step: 1, delay: 0.8 },
  0: { step: 1, delay: 1.9 },
  6: { step: 1, delay: 2.4 },
  3: { step: 2, delay: 0.3 },
  5: { step: 2, delay: 0.8 },
  1: { step: 2, delay: 1.9 },
};
const PATHS: Point[][] = ORDERS.map(([u, r], i) => {
  const g = GROUPED.findIndex((t) => t[0] === r && t[1] === u);
  return [[262, rowY(i)], [TOTAL_X + 35, rowY(g)]] as Point[];
});
/** Step and delay at which each total appears (after its last order has arrived). */
const TOTAL_AT = [[1, 1.8], [1, 3.4], [2, 1.8], [2, 2.9]] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const totals = s <= 2 ? GROUPED : s === 8 ? [RANKED[0]!, RANKED[2]!] : RANKED;
  const tint: Record<number, Tone> = {};
  totals.forEach((t, i) => {
    if (s === 3 || s === 5) tint[i] = t[0] === 'East' ? 'info' : 'warning';
    if (s === 4 && t[0] === 'East') tint[i] = 'info';
    if (s === 6) tint[i] = t[3] === 1 ? 'success' : 'danger';
    if (s === 7 && t[0] === 'East') tint[i] = 'danger';
    if (s === 8) tint[i] = 'success';
  });
  const orderTint: Record<number, Tone> = {};
  ORDERS.forEach((_, i) => {
    if (FLIGHTS[i]!.step === s) orderTint[i] = 'accent';
  });
  const note = c.pick<string>({
    0: 'Goal: one user per region, the one with the highest total',
    1: 'East: 40 + 40 = 80 and 60 + 20 = 80',
    2: 'West: 50 + 30 = 80, and one order of 90',
    3: 'Inside each region, highest total first',
    4: '80 = 80, so the second sort key decides: 3 comes before 7',
    5: 'No tie here: 90 beats 80',
    6: 'Number 1 stays, number 2 goes',
    7: 'Without user_id in ORDER BY, either user could get number 1',
    8: 'Exactly one row per region, the same on every run',
  });

  return (
    <>
      <SceneTitle>Top spender in each region</SceneTitle>
      <CodeBlock x={40} y={86} w={800} lineH={28} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 7], 3: [4, 5], 4: [5], 5: [4, 5], 6: [9], 7: [5], 8: [1, 9] })} highlightTone={s === 7 ? 'danger' : 'accent'} />

      <Table label="orders" columns={['user_id', 'region', 'amount']} rows={ORDERS} x={40} y={TY} rowH={RH} colW={[95, 95, 95]} highlightRows={orderTint} dimRows={s >= 3 ? [0, 1, 2, 3, 4, 5, 6] : []} />

      <Table
        label={s === 8 ? 'result' : s <= 2 ? 'one total per user' : 'totals, numbered per region'}
        columns={s <= 2 || s === 8 ? ['region', 'user_id', 'total'] : ['region', 'user_id', 'total', 'rn']}
        rows={totals.map((t) => (s <= 2 || s === 8 ? [t[0], t[1], ''] : [t[0], t[1], '', '']))}
        rowKeys={totals.map((t) => t[1] * 10)}
        x={TX}
        y={TY}
        rowH={RH}
        colW={s <= 2 || s === 8 ? [100, 110, 100] : [100, 110, 100, 70]}
        highlightRows={tint}
        show={c.at(1)}
      />
      {GROUPED.map((t, g) => {
        const at = totals.indexOf(t);
        const [step, delay] = TOTAL_AT[g]!;
        return (
          <Label key={`t${t[1]}`} x={TOTAL_X + 14} y={rowY(Math.max(0, at))} anchor="start" size="sm" mono weight={650} show={s >= step && at >= 0} delay={s === step ? delay : 0}>
            {String(t[2])}
          </Label>
        );
      })}
      {RANKED.map((t, i) => {
        const step = t[0] === 'East' ? 4 : 5;
        return (
          <Label key={`r${t[1]}`} x={RN_X + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={s === 7 && step === 4 ? 'danger' : t[3] === 1 ? 'success' : 'muted'} show={s >= step && s <= 7} delay={s === step ? 0.6 + (i % 2) * 0.6 : 0}>
            {s === 7 && step === 4 ? '1?' : String(t[3])}
          </Label>
        );
      })}
      {ORDERS.map((o, i) => (FLIGHTS[i]!.step === s ? <Travel key={i} path={PATHS[i]!} label={String(o[2])} tone="accent" delay={FLIGHTS[i]!.delay} duration={0.9} absorb /> : null))}

      <Label key={s} x={TX} y={672} anchor="start" size="sm" weight={650} tone={s === 7 ? 'danger' : s === 6 || s === 8 ? 'success' : 'accent'} wrap={480} delay={s === 1 ? 3.4 : s === 2 ? 2.9 : 0.4}>
        {note}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the top spender in each region, ties to the lowest user ID',
  steps: [
    { caption: 'Seven orders from two regions. Who spent the most **in total** in each region? If totals are equal, the lower user ID wins.' },
    { caption: '`GROUP BY region, user_id` puts each user’s orders together and `SUM` adds them. In East, users 3 and 7 both reach 80.', duration: 9000 },
    { caption: 'West works the same way. User 2 has two orders that add up to 80. User 5 has a single order of 90.', duration: 8000 },
    { caption: 'Now rank the totals. `PARTITION BY region` handles each region alone, and `ORDER BY SUM(amount) DESC` puts the highest total first.' },
    {
      caption: 'East is a **tie**: 80 and 80. The second sort key, `user_id`, decides. User 3 gets number 1 and user 7 gets number 2.',
      duration: 9000,
      checkpoint: {
        prompt: 'Users 3 and 7 both have a total of 80. Which one gets number 1?',
        options: ['User 7, who has the biggest single order', 'User 3, who has the lower ID', 'Both of them'],
        answer: 1,
        explanation: 'ROW_NUMBER never repeats a number. With equal totals, the next sort key decides, and that is user_id, lowest first.',
      },
    },
    { caption: 'In West, 90 is higher than 80, so user 5 gets number 1. The tiebreaker is not needed.' },
    { caption: 'The outer query keeps `rn = 1`, one row from each region.' },
    { caption: 'The common mistake is to leave out the tiebreaker. Then users 3 and 7 are equal, the database may pick **either one**, and no error warns you.', duration: 9000 },
    { caption: 'The result: user 3 for East, user 5 for West. Say it as: *total per user, number inside each region with a tiebreaker, keep number 1*.' },
  ],
  Scene,
});
