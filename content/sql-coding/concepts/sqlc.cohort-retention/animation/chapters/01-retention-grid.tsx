'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Roles: January cohort = info, February cohort = success, accent = the month being counted, danger = never came back.
const PART_1 = `WITH visits AS (
  SELECT u.user_id,
    DATE_TRUNC('month', u.signup_date)::date AS cohort,
    DATE_TRUNC('month', l.login_date)::date AS active
  FROM users u
  LEFT JOIN logins l ON l.user_id = u.user_id
)`;
const PART_2 = `SELECT cohort, COUNT(DISTINCT user_id) AS size,
  100 * COUNT(DISTINCT user_id) FILTER (
    WHERE active = cohort + INTERVAL '1 month')
    / COUNT(DISTINCT user_id) AS m1_pct,
  100 * COUNT(DISTINCT user_id) FILTER (
    WHERE active = cohort + INTERVAL '2 months')
    / COUNT(DISTINCT user_id) AS m2_pct
FROM visits GROUP BY cohort ORDER BY cohort;`;

const USERS = [
  [1, '2026-01-05'],
  [2, '2026-01-09'],
  [3, '2026-01-18'],
  [4, '2026-01-27'],
  [5, '2026-02-04'],
  [6, '2026-02-16'],
] as const;
/** Grouped by user so the join arrows do not cross. */
const LOGINS = [
  [1, '2026-02-03'],
  [1, '2026-02-20'],
  [1, '2026-03-05'],
  [2, '2026-02-11'],
  [3, '2026-02-14'],
  [5, '2026-03-02'],
  [6, '2026-04-09'],
] as const;
const VISITS = [
  [1, '2026-01-01', '2026-02-01'],
  [1, '2026-01-01', '2026-02-01'],
  [1, '2026-01-01', '2026-03-01'],
  [2, '2026-01-01', '2026-02-01'],
  [3, '2026-01-01', '2026-02-01'],
  [4, '2026-01-01', null],
  [5, '2026-02-01', '2026-03-01'],
  [6, '2026-02-01', '2026-04-01'],
] as const;

