'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

// Roles: success = an increase / the answer, muted = no increase, accent = the value in motion, info = a run, danger = the mistake.
const PART1 = `-- 1. moves: did the price go up?
SELECT ticker, day, price,
  CASE WHEN price > LAG(price) OVER w
    THEN 1 ELSE 0 END AS up
FROM prices
WINDOW w AS (PARTITION BY ticker ORDER BY day)`;
const PART2 = `-- 2. runs: every 0 starts a new run
SELECT ticker, day, up,
  SUM(1 - up) OVER (PARTITION BY ticker
    ORDER BY day) AS run
FROM moves`;
const PART3 = `-- 3. increases per run, largest wins
SELECT ticker, MAX(ups) AS longest_streak
FROM (SELECT ticker, run, SUM(up) AS ups
  FROM runs GROUP BY ticker, run) AS s
GROUP BY ticker
ORDER BY ticker;`;

interface Day {
  stock: 'X' | 'Y';
  i: number;
  price: number;
  up: 0 | 1;
  run: number;
}
const DAYS: Day[] = [
  ...([[10, 0, 1], [12, 1, 1], [11, 0, 2], [13, 1, 2], [14, 1, 2], [15, 1, 2]] as const).map(([price, up, run], i) => ({ stock: 'X' as const, i, price, up, run })),
  ...([[30, 0, 1], [28, 0, 2], [29, 1, 2], [27, 0, 3]] as const).map(([price, up, run], i) => ({ stock: 'Y' as const, i, price, up, run })),
];
const RUNS = [
  { stock: 'X', from: 0, to: 1, ups: 1, days: 2, best: false },
  { stock: 'X', from: 2, to: 5, ups: 3, days: 4, best: true },
  { stock: 'Y', from: 0, to: 0, ups: 0, days: 1, best: false },
  { stock: 'Y', from: 1, to: 2, ups: 1, days: 2, best: true },
  { stock: 'Y', from: 3, to: 3, ups: 0, days: 1, best: false },
] as const;
const X0 = { X: 136, Y: 664 };
const LOW = { X: 10, Y: 27 };
const px = (s: 'X' | 'Y', i: number) => X0[s] + i * 76;
const at = (d: Day): Point => [px(d.stock, d.i), 500 - (d.price - LOW[d.stock]) * 21];
const UP_Y = 562;
const RUN_Y = 604;
const SUM_Y = 648;
const MOVES: Point[][] = DAYS.map((d, k) => (d.i === 0 ? [at(d), at(d)] : [at(DAYS[k - 1]!), at(d)]));
const DROPS: Point[][] = DAYS.map((d) => [[px(d.stock, d.i), UP_Y], [px(d.stock, d.i), RUN_Y]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 5;
  const final = s === 6;
  const note = c.pick<string>({
    0: 'Goal: the most increases in a row, for each stock',
    1: 'Stock X: compare every price with the one before',
    2: 'Stock Y: only one increase, from 28 to 29',
    3: 'A 0 raises the run number, a 1 keeps it',
    4: 'Add up the ones in each run',
    5: 'COUNT(*) counts days: 4 days, but only 3 increases',
    6: 'Longest streak: X has 3, Y has 1',
  });

  return (
    <>
      <SceneTitle>Longest streak of increases</SceneTitle>
      <CodeBlock x={40} y={86} w={760} lineH={29} lang="sql" code={PART1} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 3: [] })} show={s <= 2} />
      <CodeBlock x={40} y={86} w={760} lineH={29} lang="sql" code={PART2} focus highlight={[3, 4]} show={s === 3} />
      <CodeBlock x={40} y={86} w={655} lineH={29} lang="sql" code={PART3} focus highlight={c.pick<number[]>({ 0: [3, 4], 6: [2, 5] })} highlightTone={trap ? 'danger' : 'accent'} show={c.at(4)} />
      <Table label="result" columns={['ticker', 'longest_streak']} rows={[['X', 3], ['Y', 1]]} x={708} y={124} rowH={44} colW={[92, 188]} show={final} delay={0.8} highlightRows={{ 0: 'success', 1: 'success' }} />

      {RUNS.map((r, k) => {
        const lit = (final && r.best) || (trap && r.ups === 3);
        const cx = (px(r.stock, r.from) + px(r.stock, r.to)) / 2;
        return (
          <g key={k} opacity={(final && !r.best) || (trap && r.ups !== 3) ? 0.35 : 1}>
            <Box x={cx} y={505} w={px(r.stock, r.to) - px(r.stock, r.from) + 68} h={332} tone={trap && lit ? 'danger' : final && lit ? 'success' : 'info'} fill="soft" strokeWidth="hair" show={c.at(4)} delay={s === 4 ? 0.2 + k * 0.15 : 0} />
            <Label key={trap ? 'n' : 'u'} x={cx} y={SUM_Y} size="sm" mono weight={750} tone={trap && lit ? 'danger' : r.ups > 0 ? 'success' : 'muted'} show={c.at(4)} delay={s === 4 ? 1 + k * 0.25 : trap ? 0.4 : 0}>
              {String(trap ? r.days : r.ups)}
            </Label>
          </g>
        );
      })}

      {(['X', 'Y'] as const).map((t) => (
        <Label key={t} x={t === 'X' ? 40 : 584} y={380} anchor="start" size="md" weight={750}>
          {t}
        </Label>
      ))}
      <Label x={36} y={UP_Y} anchor="start" size="sm" mono tone="muted" show={c.at(1)}>
        up
      </Label>
      <Label x={36} y={RUN_Y} anchor="start" size="sm" mono tone="muted" show={c.at(3)}>
        run
      </Label>
      <Label key={trap ? 'dl' : 'ul'} x={36} y={SUM_Y} anchor="start" size="sm" mono tone={trap ? 'danger' : 'muted'} show={c.at(4)}>
        {trap ? 'days' : 'ups'}
      </Label>

      {DAYS.map((d, k) => {
        const [x, y] = at(d);
        const flagStep = d.stock === 'X' ? 1 : 2;
        const flagDelay = d.i === 0 ? 0.1 : 0.3 + d.i * 0.6;
        const marked = s >= flagStep;
        return (
          <g key={k}>
            {d.i > 0 && <Arrow from={at(DAYS[k - 1]!)} to={[x, y]} trim={[12, 14]} tone="faint" />}
            {d.i > 0 && d.up === 1 && <Arrow from={at(DAYS[k - 1]!)} to={[x, y]} trim={[12, 14]} tone="success" width="bold" show={marked} delay={s === flagStep ? flagDelay : 0} />}
            <Box x={x} y={y} w={16} h={16} radius={8} fill="solid" />
            <Label x={x} y={y - 27} size="sm" mono weight={650}>
              {String(d.price)}
            </Label>
            <Label x={x} y={UP_Y} size="sm" mono weight={700} tone={d.up ? 'success' : 'muted'} show={marked} delay={s === flagStep ? flagDelay : 0}>
              {String(d.up)}
            </Label>
            <Label x={x} y={RUN_Y} size="sm" mono weight={700} tone="info" show={c.at(3)} delay={s === 3 ? 0.65 + k * 0.32 : 0}>
              {String(d.run)}
            </Label>
          </g>
        );
      })}
      {DAYS.map((d, k) => (d.i > 0 && s === (d.stock === 'X' ? 1 : 2) ? <Travel key={`m${k}`} path={MOVES[k]!} label={d.up ? 'up' : 'no'} tone={d.up ? 'success' : 'muted'} delay={0.3 + (d.i - 1) * 0.6} duration={0.6} absorb /> : null))}
      {s === 3 && DAYS.map((d, k) => <Travel key={`r${k}`} path={DROPS[k]!} label={d.up ? '+0' : '+1'} tone={d.up ? 'muted' : 'accent'} delay={0.3 + k * 0.32} duration={0.35} absorb />)}

      <Label key={s} x={40} y={710} anchor="start" size="sm" weight={650} tone={trap ? 'danger' : final ? 'success' : 'accent'} wrap={920} delay={0.4}>
        {note}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the longest streak of price increases per stock',
  steps: [
    { caption: 'Two stocks, one price per trading day. For each stock, what is the longest run of **increases in a row**?' },
    { caption: '`LAG` reads the previous price. If today is higher, `up` is **1**, otherwise 0. The first day has nothing to compare with, so it gets 0.', duration: 9000 },
    { caption: 'Stock Y is checked on its own, because of `PARTITION BY ticker`. It has just one increase.' },
    { caption: 'Now number the runs. `1 - up` adds 1 on every day **without** an increase. During increases the total stands still, so one streak keeps one number.', duration: 10000 },
    {
      caption: 'Group by stock and run, and add up the ones. The second run of X has **3** increases.',
      duration: 8000,
      checkpoint: {
        prompt: 'Run 2 of stock X has the prices 11, 13, 14, 15. How many increases are in it?',
        options: ['4', '3'],
        answer: 1,
        explanation: '11 to 13, 13 to 14, and 14 to 15. The price 11 itself was a fall, and it only starts the run.',
      },
    },
    { caption: 'The common mistake is `COUNT(*)`. It counts the days of the run, including the starting day that was not an increase, and gives **4** instead of 3.', duration: 9000 },
    { caption: '`MAX` keeps the best run of each stock. Say it as: *flag the increases, number the runs by the non-increases, sum, take the maximum*.' },
  ],
  Scene,
});
