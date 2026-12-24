'use client';
import { CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: success = a user's first login, faint = a returning user, info = running total, danger = the wrong sum of daily counts.
const QUERY = `WITH marked AS (
  SELECT day, CASE WHEN ROW_NUMBER() OVER (
      PARTITION BY user_id ORDER BY day) = 1
    THEN 1 ELSE 0 END AS is_new
  FROM logins
)
SELECT day,
  SUM(SUM(is_new)) OVER (ORDER BY day) AS total_users
FROM marked
GROUP BY day ORDER BY day;`;

const LOGINS = [
  ['2026-03-01', 'ana'],
  ['2026-03-01', 'ben'],
  ['2026-03-02', 'ana'],
  ['2026-03-03', 'ben'],
  ['2026-03-03', 'cara'],
  ['2026-03-04', 'cara'],
  ['2026-03-04', 'dev'],
] as const;
const FIRST = [0, 1, 4, 6];
const isNew = (i: number) => FIRST.includes(i);
const DAY_OF = [0, 0, 1, 2, 2, 3, 3] as const;
const DAYS = [
  { day: '2026-03-01', fresh: 2, total: 2, daily: 2, wrong: 2 },
  { day: '2026-03-02', fresh: 0, total: 2, daily: 1, wrong: 3 },
  { day: '2026-03-03', fresh: 1, total: 3, daily: 2, wrong: 5 },
  { day: '2026-03-04', fresh: 1, total: 4, daily: 2, wrong: 7 },
] as const;

const TY = 402;
const RH = 40;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const X = 40;
const FLAG_X = X + 275 + 14;
const DX = 500;
const A_X = DX + 165 + 14;
const B_X = DX + 305 + 14;
const TO_DAY: Point[][] = LOGINS.map((_, i) => [[FLAG_X + 8, rowY(i)], [A_X + 8, rowY(DAY_OF[i]!)]]);
const DOWN: Point[][] = [0, 1, 2].map((i) => [[B_X + 8, rowY(i)], [B_X + 60, rowY(i) + RH / 2], [B_X + 8, rowY(i + 1)]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const wrong = s === 1;
  const last = s === 6;
  const tint: Record<number, Tone> = {};
  if (c.during(2, 4)) FIRST.forEach((i) => (tint[i] = 'success'));

  return (
    <>
      <SceneTitle>Different users so far</SceneTitle>
      <CodeBlock x={40} y={80} w={850} lineH={25.5} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 2: [2, 3], 3: [4], 4: [8, 10], 5: [8], 6: [] })} />

      <Table label={c.at(2) ? 'marked' : 'logins'} columns={c.at(2) ? ['day', 'user_id', 'is_new'] : ['day', 'user_id']} rows={LOGINS.map((r) => (c.at(2) ? [r[0], r[1], ''] : r))} x={X} y={TY} rowH={RH} colW={[165, 110, 95]} highlightRows={tint} />
      {LOGINS.map((_, i) => (
        <Label key={i} x={FLAG_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={isNew(i) ? 'success' : 'faint'} show={isNew(i) ? c.at(2) : c.at(3)} delay={s === 2 && isNew(i) ? 0.5 + FIRST.indexOf(i) * 0.4 : s === 3 ? 0.5 : 0}>
          {isNew(i) ? '1' : '0'}
        </Label>
      ))}

      <Label x={470} y={530} anchor="start" weight={650} tone="accent" wrap={480} show={s === 0}>
        Goal: how many different people have we seen up to each day?
      </Label>
      <Label x={470} y={530} anchor="start" size="sm" weight={650} tone="success" wrap={480} show={s === 2} delay={2.1}>
        1 = first login of this user
      </Label>
      <Label x={470} y={530} anchor="start" size="sm" weight={650} tone="muted" wrap={480} show={s === 3} delay={0.8}>
        0 = seen before, do not count again
      </Label>

      <Table
        label={wrong ? 'wrong: adding daily counts' : last ? 'result' : 'one row per day'}
        columns={wrong ? ['day', 'users', 'added up'] : last ? ['day', 'total_users'] : ['day', 'new users', 'total_users']}
        rows={DAYS.map((d) => (last ? [d.day, ''] : [d.day, '', '']))}
        x={DX}
        y={TY}
        rowH={RH}
        colW={wrong ? [165, 160, 140] : last ? [165, 155] : [165, 140, 150]}
        highlightRows={wrong ? { 3: 'danger' } : {}}
        show={wrong || c.at(4)}
      />
      {DAYS.map((d, i) => (
        <g key={d.day}>
          <Label x={A_X} y={rowY(i)} anchor="start" size="sm" mono show={wrong} delay={0.3 + i * 0.1}>
            {String(d.daily)}
          </Label>
          <Label x={DX + 325 + 14} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone="danger" show={wrong} delay={0.9 + i * 0.4}>
            {String(d.wrong)}
          </Label>
          <Label x={A_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={d.fresh ? 'success' : 'faint'} show={c.during(4, 5)} delay={s === 4 ? 1.5 : 0}>
            {String(d.fresh)}
          </Label>
          <Label key={last ? 'end' : 'run'} x={last ? A_X : B_X} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone="info" show={c.at(5)} delay={s === 5 ? 0.3 + i * 0.8 : 0}>
            {String(d.total)}
          </Label>
        </g>
      ))}
      <Label x={DX} y={rowY(5) + 10} anchor="start" size="sm" weight={650} tone="danger" wrap={460} show={wrong} delay={2.6}>
        7 users? Only four people exist: ana, ben, cara, dev
      </Label>
      <Label x={DX} y={rowY(5) + 10} anchor="start" size="sm" weight={650} tone="info" wrap={460} show={s === 5} delay={3}>
        total so far + new users of the day
      </Label>

      {s === 4 && LOGINS.map((_, i) => <Travel key={i} path={TO_DAY[i]!} label={isNew(i) ? '1' : '0'} tone={isNew(i) ? 'success' : 'muted'} delay={0.3} duration={1.1} absorb />)}
      {s === 5 && DOWN.map((p, i) => <Travel key={i} path={p} label={String(DAYS[i]!.total)} tone="info" delay={0.6 + i * 0.8} duration={0.5} w={44} h={32} absorb />)}
    </>
  );
}

export default defineChapter({
  title: 'Running count of distinct users per day',
  steps: [
    { caption: 'Logins over four days. For each day we want the number of **different** users seen so far. Someone who comes back is not counted again.' },
    { caption: 'A tempting shortcut: count the users of each day, then add the counts up. It ends at 7, but there are only four people. Ana, Ben and Cara were counted twice.', duration: 10500 },
    { caption: 'Each user may count only once, on their **first** login. `ROW_NUMBER` numbers every user\'s logins by date. Number 1 gets the flag 1.' },
    { caption: 'All later logins of the same user get 0. They will add nothing to the total.' },
    { caption: 'The inner `SUM(is_new)` adds the flags of each day. That is the number of **new** users: 2, 0, 1 and 1.' },
    {
      caption: 'The outer `SUM ... OVER (ORDER BY day)` keeps a **running total**. Each day takes the total so far and adds its new users: 2, 2, 3, 4.',
      duration: 10500,
      checkpoint: {
        prompt: 'On March 2 only ana logs in, who was already seen. What is the total for March 2?',
        options: ['1', '2', '3'],
        answer: 1,
        explanation: 'March 2 has 0 new users, so the total stays at 2.',
      },
    },
    { caption: 'Four people by March 4, and every day is present. Say it as: *flag the first login, sum the flags per day, then take a running sum*.', duration: 8500 },
  ],
  Scene,
});
