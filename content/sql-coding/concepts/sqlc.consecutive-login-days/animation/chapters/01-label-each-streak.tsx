'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: each streak keeps one tone (info / warning / accent / success); danger = broken by a duplicate.
const QUERY = `WITH marked AS (
  SELECT user_id, login_date - ROW_NUMBER() OVER (
    PARTITION BY user_id ORDER BY login_date)::int AS grp
  FROM logins),
streaks AS (SELECT user_id, COUNT(*) AS days
  FROM marked GROUP BY user_id, grp)
SELECT user_id, MAX(days) AS longest_streak
FROM streaks GROUP BY user_id;`;

type Login = readonly [user: number, day: number, rn: number, grp: string, tone: Tone];
const LOGINS: Login[] = [
  [1, 2, 1, 'Mar 1', 'info'],
  [1, 3, 2, 'Mar 1', 'info'],
  [1, 4, 3, 'Mar 1', 'info'],
  [1, 7, 4, 'Mar 3', 'warning'],
  [2, 1, 1, 'Feb 28', 'success'],
  [2, 4, 2, 'Mar 2', 'accent'],
  [2, 5, 3, 'Mar 2', 'accent'],
];
const TX = 40;
const TY = 398;
const RH = 41;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const dayX = (d: number) => 560 + (d - 1) * 64;
const LANE: Record<number, number> = { 1: 445, 2: 545 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dup = s === 7;
  const grpShown = c.pick({ 0: 0, 2: 3, 3: 4, 4: 7 });
  const cols = ['user_id', 'login_date'];
  const widths = [110, 145];
  if (c.at(1)) {
    cols.push('rn');
    widths.push(60);
  }
  if (c.at(2)) {
    cols.push('grp');
    widths.push(115);
  }
  const tint: Record<number, Tone> = {};
  LOGINS.forEach((l, i) => {
    if (i < grpShown) tint[i] = l[4];
  });
  const main = !dup;
  const strip = main && s <= 4;
  const op = (i: number) => (s === 2 && i > 2 ? 0.35 : 1);

  return (
    <>
      <SceneTitle>Longest login streak per user</SceneTitle>
      <CodeBlock x={40} y={82} w={890} lineH={31} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 2: [2, 3], 5: [5, 6], 6: [7, 8], 7: [4], 8: [7, 8] })} highlightTone={dup ? 'danger' : 'accent'} />

      <Table label={s === 0 ? 'logins' : 'marked'} columns={cols} rows={LOGINS.map((l) => cols.map((_, i) => (i === 0 ? l[0] : i === 1 ? `Mar ${l[1]}` : '')))} x={TX} y={TY} rowH={RH} colW={widths} highlightRows={tint} show={main} />
      {LOGINS.map((l, i) => (
        <Label key={`r${i}`} x={TX + 269} y={rowY(i)} anchor="start" size="sm" mono show={main && c.at(1)} delay={s === 1 ? 0.4 + i * 0.25 : 0} opacity={op(i)}>
          {String(l[2])}
        </Label>
      ))}
      {LOGINS.map((l, i) => (
        <Label key={`g${i}`} x={TX + 329} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={l[4]} show={main && i < grpShown} delay={s === 2 ? 0.4 + i * 0.5 : s === 3 ? 0.6 : s === 4 ? 0.4 + (i - 4) * 0.5 : 0}>
          {l[3]}
        </Label>
      ))}

      {[1, 2].map((u) => (
        <Label key={u} x={485} y={LANE[u]!} anchor="start" size="xs" mono tone="muted" show={strip}>
          {`u${u}`}
        </Label>
      ))}
      {[1, 2].flatMap((u) =>
        [1, 2, 3, 4, 5, 6, 7].map((d) => {
          const i = LOGINS.findIndex((l) => l[0] === u && l[1] === d);
          const on = i >= 0;
          const tone: Tone = !on ? 'faint' : i < grpShown ? LOGINS[i]![4] : 'ink';
          return <Box key={`${u}-${d}`} x={dayX(d)} y={LANE[u]!} w={54} h={54} mono labelSize="sm" label={on ? String(d) : ''} tone={tone} fill={on ? 'soft' : 'none'} dashed={!on} show={strip} />;
        }),
      )}
      <Label x={dayX(4)} y={390} size="xs" mono tone="muted" show={strip}>
        days of March
      </Label>
      <Label key={`n${s}`} x={485} y={650} anchor="start" size="sm" weight={650} tone={c.pick<Tone>({ 0: 'ink', 2: 'info', 3: 'warning', 4: 'accent' })} wrap={480} show={strip} delay={s === 0 ? 0 : s === 2 ? 1.8 : 0.9}>
        {c.pick<string>({
          0: 'Goal: the longest run of days without a missing day',
          1: 'rn = position of the login, per user',
          2: 'Mar 2 - 1, Mar 3 - 2, Mar 4 - 3: always Mar 1',
          3: 'Mar 7 - 4 = Mar 3: a new label',
          4: 'User 2: one single day, then a run of two',
        })}
      </Label>

      <Table
        label="streaks"
        columns={['user_id', 'days']}
        rows={[[1, 3], [1, 1], [2, 1], [2, 2]]}
        x={492}
        y={TY}
        rowH={RH}
        colW={[110, 80]}
        highlightRows={s === 6 || s === 8 ? { 0: 'info', 3: 'accent' } : { 0: 'info', 1: 'warning', 2: 'success', 3: 'accent' }}
        dimRows={s === 6 || s === 8 ? [1, 2] : []}
        show={s === 5 || s === 6 || s === 8}
        delay={s === 5 ? 0.4 : 0}
        stagger={s === 5 ? 0.3 : 0.05}
      />
      <Table label="result" columns={['user_id', 'longest_streak']} rows={[[1, 3], [2, 2]]} x={700} y={TY} rowH={RH} colW={[95, 195]} highlightRows={{ 0: 'info', 1: 'accent' }} show={s === 6 || s === 8} delay={s === 6 ? 0.8 : 0} />

      <Table label="user 1 logs in twice on Mar 3" columns={['login_date', 'rn', 'grp']} rows={[['Mar 2', 1, 'Mar 1'], ['Mar 3', 2, 'Mar 1'], ['Mar 3', 3, 'Feb 28'], ['Mar 4', 4, 'Feb 28']]} x={TX} y={TY} rowH={RH} colW={[150, 60, 120]} highlightRows={{ 0: 'info', 1: 'info', 2: 'danger', 3: 'danger' }} show={dup} />
      <Label x={485} y={rowY(1)} anchor="start" size="sm" weight={650} tone="danger" wrap={480} show={dup} delay={0.6}>
        The 3-day streak splits into 2 and 2
      </Label>
      <Label x={485} y={rowY(3)} anchor="start" size="sm" weight={650} tone="success" wrap={480} show={dup} delay={1.3}>
        Fix: read from (SELECT DISTINCT user_id, login_date FROM logins)
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Give every streak its own label',
  steps: [
    { caption: 'Two users and the days they logged in. A **streak** is a run of days with no day missing. We want the longest streak of each user.' },
    { caption: '`ROW_NUMBER` numbers the logins of each user in date order. The column `rn` holds that position.' },
    { caption: 'Now subtract: date minus row number. In a streak the date and the number both go up by 1, so the difference **stays the same**.', duration: 10000 },
    {
      caption: 'After a missed day the date jumps ahead, but the row number goes up by only 1. The difference changes, and a new streak gets a **new label**.',
      duration: 9500,
      checkpoint: {
        prompt: 'The next login of user 1 is March 7, with row number 4. Is date minus row number still March 1?',
        options: ['Yes, still Mar 1', 'No, it is Mar 3'],
        answer: 1,
        explanation: 'March 7 minus 4 days is March 3. The different value marks the start of another streak.',
      },
    },
    { caption: 'User 2 works the same way: the numbering starts again, and two streaks appear. The label `grp` has no meaning as a date. It only tells streaks apart.', duration: 9000 },
    { caption: 'The second part groups by user and label. `COUNT(*)` gives the **length of each streak** in days.' },
    { caption: '`MAX(days)` keeps the longest one per user: 3 days for user 1 and 2 days for user 2.' },
    { caption: 'One trap: two logins on one day. The number goes up but the date does not, so the streak **breaks**. Remove repeated days first with `DISTINCT`.', duration: 10000 },
    { caption: 'Say it as: *date minus row number is constant inside a streak, so I group by it, count the days, and take the maximum per user*.', duration: 8500 },
  ],
  Scene,
});
