'use client';
import { BarChart, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: each user keeps one tone in the first grouping; accent = tweet_count 1, success = tweet_count 3; danger = dropped.
const QUERY = `SELECT tweet_count, COUNT(*) AS users
FROM (
  SELECT user_id, COUNT(*) AS tweet_count
  FROM tweets
  WHERE tweet_date >= '2022-01-01'
    AND tweet_date < '2023-01-01'
  GROUP BY user_id
) AS per_user
GROUP BY tweet_count
ORDER BY tweet_count;`;

type Tweet = readonly [id: number, user: number, date: string];
const STORED: Tweet[] = [
  [1, 11, '2022-01-05'],
  [2, 12, '2022-02-10'],
  [3, 11, '2022-03-15'],
  [4, 13, '2021-12-30'],
  [5, 13, '2022-06-01'],
  [6, 14, '2022-08-20'],
  [7, 11, '2022-12-31'],
];
const IN_2022 = STORED.filter((t) => t[2].startsWith('2022'));
const GROUPED = [...IN_2022].sort((a, b) => a[1] - b[1] || a[0] - b[0]);
const USER_TONE: Record<number, Tone> = { 11: 'info', 12: 'warning', 13: 'accent', 14: 'success' };
const PER_USER = [
  [11, 3],
  [12, 1],
  [13, 1],
  [14, 1],
] as const;
const BY_COUNT = [PER_USER[1], PER_USER[2], PER_USER[3], PER_USER[0]] as const;

const TY = 430;
const RH = 38;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const PX = 455;
const RX = 755;
/** Middle row of each user's group in the grouped tweets → that user's row in per_user. */
const TO_USER: Point[][] = [1, 3, 4, 5].map((g, u) => [[390, rowY(g)], [PX + 170, rowY(u)]]);
const TO_RESULT: Point[][] = [
  [[PX + 235, rowY(1)], [RX + 170, rowY(0)]],
  [[PX + 235, rowY(3)], [RX + 170, rowY(1)]],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = s <= 1 ? STORED : GROUPED;
  const users = s >= 4 ? BY_COUNT : PER_USER;

  const tint: Record<number, Tone> = {};
  rows.forEach((t, i) => {
    if (s === 1) tint[i] = t[0] === 4 ? 'danger' : 'success';
    if (c.during(2, 3)) tint[i] = USER_TONE[t[1]]!;
  });
  const userTint: Record<number, Tone> = {};
  users.forEach((u, i) => {
    if (s === 3) userTint[i] = USER_TONE[u[0]]!;
    if (c.during(4, 5)) userTint[i] = u[1] === 1 ? 'accent' : 'success';
  });

  return (
    <>
      <SceneTitle>How many users posted how many tweets?</SceneTitle>
      <CodeBlock x={40} y={86} w={720} lineH={27} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [5, 6], 2: [7], 3: [3], 4: [9], 5: [1], 6: [4], 7: [1, 10] })} />

      <Table label="tweets" columns={['tweet_id', 'user_id', 'tweet_date']} rows={rows} rowKeys={rows.map((t) => t[0])} x={40} y={TY} rowH={RH} colW={[115, 105, 165]} highlightRows={tint} dimRows={c.during(4, 5) ? [0, 1, 2, 3, 4, 5] : []} show={s <= 6} />
      <Label x={455} y={rowY(2)} anchor="start" weight={650} tone="accent" wrap={500} show={s === 0}>
        Goal: one row per number of tweets, with how many users posted that many
      </Label>
      <Label x={455} y={rowY(3)} anchor="start" size="sm" weight={650} tone="danger" show={s === 1} delay={0.4}>
        Tweet 4 is from 2021: dropped
      </Label>
      <Label x={455} y={rowY(2)} anchor="start" size="sm" weight={650} tone="accent" wrap={480} show={s === 2}>
        First grouping: one group per user
      </Label>

      <Table label="per_user" columns={['user_id', 'tweet_count']} rows={users} rowKeys={users.map((u) => u[0])} x={PX} y={TY} rowH={RH} colW={[105, 155]} highlightRows={userTint} show={c.during(3, 6)} delay={s === 3 ? 1.3 : 0} />
      {s === 3 && PER_USER.map((u, i) => <Travel key={u[0]} path={TO_USER[i]!} label={`${u[1]}`} tone={USER_TONE[u[0]]!} delay={0.3 + i * 0.12} duration={1} absorb />)}
      <Label x={PX} y={rowY(5)} anchor="start" size="sm" weight={650} tone="accent" wrap={480} show={s === 4}>
        Second grouping: users with the same count sit together
      </Label>

      <Table label="result" columns={['tweet_count', 'users']} rows={[[1, 3], [3, 1]]} x={RX} y={TY} rowH={RH} colW={[145, 80]} highlightRows={{ 0: 'accent', 1: 'success' }} show={s >= 5} delay={s === 5 ? 1.2 : 0} />
      {s === 5 && (
        <>
          <Travel path={TO_RESULT[0]!} label="3 users" tone="accent" delay={0.3} duration={1} absorb />
          <Travel path={TO_RESULT[1]!} label="1 user" tone="success" delay={0.45} duration={1} absorb />
        </>
      )}
      <Label x={PX} y={rowY(6)} anchor="start" size="sm" weight={650} tone="danger" wrap={500} show={s === 6} delay={0.3}>
        A user with no tweets in 2022 has no row here, so there is no group for 0
      </Label>

      <BarChart bars={[{ label: '1 tweet', value: 3, tone: 'accent' }, { label: '3 tweets', value: 1, tone: 'success' }]} x={90} y={470} w={480} h={200} yLabel="users" show={s === 7} delay={0.3} />
    </>
  );
}

export default defineChapter({
  title: 'Count users by how many tweets they posted in 2022',
  steps: [
    { caption: 'Seven tweets. We want a **histogram**: for each number of tweets posted in 2022, how many users posted exactly that many?' },
    { caption: 'The inner query runs first. `WHERE` keeps the year 2022: from January 1, up to but not including January 1 of the next year. Tweet 4 is dropped.', duration: 8500 },
    { caption: 'The first `GROUP BY` puts tweets of the same user together.' },
    { caption: '`COUNT(*)` counts each group. The small table `per_user` has **one row per user**: user 11 has 3 tweets, the others have 1.' },
    { caption: 'Now treat that count like any other column. The second `GROUP BY tweet_count` puts users with the **same count** together.' },
    {
      caption: 'Count again, and this time the rows are **users**. Three users posted 1 tweet, and one user posted 3.',
      duration: 8500,
      checkpoint: {
        prompt: 'The outer `COUNT(*)` counts the rows of `per_user`. What is one row there?',
        options: ['One tweet', 'One user', 'One day'],
        answer: 1,
        explanation: 'The inner query already squeezed the tweets into one row per user, so the outer count gives users.',
      },
    },
    { caption: 'One thing to check: a user who posted nothing has no rows in `tweets`. To show the zero group, start from a `users` table and `LEFT JOIN` the tweets.', duration: 9000 },
    { caption: 'The finished histogram. Say it as: *count tweets per user, then count users per count*.' },
  ],
  Scene,
});
