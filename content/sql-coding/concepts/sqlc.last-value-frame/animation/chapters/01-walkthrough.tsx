'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info / warning = the two months, accent = the value being handed out and the frame, danger = the default frame, success = result.
const INNER = `SELECT DISTINCT DATE_TRUNC('month', day)::date AS month,
  FIRST_VALUE(price) OVER w AS open,
  LAST_VALUE(price) OVER w AS close
FROM prices
WINDOW w AS (
  PARTITION BY DATE_TRUNC('month', day) ORDER BY day
  ROWS BETWEEN UNBOUNDED PRECEDING
           AND UNBOUNDED FOLLOWING)`;
const OUTER = `SELECT month, open, close,
  ROUND(100.0 * (close - open) / open, 1) AS return_pct
FROM (
  -- the query with open and close
) AS m
ORDER BY month;`;

const PRICES = [
  ['Jan 5', 100, 0],
  ['Jan 15', 90, 0],
  ['Jan 30', 110, 0],
  ['Feb 2', 120, 1],
  ['Feb 13', 130, 1],
  ['Feb 27', 90, 1],
] as const;
const OPEN = [100, 120];
const CLOSE = [110, 90];
const TX = 40;
const TY = 400;
const RH = 42;
const RX = 508;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const PRICE_X = TX + 115;
const OPEN_X = PRICE_X + 90;
const CLOSE_X = OPEN_X + 90;
/** The first price of a month goes to the open cell of its rows, the last price to the close cell. */
const OPENS: Point[][] = PRICES.map(([, , m], i) => [[PRICE_X + 34, rowY(m * 3)], [OPEN_X + 34, rowY(i)]]);
const CLOSES: Point[][] = PRICES.map(([, , m], i) => [[PRICE_X + 34, rowY(m * 3 + 2)], [CLOSE_X + 34, rowY(i)]]);
const MERGE: Point[][] = PRICES.map(([, , m], i) => [[CLOSE_X + 40, rowY(i)], [RX + 210, rowY(m)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const wrong = s === 3;
  const tint: Record<number, Tone> = {};
  if (s === 1) PRICES.forEach((p, i) => (tint[i] = p[2] ? 'warning' : 'info'));
  const note = c.pick<string>({
    0: 'Goal: first price, last price and change for each month',
    1: 'One window per month, in date order',
    2: 'The first price of the month: 100 and 120',
    3: 'Default frame on Jan 15: only Jan 5 and Jan 15. The last value is 90, its own price.',
    4: 'Whole month in the frame: the last price is 110, and 90 for February',
    5: 'All rows of a month now agree, so DISTINCT leaves one',
    6: '(110 - 100) ÷ 100 = +10 percent, (90 - 120) ÷ 120 = -25 percent',
  });

  return (
    <>
      <SceneTitle>Open, close and return per month</SceneTitle>
      <CodeBlock x={40} y={86} w={880} lineH={29} lang="sql" code={INNER} focus highlight={c.pick<number[]>({ 0: [], 1: [5, 6], 2: [2], 3: [3, 7, 8], 4: [3, 7, 8], 5: [1] })} highlightTone={wrong ? 'danger' : 'accent'} show={s <= 5} />
      <CodeBlock x={40} y={86} w={880} lineH={29} lang="sql" code={OUTER} focus highlight={[2]} show={s === 6} />

      <Table label={wrong ? 'without ROWS BETWEEN ...' : 'prices'} columns={['day', 'price', 'open', 'close']} rows={PRICES.map((p) => [p[0], p[1], '', ''])} x={TX} y={TY} rowH={RH} colW={[115, 90, 90, 90]} highlightRows={tint} dimRows={s === 6 ? [0, 1, 2, 3, 4, 5] : []} />
      {/* The frame: rows 1 and 2 for Jan 15 by default, the whole month with the frame clause. */}
      <Box x={TX + 192} y={(rowY(0) + rowY(1)) / 2} w={395} h={RH * 2 - 4} tone="danger" fill="none" strokeWidth="bold" show={wrong} delay={0.4} />
      <Box x={TX + 192} y={rowY(1)} w={395} h={RH * 3 - 4} tone="accent" fill="none" strokeWidth="bold" show={s === 4} delay={0.2} />
      <Box x={TX + 192} y={rowY(4)} w={395} h={RH * 3 - 4} tone="accent" fill="none" strokeWidth="bold" show={s === 4} delay={0.2} />

      {PRICES.map(([d, price, m], i) => (
        <g key={d} opacity={s === 6 ? 0.3 : 1}>
          <Label x={OPEN_X + 14} y={rowY(i)} anchor="start" size="sm" mono weight={650} show={c.at(2)} delay={s === 2 ? 1.1 + (i % 3) * 0.35 : 0}>
            {String(OPEN[m]!)}
          </Label>
          <Label x={CLOSE_X + 14} y={rowY(i)} anchor="start" size="sm" mono weight={650} tone="danger" show={wrong} delay={0.8 + i * 0.2}>
            {String(price)}
          </Label>
          <Label x={CLOSE_X + 14} y={rowY(i)} anchor="start" size="sm" mono weight={650} show={c.at(4)} delay={s === 4 ? 1.5 + (i % 3) * 0.35 : 0}>
            {String(CLOSE[m]!)}
          </Label>
        </g>
      ))}

      <Table label="result" columns={s === 6 ? ['month', 'open', 'close', 'return_pct'] : ['month', 'open', 'close']} rows={OPEN.map(() => (s === 6 ? ['', '', '', ''] : ['', '', '']))} x={RX} y={TY} rowH={RH} colW={s === 6 ? [165, 80, 85, 145] : [165, 80, 85]} show={c.at(5)} highlightRows={s === 6 ? { 0: 'success', 1: 'success' } : {}} />
      {OPEN.map((o, m) => {
        const late = s === 5 ? 1.7 + m * 0.3 : 0;
        return (
          <g key={m}>
            <Label x={RX + 14} y={rowY(m)} anchor="start" size="sm" mono show={c.at(5)} delay={late}>
              {m ? '2026-02-01' : '2026-01-01'}
            </Label>
            <Label x={RX + 179} y={rowY(m)} anchor="start" size="sm" mono weight={650} show={c.at(5)} delay={late}>
              {String(o)}
            </Label>
            <Label x={RX + 259} y={rowY(m)} anchor="start" size="sm" mono weight={650} show={c.at(5)} delay={late}>
              {String(CLOSE[m]!)}
            </Label>
            <Label x={RX + 344} y={rowY(m)} anchor="start" size="sm" mono weight={750} tone={m ? 'danger' : 'success'} show={s === 6} delay={0.7 + m * 0.6}>
              {m ? '-25.0' : '10.0'}
            </Label>
          </g>
        );
      })}

      {s === 2 && PRICES.map((p, i) => <Travel key={`o${i}`} path={OPENS[i]!} label={String(OPEN[p[2]]!)} tone="accent" delay={0.3 + (i % 3) * 0.35} duration={0.8} absorb />)}
      {s === 4 && PRICES.map((p, i) => <Travel key={`c${i}`} path={CLOSES[i]!} label={String(CLOSE[p[2]]!)} tone="accent" delay={0.7 + (i % 3) * 0.35} duration={0.8} absorb />)}
      {s === 5 && PRICES.map((p, i) => <Travel key={`m${i}`} path={MERGE[i]!} label={`${OPEN[p[2]]!}, ${CLOSE[p[2]]!}`} tone={p[2] ? 'warning' : 'info'} delay={0.3 + (i % 3) * 0.25} duration={0.9} absorb />)}

      <Label key={s} x={RX} y={622} anchor="start" size="sm" weight={650} tone={wrong ? 'danger' : s === 6 ? 'success' : 'accent'} wrap={450} delay={s === 5 ? 1.9 : 0.5}>
        {note}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the monthly open, close and return of a stock',
  steps: [
    { caption: 'One price per trading day. For each month we want the **open** (first price), the **close** (last price) and the change between them in percent.' },
    { caption: '`DATE_TRUNC` turns every day into its month. `PARTITION BY` makes one window per month, and `ORDER BY day` lines up the days.' },
    { caption: '`FIRST_VALUE(price)` reads the first price in the window. Every January row gets 100, every February row gets 120.' },
    {
      caption: 'Now the trap. Without a frame clause, `LAST_VALUE` sees only the rows **up to the current one**. On January 15 the last visible price is 90, that day’s own price.',
      duration: 10500,
      checkpoint: {
        prompt: 'With only PARTITION BY and ORDER BY, what does LAST_VALUE return on the January 15 row?',
        options: ['110, the last price of January', '90, the price of January 15'],
        answer: 1,
        explanation: 'The default frame ends at the current row, so the current row is also the last one it can see.',
      },
    },
    { caption: 'A **frame** is the part of the window a function can see. `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING` stretches it over the whole month. Now every row gets the true close.', duration: 10000 },
    { caption: 'Inside a month, all rows now show the same open and close. `DISTINCT` removes the copies and leaves one row per month.' },
    { caption: 'The outer query computes the return: +10 percent in January, -25 percent in February. Say it as: *first and last value per month, with a frame over the whole month*.', duration: 9000 },
  ],
  Scene,
});