const TX = 40;
const TY = 400;
const RH = 38;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const LX = 470;
const cohortTone = (user: number): Tone => (user <= 4 ? 'info' : 'success');

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const second = c.at(3);
  const once = c.at(4);
  const mark = (n: number) => (n === 2 ? (once ? '✓' : '✓✓') : n === 1 ? '✓' : '');
  const monthCols = c.pick<Record<number, Tone>>({ 0: {}, 4: { 1: 'accent' }, 5: { 2: 'accent' }, 6: {} });
  const cell = (n: number, from: number) => (c.at(from) ? n : '');

  return (
    <>
      <SceneTitle>Monthly retention by cohort</SceneTitle>
      <CodeBlock x={40} y={86} w={860} lineH={34} lang="sql" code={PART_1} focus highlight={c.pick<number[]>({ 0: [], 1: [5, 6], 2: [3, 4] })} show={!second} />
      <CodeBlock x={40} y={86} w={860} lineH={30} lang="sql" code={PART_2} focus highlight={c.pick<number[]>({ 0: [], 3: [1, 8], 4: [2, 3, 4], 5: [5, 6, 7], 6: [] })} show={second} />

      {/* Part 1: users + logins → visits */}
      <Table
        label="users"
        columns={['user_id', 'signup_date']}
        rows={USERS}
        x={TX}
        y={TY}
        rowH={RH}
        colW={[110, 170]}
        highlightRows={s === 0 ? {} : { 0: 'info', 1: 'info', 2: 'info', 3: 'danger', 4: 'success', 5: 'success' }}
        show={c.during(0, 1)}
      />
      <Table label="logins" columns={['user_id', 'login_date']} rows={LOGINS} x={LX} y={TY} rowH={RH} colW={[110, 170]} show={c.during(0, 1)} />
      {LOGINS.map((l, i) => (
        <Arrow key={i} from={[TX + 280, rowY(l[0] - 1)]} to={[LX, rowY(i)]} tone={cohortTone(l[0])} trim={[4, 6]} show={s === 1} delay={0.2 + i * 0.12} />
      ))}
      <Label x={LX + 300} y={rowY(3)} anchor="start" size="sm" tone="danger" weight={650} wrap={210} show={s === 1} delay={1.2}>
        User 4 has no login, but stays in the list
      </Label>
      <Table
        label="visits"
        columns={['user_id', 'cohort', 'active']}
        rows={VISITS}
        x={TX}
        y={TY}
        rowH={RH}
        colW={[110, 170, 170]}
        highlightRows={Object.fromEntries(VISITS.map((v, i) => [i, cohortTone(v[0])]))}
        show={s === 2}
        delay={0.3}
      />
      <Label x={540} y={rowY(2)} anchor="start" size="sm" tone="muted" wrap={400} show={s === 2} delay={0.7}>
        Every date becomes the first day of its month: 2026-02-20 turns into 2026-02-01
      </Label>
      <Label x={540} y={rowY(5)} anchor="start" size="sm" tone="danger" weight={650} wrap={400} show={s === 2} delay={1}>
        User 4 is kept, with NULL
      </Label>

      {/* Part 2: one grid per cohort, then the result */}
      <Table
        label="January cohort: 4 users"
        columns={['user_id', '+1 (Feb)', '+2 (Mar)']}
        rows={[
          [1, mark(2), mark(1)],
          [2, mark(1), ''],
          [3, mark(1), ''],
          [4, '', ''],
        ]}
        x={TX}
        y={TY - 5}
        rowH={RH}
        colW={[110, 130, 130]}
        highlightRows={s === 3 ? { 0: 'info', 1: 'info', 2: 'info', 3: 'info' } : {}}
        highlightCols={monthCols}
        show={second}
      />
      <Table
        label="February cohort: 2 users"
        columns={['user_id', '+1 (Mar)', '+2 (Apr)']}
        rows={[
          [5, mark(1), ''],
          [6, '', mark(1)],
        ]}
        x={LX + 60}
        y={TY - 5}
        rowH={RH}
        colW={[110, 130, 130]}
        highlightRows={s === 3 ? { 0: 'success', 1: 'success' } : {}}
        highlightCols={monthCols}
        show={second}
      />
      <Label x={LX + 60} y={TY + RH * 4 + 6} anchor="start" size="sm" weight={650} tone="accent" show={c.during(4, 5)} delay={0.5}>
        {s === 4 ? '3 of 4 = 75%,  1 of 2 = 50%' : '1 of 4 = 25%,  1 of 2 = 50%'}
      </Label>
      <Table
        label="result"
        columns={['cohort', 'size', 'm1_pct', 'm2_pct']}
        rows={[
          ['2026-01-01', 4, cell(75, 4), cell(25, 5)],
          ['2026-02-01', 2, cell(50, 4), cell(50, 5)],
        ]}
        x={TX}
        y={628}
        rowH={RH}
        colW={[170, 90, 110, 110]}
        highlightRows={{ 0: 'info', 1: 'success' }}
        highlightCols={c.pick<Record<number, Tone>>({ 0: {}, 3: { 1: 'accent' }, 4: { 2: 'accent' }, 5: { 3: 'accent' }, 6: {} })}
        show={second}
        delay={s === 3 ? 0.5 : 0}
      />
      <Label x={LX + 90} y={685} anchor="start" size="sm" weight={650} tone="info" wrap={380} show={s === 6} delay={0.4}>
        75% of January users came back after one month, 25% after two
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Who came back one and two months later',
  steps: [
    {
      caption: 'Six users and their logins. A **cohort** is a group who signed up in the same month. **Retention** is the share of that group who come back later.',
      duration: 9500,
    },
    { caption: 'Part one of the query joins each user to their logins. User 4 never logged in, but `LEFT JOIN` still keeps every user.' },
    {
      caption: '`DATE_TRUNC` with `month` turns each date into the first day of its month. `cohort` is the signup month; `active` is a month when the user logged in.',
      duration: 10500,
    },
    {
      caption: 'Part two groups by cohort. A tick marks a login one month (+1) or two months (+2) after signup. The size counts each user once: **4** in January, **2** in February.',
      duration: 11500,
    },
    {
      caption: 'Month one: `FILTER` counts only users active one month later. User 1 counts **once**, thanks to `DISTINCT`. January: 3 of 4 is **75%**. February: 1 of 2 is **50%**.',
      duration: 12000,
      checkpoint: {
        prompt: 'User 1 logged in twice in February. What is the January cohort’s retention after one month?',
        options: ['50%', '75%', '100%'],
        answer: 1,
        explanation: 'Users 1, 2 and 3 came back. User 1 counts once even with two logins, so it is 3 of 4 users.',
      },
    },
    { caption: 'Month two works the same way with a two-month gap. January: 1 of 4 is **25%**. February: 1 of 2 is **50%**.' },
    {
      caption: 'The final table: one row per signup month. Say it as: *count the distinct users who came back at each month, and divide by the cohort size*.',
      duration: 9000,
    },
  ],
  Scene,
});
