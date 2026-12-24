'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: accent = the previous day being looked up, success = kept, danger = dropped or wrong, info = a purchase day on the calendar.
const QUERY = `SELECT user_id
FROM (
  SELECT user_id, day, LAG(day) OVER w AS prev_day,
    ROW_NUMBER() OVER w AS n
  FROM (SELECT DISTINCT user_id, day
        FROM purchases) AS days
  WINDOW w AS (PARTITION BY user_id ORDER BY day)
) AS numbered
WHERE n = 2 AND day - prev_day <= 7;`;
const WRONG = `SELECT DISTINCT a.user_id
FROM purchases a JOIN purchases b
  ON b.user_id = a.user_id
 AND b.day - a.day BETWEEN 1 AND 7;`;

/** [user, March day, n, previous day] after DISTINCT. */
const DAYS = [
  [1, 2, 1, null],
  [1, 9, 2, 2],
  [2, 1, 1, null],
  [2, 12, 2, 1],
  [2, 15, 3, 12],
  [3, 5, 1, null],
] as const;
const RAW = [...DAYS.map((d) => [d[0], d[1]] as const), [3, 5] as const];

const TX = 40;
const TY = 424;
const RH = 36;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const COL = [105, 95, 65, 120];
const DAY_X = TX + 105 + 40;
const N_X = TX + 200 + 14;
const PREV_X = TX + 265 + 14;

