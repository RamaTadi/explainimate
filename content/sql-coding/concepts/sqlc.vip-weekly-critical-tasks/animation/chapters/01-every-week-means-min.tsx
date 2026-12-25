'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = a weekly count, warning = the smallest week, accent = number of weeks, success = VIP, danger = the reason a row fails.
const PART1 = `-- 1. weekly: critical tasks per user and week
SELECT user_name, COUNT(*) AS n,
  date_trunc('week', done_on)::date AS wk
FROM tasks WHERE priority = 'critical'
GROUP BY user_name, wk`;
const PART2 = `-- 2. calendar: how many weeks has each month?
SELECT date_trunc('month', wk) AS month,
  COUNT(*) AS weeks
FROM generate_series('2026-02-02'::timestamp,
  '2026-03-30', '7 days') AS wk
GROUP BY month`;
const PART3 = `-- 3. one row per user and month
SELECT w.user_name, c.month::date AS month,
  CASE WHEN MIN(w.n) > 20 AND COUNT(*) = c.weeks
    THEN 'VIP' ELSE 'regular' END AS status
FROM weekly w JOIN calendar c
  ON c.month = date_trunc('month', w.wk)
GROUP BY w.user_name, c.month, c.weeks;`;

const ROWS = [
  { name: 'Ana', month: 'Feb', n: [25, 22, 30, 21], min: 21, minAt: 3, count: 4, weeks: 4 },
  { name: 'Ben', month: 'Feb', n: [40, 45, 20, 38], min: 20, minAt: 2, count: 4, weeks: 4 },
  { name: 'Cy', month: 'Feb', n: [28, 26, null, 31], min: 26, minAt: 1, count: 3, weeks: 4 },
  { name: 'Ana', month: 'Mar', n: [30, 24, 19, 26, 22], min: 19, minAt: 2, count: 5, weeks: 5 },
] as const;
const rowY = (r: number) => 435 + r * 64;
const weekX = (w: number) => 200 + w * 80;
const MIN_X = 620;
const COUNT_X = 725;
const WEEKS_X = 825;
const STATUS_X = 922;
const TO_MIN: Point[][] = ROWS.map((r, i) => [[weekX(r.minAt), rowY(i)], [MIN_X, rowY(i)]]);
const TO_CELL: Point[][][] = ROWS.map((r, i) => r.n.map((_, w) => [[weekX(w), 345], [weekX(w), rowY(i)]]));
const TO_WEEKS: Point[][] = ROWS.map((_, i) => [[600, 230], [WEEKS_X, rowY(i)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grid = c.at(1);
  const bad = (i: number, w: number) => c.at(5) && ((i === 1 && w === 2) || (i === 3 && w === 2));
  return (
    <>
      <SceneTitle>Over 20 critical tasks in every week</SceneTitle>
      <CodeBlock x={40} y={90} w={760} lineH={34} lang="sql" code={PART1} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3, 4, 5] })} show={s <= 1} />
      <CodeBlock x={40} y={90} w={760} lineH={34} lang="sql" code={PART2} focus highlight={[3, 6]} show={s === 2} />
      <CodeBlock x={40} y={90} w={760} lineH={34} lang="sql" code={PART3} focus highlight={c.pick<number[]>({ 0: [], 3: [3, 7], 4: [3], 5: [3, 4], 6: [2, 3, 4] })} show={c.at(3)} />

      <Table label="tasks: one row per finished task" columns={['user_name', 'priority', 'done_on']} rows={[['Ana', 'critical', '2026-02-02'], ['Ana', 'low', '2026-02-02'], ['Ben', 'critical', '2026-02-04'], ['...', '...', '...']]} x={40} y={420} rowH={48} colW={[140, 150, 180]} dimRows={[1]} show={s === 0} />
      <Label x={560} y={530} anchor="start" size="sm" weight={650} tone="muted" wrap={400} show={s === 0}>
        VIP = more than 20 critical tasks in every week of the month
      </Label>

      {ROWS[3].n.map((_, w) => (
        <Label key={w} x={weekX(w)} y={390} size="xs" tone="muted" show={grid}>
          {`wk ${w + 1}`}
        </Label>
      ))}
      {(
        [
          [MIN_X, 'MIN(n)', 3],
          [COUNT_X, 'COUNT(*)', 4],
          [WEEKS_X, 'weeks', 2],
          [STATUS_X, 'status', 5],
        ] as const
      ).map(([x, t, at]) => (
        <Label key={t} x={x} y={390} size="xs" mono tone="muted" show={c.at(at)}>
          {t}
        </Label>
      ))}

      {ROWS.map((r, i) => (
        <g key={`${r.name}${r.month}`}>
          <Label x={40} y={rowY(i)} anchor="start" size="sm" weight={700} show={grid}>
            {`${r.name} ${r.month}`}
          </Label>
          {r.n.map((n, w) => (
            <Box
              key={w}
              x={weekX(w)}
              y={rowY(i)}
              w={68}
              h={48}
              mono
              labelSize="sm"
              label={n === null ? undefined : String(n)}
              tone={n === null ? (s >= 4 ? 'danger' : 'faint') : bad(i, w) ? 'danger' : c.during(3, 3) && w === r.minAt ? 'warning' : 'info'}
              fill={n === null ? 'none' : 'soft'}
              strokeWidth={n === null ? 'hair' : 'base'}
              show={grid}
              delay={s === 1 && n !== null ? 0.3 + w * 0.5 + 0.7 : 0}
            />
          ))}
          {s === 1 && r.n.map((n, w) => (n === null ? null : <Travel key={`t${w}`} path={TO_CELL[i]![w]!} w={16} h={16} tone="info" delay={0.3 + w * 0.5} duration={0.7} absorb />))}
          <Label x={MIN_X} y={rowY(i)} size="sm" mono weight={700} tone={c.at(5) && r.min <= 20 ? 'danger' : 'warning'} show={c.at(3)} delay={s === 3 ? 1.1 + i * 0.4 : 0}>
            {String(r.min)}
          </Label>
          <Label x={COUNT_X} y={rowY(i)} size="sm" mono weight={700} tone={r.count !== r.weeks ? 'danger' : 'accent'} show={c.at(4)} delay={s === 4 ? 0.4 + i * 0.3 : 0}>
            {String(r.count)}
          </Label>
          <Label x={WEEKS_X} y={rowY(i)} size="sm" mono weight={700} tone="accent" show={c.at(2)} delay={s === 2 ? 1.1 + (i === 3 ? 0.6 : 0) : 0}>
            {String(r.weeks)}
          </Label>
          <Label x={STATUS_X} y={rowY(i)} size="sm" weight={700} tone={i === 0 ? 'success' : 'muted'} show={c.at(5)} delay={s === 5 ? 0.4 + i * 0.5 : 0}>
            {i === 0 ? 'VIP' : 'regular'}
          </Label>
          {s === 2 && <Travel path={TO_WEEKS[i]!} label={i === 3 ? 'Mar: 5' : 'Feb: 4'} tone="accent" delay={0.2 + (i === 3 ? 0.6 : 0)} duration={0.9} absorb />}
          {s === 3 && <Travel path={TO_MIN[i]!} label={String(r.min)} tone="warning" delay={0.3 + i * 0.4} duration={0.8} absorb />}
        </g>
      ))}
      <Label x={weekX(2)} y={rowY(2)} size="xs" tone={s >= 4 ? 'danger' : 'muted'} show={grid} delay={s === 1 ? 2 : 0}>
        no row
      </Label>

      <Label x={40} y={700} anchor="start" size="sm" weight={650} tone={s === 5 ? 'danger' : s === 6 ? 'success' : 'accent'} wrap={920} show={grid}>
        {c.pick<string>({
          0: '',
          1: 'One number per user and week. A week with no tasks has no row.',
          2: 'A week belongs to the month of its Monday',
          3: 'If the smallest week is above 20, every week is',
          4: 'Cy: 3 weeks found, but February has 4',
          5: 'Ben: 20 is not more than 20. Cy: a week is missing. Ana in March: 19.',
          6: 'Smallest week above 20, and no week missing',
        })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Every week above 20 means: the smallest week is above 20',
  steps: [
    { caption: 'Each row is one finished task. A user is a **VIP** for a month if **every week** of it has more than 20 critical tasks.', duration: 8000 },
    { caption: 'Keep the critical tasks and count them per user and week. `date_trunc` turns each date into the Monday of its week.', duration: 9000 },
    { caption: 'We also need to know how many weeks each month has. A small **calendar** lists all Mondays and counts them: 4 in February, 5 in March.', duration: 9000 },
    { caption: 'Now group by user and month. "Every week is above 20" is the same as "the **smallest** week is above 20", so one `MIN` tests them all.', duration: 9000 },
    {
      caption: '`MIN` cannot see a week that has no row. So we also compare `COUNT(*)` with the calendar. Cy has 3 weeks out of 4.',
      duration: 9000,
      checkpoint: {
        prompt: 'Cy\'s smallest weekly count is 26, but one February week has no row at all. Should Cy be a VIP?',
        options: ['Yes, 26 is above 20', 'No, one week had zero tasks'],
        answer: 1,
        explanation: 'No row means no tasks that week. MIN ignores it, so the query must also check that no week is missing.',
      },
    },
    { caption: 'Both tests must pass. Only Ana in February does. Ben fails with exactly 20, and Ana loses the status in March because of one week with 19.', duration: 10000 },
    { caption: 'The final result has one VIP. Say it as: *count per week, check that the smallest week is above 20, and check that no week is missing*.', duration: 8500 },
  ],
  Scene,
});
