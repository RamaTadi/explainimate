'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = trades and days that have one, accent = missing weekday, muted = weekend, danger = the mistake, success = result.
const QUERY = `SELECT d::date AS missing_day
FROM generate_series(DATE '2026-03-02',
    DATE '2026-03-15', INTERVAL '1 day') AS d
WHERE EXTRACT(ISODOW FROM d) < 6
  AND NOT EXISTS (
    SELECT 1 FROM trades t
    WHERE t.trade_date = d::date)
ORDER BY d;`;

const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const DAYS = Array.from({ length: 14 }, (_, i) => i + 2);
/** Day of March of each trade row. */
const TRADES = [2, 2, 3, 5, 6, 10, 11, 11, 12, 13];
const MISSING = [4, 9];
const col = (d: number) => (d - 2) % 7;
const at = (d: number): Point => [100 + col(d) * 132, 454 + Math.floor((d - 2) / 7) * 92];
const TRADE_Y = 646;
const tradeX = (i: number) => 176 + i * 83;
const FLIGHTS: Point[][] = TRADES.map((d, i) => [[tradeX(i), TRADE_Y], [at(d)[0], at(d)[1] + 18]]);
const land = (i: number) => 0.2 + i * 0.2 + 0.9;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 5;
  const note = c.pick<string>({
    0: 'Ten trades in March. A day without a trade has no row here.',
    1: 'Now every day exists, with or without a trade',
    2: 'ISODOW: Monday 1 to Sunday 7. Below 6 is a weekday.',
    3: 'Each trade looks for its day',
    4: 'No trade found for 4 and 9 March',
    5: 'DOW: Sunday is 0, and 0 is below 6. Two Sundays slip in.',
    6: 'Missing weekdays: 2026-03-04 and 2026-03-09',
  });

  return (
    <>
      <SceneTitle>Weekdays without a trade</SceneTitle>
      <CodeBlock x={40} y={86} w={780} lineH={28} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 2: [4], 3: [6, 7], 4: [5], 5: [4], 6: [1, 8] })} highlightTone={trap ? 'danger' : 'accent'} />

      {WEEK.map((w, i) => (
        <Label key={w} x={100 + i * 132} y={376} size="sm" weight={650} tone={i > 4 && s >= 2 ? 'faint' : 'muted'} show={c.at(1)}>
          {w}
        </Label>
      ))}
      {WEEK.map((w, i) => (
        <Label key={`${w}${trap}`} x={100 + i * 132 + 42} y={376} size="xs" mono weight={700} tone={trap ? 'danger' : 'accent'} show={s === 2 || trap} delay={0.2 + i * 0.12}>
          {String(trap ? (i + 1) % 7 : i + 1)}
        </Label>
      ))}
      {DAYS.map((d, i) => {
        const [x, y] = at(d);
        const weekend = col(d) > 4;
        const count = TRADES.filter((t) => t === d).length;
        const lastTrade = TRADES.lastIndexOf(d);
        const traded = count > 0 && s >= 3;
        const missing = MISSING.includes(d) && s >= 4;
        const wrong = trap && col(d) === 6;
        const tone: Tone = wrong ? 'danger' : missing ? (s === 6 ? 'success' : 'accent') : traded ? 'info' : 'muted';
        const delay = s === 1 ? 0.2 + i * 0.09 : s === 3 && count > 0 ? land(lastTrade) : 0;
        return (
          <g key={d} opacity={(weekend && s >= 2 && !wrong) || (s === 6 && !missing) ? 0.3 : 1}>
            <Box x={x} y={y} w={120} h={80} tone="muted" show={c.at(1)} delay={s === 1 ? delay : 0} />
            <Box key={tone} x={x} y={y} w={120} h={80} tone={tone} fill="soft" show={tone !== 'muted'} delay={delay} glow={(missing && s === 4) || wrong} glowTone={wrong ? 'danger' : 'accent'} />
            <Label x={x} y={y - 16} size="sm" mono weight={650} show={c.at(1)} delay={s === 1 ? delay : 0}>
              {String(d)}
            </Label>
            <Label key={wrong ? 'w' : 'n'} x={x} y={y + 18} size="xs" weight={600} tone={tone} show={traded || missing || wrong} delay={wrong ? 0.8 : delay}>
              {wrong || missing ? 'missing' : count === 1 ? '1 trade' : `${count} trades`}
            </Label>
          </g>
        );
      })}

      <Label x={40} y={TRADE_Y} anchor="start" size="sm" mono tone="muted" show={s <= 3}>
        trades
      </Label>
      {TRADES.map((d, i) => (
        <Box key={i} x={tradeX(i)} y={TRADE_Y} w={62} h={40} label={String(d)} labelSize="sm" mono tone="info" fill="soft" show={s <= 3} opacity={s === 3 ? 0.35 : 1} delay={s === 0 ? 0.1 + i * 0.06 : 0} />
      ))}
      {s === 3 && TRADES.map((d, i) => <Travel key={i} path={FLIGHTS[i]!} label={String(d)} tone="info" delay={0.2 + i * 0.2} duration={0.9} absorb />)}

      <Label key={s} x={40} y={s >= 4 ? 650 : 708} anchor="start" size="sm" weight={650} tone={trap ? 'danger' : s === 6 ? 'success' : 'accent'} wrap={920} delay={s === 3 ? 0.2 : trap ? 1 : 0.4}>
        {note}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find weekdays with no trades',
  steps: [
    { caption: 'Each box is one trade, marked with its day in March. Which **weekdays** have no trade? A missing day leaves no row behind, so we cannot simply search for it.', duration: 8500 },
    { caption: '`generate_series` builds the full calendar: one row for every day from 2 to 15 March. Now the empty days exist as well.' },
    { caption: '`EXTRACT(ISODOW ...)` numbers the days of the week from Monday 1 to Sunday 7. Keeping numbers below 6 removes the weekend.' },
    { caption: 'For every remaining day, the inner query looks for a trade with the same date. Some days have one, some have two. One is enough.', duration: 8000 },
    {
      caption: '`NOT EXISTS` keeps the days where nothing was found. Those are the **missing** weekdays: 4 and 9 March.',
      checkpoint: {
        prompt: 'Which of these days does the query return?',
        options: ['4 and 9 March', '4, 7, 8, 9, 14 and 15 March'],
        answer: 0,
        explanation: 'The weekend days 7, 8, 14 and 15 also have no trades, but the ISODOW filter has already removed them.',
      },
    },
    { caption: 'The common mistake is `DOW` instead of `ISODOW`. There, Sunday is **0**, which is also below 6. The Sundays 8 and 15 March are then reported as missing weekdays.', duration: 9500 },
    { caption: 'The result: 4 and 9 March. Say it as: *generate all days, keep Monday to Friday, keep the days without a trade*.' },
  ],
  Scene,
});