const CX = 540;
const dayX = (d: number) => CX + (d - 1) * 28;
const laneY = (u: number) => 475 + (u - 1) * 86;
const DROPS: Record<number, Point[]> = { 1: [[DAY_X, rowY(0)], [PREV_X + 36, rowY(1)]], 3: [[DAY_X, rowY(2)], [PREV_X + 36, rowY(3)]], 4: [[DAY_X, rowY(3)], [PREV_X + 36, rowY(4)]] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const rows = s === 0 ? RAW : DAYS;
  const cols = s >= 2 && !trap ? ['user_id', 'day', 'n', 'prev_day'] : ['user_id', 'day'];

  const tint = c.pick<Record<number, Tone>>({
    0: {},
    1: { 5: 'accent' },
    2: {},
    4: { 1: 'success', 3: 'danger' },
    5: { 5: 'danger' },
    6: { 3: 'danger', 4: 'danger' },
    7: { 1: 'success' },
  });
  const dim = c.pick<number[]>({ 0: [], 4: [0, 2, 4, 5], 5: [0, 1, 2, 3, 4], 6: [0, 1, 2, 5], 7: [0, 2, 3, 4, 5] });
  const laneOn = (u: number) => c.pick<number[]>({ 0: [1, 2, 3], 5: [3], 6: [2], 7: [1] }).includes(u);
  const fade = (i: number) => (dim.includes(i) ? 0.3 : 1);

  return (
    <>
      <SceneTitle>Back within 7 days of the first purchase</SceneTitle>
      <CodeBlock x={40} y={86} w={830} lineH={30} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [5, 6], 2: [4, 7], 3: [3, 7], 4: [9], 7: [1] })} show={!trap} />
      <CodeBlock x={40} y={86} w={830} lineH={30} lang="sql" code={WRONG} title="wrong: any two purchases" focus highlight={[4]} highlightTone="danger" show={trap} />

      <Table
        label={s === 0 || trap ? 'purchases (March)' : 'days (March)'}
        columns={cols}
        rows={rows.map((r) => [r[0], r[1], '', ''].slice(0, cols.length))}
        rowKeys={rows.map((_, i) => i)}
        x={TX}
        y={TY}
        rowH={RH}
        colW={COL.slice(0, cols.length)}
        highlightRows={tint}
        dimRows={dim}
      />
      {DAYS.map((d, i) => (
        <Label key={`n${i}`} x={N_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} opacity={fade(i)} show={s >= 2 && !trap} delay={s === 2 ? 0.4 + i * 0.25 : 0}>
          {String(d[2])}
        </Label>
      ))}
      {DAYS.map((d, i) => (
        <Label key={`p${i}`} x={PREV_X} y={rowY(i)} anchor="start" size="sm" mono tone={d[3] === null ? 'muted' : 'accent'} opacity={fade(i)} show={s >= 3 && !trap} delay={s === 3 ? (d[3] === null ? 0.3 : 1.35) : 0}>
          {d[3] === null ? 'NULL' : String(d[3])}
        </Label>
      ))}
      {s === 3 && [1, 3, 4].map((i) => <Travel key={i} path={DROPS[i]!} label={String(DAYS[i]![3])} tone="accent" delay={0.4} duration={1} absorb />)}

      {[1, 2, 3].map((u) => (
        <Label key={`u${u}`} x={CX - 26} y={laneY(u) - 34} anchor="start" size="xs" mono tone="muted" opacity={laneOn(u) ? 1 : 0.3}>
          {`user ${u}`}
        </Label>
      ))}
      {[1, 2, 3].map((u) => (
        <Arrow key={`l${u}`} from={[CX - 24, laneY(u)]} to={[dayX(15) + 26, laneY(u)]} head="none" tone="faint" trim={0} />
      ))}
      {/* Two purchases on one day: the second chip merges into the first. */}
      <Box x={dayX(5) + (s === 0 ? 40 : 0)} y={laneY(3)} w={38} h={34} tone="info" label="5" mono labelSize="xs" show={s === 0} />
      {DAYS.map((d, i) => (
        <Box key={i} x={dayX(d[1])} y={laneY(d[0])} w={38} h={34} tone={tint[i] ?? 'info'} label={String(d[1])} mono labelSize="xs" opacity={laneOn(d[0]) ? 1 : 0.3} />
      ))}
      {s === 1 && <Travel key="dup" path={[[dayX(5) + 40, laneY(3)], [dayX(5), laneY(3)]]} label="5" tone="accent" size="xs" w={38} h={34} delay={0.3} duration={0.9} absorb />}

      <Label x={(dayX(2) + dayX(9)) / 2} y={laneY(1) - 24} size="sm" weight={700} tone="success" show={s === 4 || s === 7} delay={s === 4 ? 0.5 : 0}>
        7 days
      </Label>
      <Label x={(dayX(1) + dayX(12)) / 2} y={laneY(2) - 24} size="sm" weight={700} tone="danger" show={s === 4} delay={1.3}>
        11 days
      </Label>
      <Label x={dayX(13.5)} y={laneY(2) - 34} size="sm" weight={700} tone="danger" show={trap} delay={0.5}>
        3 days
      </Label>

      <Label key={`k${s}`} x={CX - 26} y={715} anchor="start" size="sm" weight={650} tone={s === 5 || trap ? 'danger' : s === 4 || s === 7 ? 'success' : 'accent'} wrap={450} delay={s === 4 ? 1.9 : 0.4}>
        {c.pick<string>({
          0: 'Who came back 1 to 7 days later?',
          1: 'Same user, same day: one row',
          2: 'n = 2 is the second day',
          3: 'Each day moves one row down',
          4: 'Only user 1 passes',
          5: 'No second day to compare',
          6: 'These are days two and three',
          7: 'Result: user 1',
        })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find users who bought again within 7 days of their first purchase',
  steps: [
    { caption: 'Seven purchases in March by three users. Whose **second purchase day** came 1 to 7 days after their first?' },
    { caption: 'User 3 bought twice on March 5. We count *days*, not purchases, so `DISTINCT` keeps that day only once.' },
    { caption: '`ROW_NUMBER` numbers the days of each user in order. `n = 1` is the first purchase day and `n = 2` is the second.' },
    { caption: '`LAG(day)` reads the day **one row above**, for the same user. The first day has nothing above it, so it gets **NULL**, which means "no value".', duration: 8500 },
    { caption: 'Keep only `n = 2` and subtract. User 1: 9 − 2 is **7 days**, kept. User 2: 12 − 1 is **11 days**, dropped.', duration: 8500 },
    { caption: 'User 3 has only one purchase day. There is no row with `n = 2`, so user 3 cannot be in the result.' },
    {
      caption: 'A common wrong answer compares **any** two purchases. March 12 and 15 are 3 days apart, so it returns user 2 too. But those are the second and third days.',
      duration: 10500,
      checkpoint: {
        prompt: 'What if we join purchases to itself and accept any two that are 1 to 7 days apart? Who is returned?',
        options: ['Only user 1', 'Users 1 and 2', 'All three users'],
        answer: 1,
        explanation: 'User 2 bought on March 12 and March 15, 3 days apart, but neither was the first purchase.',
      },
    },
    { caption: 'The answer is user 1. Say it as: *distinct days, number them per user, then compare day two with day one*.', duration: 8000 },
  ],
  Scene,
});
