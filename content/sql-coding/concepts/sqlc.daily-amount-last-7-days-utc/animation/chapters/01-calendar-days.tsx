'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = the 7-day window, info = an order amount, success = a daily total, danger = outside the window or wrong, muted = empty day.
const QUERY = `SELECT created_utc::date AS day,
       SUM(amount) AS total
FROM orders
WHERE created_utc >= DATE '2026-03-10' - 6
  AND created_utc <  DATE '2026-03-10' + 1
GROUP BY day
ORDER BY day;`;
const WRONG = `SELECT created_utc::date AS day,
       SUM(amount) AS total
FROM orders
WHERE created_utc
      >= NOW() - INTERVAL '7 days'
GROUP BY day
ORDER BY day;`;

/** [date, time, amount, position in that day's stack]. */
const ORDERS = [
  ['2026-03-03', '18:20', 40, 0],
  ['2026-03-04', '09:00', 20, 0],
  ['2026-03-04', '23:50', 30, 1],
  ['2026-03-05', '00:10', 25, 0],
  ['2026-03-08', '12:00', 60, 0],
  ['2026-03-10', '08:00', 35, 0],
  ['2026-03-10', '14:30', 15, 1],
] as const;
const TOTALS: Record<number, number> = { 4: 50, 5: 25, 8: 60, 10: 50 };
const DAYS = [3, 4, 5, 6, 7, 8, 9, 10];

const TX = 36;
const TY = 390;
const RH = 40;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const slotX = (d: number) => 458 + (d - 3) * 71;
const BASE = 585;
const chipY = (k: number) => BASE - 24 - k * 46;
const dayOf = (i: number) => Number(ORDERS[i]![0].slice(8));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const end = s === 7;
  const tint: Record<number, Tone> = s === 1 || trap ? { 0: 'danger' } : s === 2 ? { 1: 'accent', 2: 'accent', 3: 'info' } : {};

  return (
    <>
      <SceneTitle>Daily totals for the last 7 days</SceneTitle>
      <CodeBlock x={36} y={86} w={690} lineH={34} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [4, 5], 2: [1], 3: [6], 4: [2], 5: [6], 7: [7] })} show={!trap} />
      <CodeBlock x={36} y={86} w={690} lineH={34} lang="sql" code={WRONG} focus highlight={[4, 5]} highlightTone="danger" show={trap} />

      <Label x={748} y={125} anchor="start" size="sm" mono tone="muted">
        {trap ? 'now: 10 Mar 15:00' : 'today: 10 March'}
      </Label>
      <Label key={s} x={748} y={225} anchor="start" size="sm" weight={650} tone={trap ? 'danger' : s >= 4 ? 'success' : 'accent'} wrap={225} delay={0.4}>
        {c.pick<string>({
          0: 'Goal: one total for each calendar day, 4 to 10 March',
          1: 'From the start of 4 March, up to the start of 11 March',
          2: 'The time is cut off, only the date stays',
          3: 'One group per date',
          4: 'Each group becomes one total',
          5: 'No orders, no group, no row',
          6: '7 × 24 hours is not 7 calendar days',
          7: 'Four days had orders',
        })}
      </Label>

      <Table label="orders" columns={['created_utc', 'amount']} rows={ORDERS.map((o) => [o[0], o[2]])} x={TX} y={TY} rowH={RH} colW={[262, 96]} highlightRows={tint} dimRows={c.during(2, 5) || end ? [0] : []} />
      {ORDERS.map((o, i) => (
        <Label key={i} x={TX + 14 + 158} y={rowY(i)} anchor="start" size="sm" mono tone={i === 0 && trap ? 'danger' : 'ink'} show={s <= 1 || trap} opacity={1}>
          {o[1]}
        </Label>
      ))}

      {DAYS.map((d) => {
        const inside = d >= 4;
        const tone: Tone = !inside ? (trap ? 'danger' : 'faint') : s === 5 && !TOTALS[d] ? 'warning' : s >= 1 ? 'accent' : 'faint';
        return <Box key={d} x={slotX(d)} y={BASE - 62} w={65} h={124} tone={tone} fill={s >= 1 && tone !== 'faint' ? 'soft' : 'surface'} strokeWidth="hair" show={!end && (inside || s <= 1 || trap)} />;
      })}
      {DAYS.map((d) => (
        <Label key={`d${d}`} x={slotX(d)} y={BASE + 24} size="xs" mono tone={d === 3 && trap ? 'danger' : 'muted'} show={!end && (d >= 4 || s <= 1 || trap)}>
          {String(d)}
        </Label>
      ))}
      <Label x={slotX(3) - 32} y={TY + 14} anchor="start" size="sm" mono tone="muted" show={!end}>
        day in March
      </Label>

      {ORDERS.map((o, i) =>
        i === 0 ? null : (
          <Travel key={i} path={[[TX + 305, rowY(i)], [slotX(dayOf(i)), chipY(o[3])]] as Point[]} label={String(o[2])} tone="info" size="sm" w={54} h={38} delay={s === 3 ? 0.3 + i * 0.25 : 0} duration={s === 3 ? 1 : 0.01} show={s >= 3 && !end} />
        ),
      )}
      {trap && <Travel path={[[TX + 305, rowY(0)], [slotX(3), chipY(0)]]} label="40" tone="danger" size="sm" w={54} h={38} delay={0.5} duration={1} />}
      {DAYS.filter((d) => TOTALS[d]).map((d, i) => (
        <Label key={`t${d}`} x={slotX(d)} y={BASE + 72} mono weight={700} tone="success" show={s >= 4 && !end} delay={s === 4 ? 0.4 + i * 0.35 : 0}>
          {String(TOTALS[d])}
        </Label>
      ))}
      <Label x={slotX(3)} y={BASE + 72} mono weight={700} tone="danger" show={trap} delay={1.6}>
        40
      </Label>
      <Label x={slotX(3) - 32} y={BASE + 115} anchor="start" size="sm" weight={650} tone={trap ? 'danger' : 'warning'} show={s === 5 || trap} delay={trap ? 1.6 : 0.5}>
        {trap ? 'An extra eighth day, and only part of it' : 'Days 6, 7 and 9 are missing from the result'}
      </Label>

      <Table label="result" columns={['day', 'total']} rows={Object.entries(TOTALS).map(([d, t]) => [`2026-03-${d.padStart(2, '0')}`, t])} x={530} y={TY} rowH={48} colW={[200, 120]} highlightRows={{ 0: 'success', 1: 'success', 2: 'success', 3: 'success' }} show={end} delay={0.2} />
    </>
  );
}

export default defineChapter({
  title: 'Total order amount per day for the last 7 days',
  steps: [
    { caption: 'Each order has a date and time in **UTC** (Coordinated Universal Time, the world’s reference clock). We want one total per day for the last 7 days, today included.', duration: 9500 },
    { caption: 'Today minus 6 is 4 March. `WHERE` keeps everything from the **start of 4 March** until just before 11 March begins. The order from 3 March is out.', duration: 9500 },
    { caption: '`::date` cuts off the time. The two orders from 4 March now have **exactly the same value**, so they can be grouped.' },
    {
      caption: '`GROUP BY day` puts each amount with its date. The orders at 23:50 and 00:10 are 20 minutes apart, but they belong to **different days**.',
      duration: 9500,
      checkpoint: {
        prompt: 'One order came on 4 March at 23:50, another on 5 March at 00:10. Are they added together?',
        options: ['Yes, they are 20 minutes apart', 'No, the dates are different'],
        answer: 1,
        explanation: 'After the time is cut off, one value is 4 March and the other is 5 March.',
      },
    },
    { caption: '`SUM(amount)` adds up each group: 50, 25, 60 and 50.' },
    { caption: 'Days 6, 7 and 9 had no orders. There is nothing to group, so the query returns **no row** for them, not a zero.' },
    { caption: 'A common mistake is `NOW() - INTERVAL \'7 days\'`. At 15:00 it starts at 15:00 on 3 March, so the evening order slips in as an **eighth, incomplete day**.', duration: 10500 },
    { caption: 'Four rows, each a complete calendar day. Say it as: *filter from midnight to midnight, cut the time off, then sum per date*.', duration: 8500 },
  ],
  Scene,
});
