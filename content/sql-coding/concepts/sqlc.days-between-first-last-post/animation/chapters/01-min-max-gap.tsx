'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = a 2021 post, accent = first/last post and their distance, danger = dropped, success = result.
const QUERY = `SELECT user_id,
  MAX(post_date) - MIN(post_date) AS days_between
FROM posts
WHERE post_date >= '2021-01-01'
  AND post_date < '2022-01-01'
GROUP BY user_id
HAVING COUNT(*) >= 2;`;

/** day = days after 25 Dec 2020, the left end of the time line. */
type Post = readonly [user: number, date: string, day: number];
const POSTS: Post[] = [
  [1, '2021-03-01', 66],
  [3, '2020-12-30', 5],
  [1, '2021-01-05', 11],
  [2, '2021-03-10', 75],
  [3, '2021-02-11', 48],
  [1, '2021-01-20', 26],
  [3, '2021-02-01', 38],
];
const TY = 385;
const RH = 42;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const dayX = (d: number) => 460 + d * 6.4;
const LANE: Record<number, number> = { 1: 440, 2: 510, 3: 580 };
const PATHS: Point[][] = POSTS.map((p, i) => [
  [290, rowY(i)],
  [dayX(p[2]), LANE[p[0]]!],
]);

function Span({ user, from, to, text, tone, show, delay = 0 }: { user: number; from: number; to: number; text: string; tone: Tone; show: boolean; delay?: number }) {
  const y = LANE[user]! - 24;
  return (
    <>
      <Arrow from={[dayX(from), y]} to={[dayX(to), y]} tone={tone} trim={[0, 0]} show={show} delay={delay} />
      <Label x={dayX(to) + 14} y={y} anchor="start" size="sm" weight={700} tone={tone} show={show} delay={delay + 0.7}>
        {text}
      </Label>
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tint: Record<number, Tone> = {};
  if (s === 1) POSTS.forEach((_, i) => (tint[i] = i === 1 ? 'danger' : 'info'));
  if (s === 6) tint[1] = 'danger';
  const lanes = c.at(2);

  return (
    <>
      <SceneTitle>Days between first and last post</SceneTitle>
      <CodeBlock x={40} y={86} w={790} lineH={32} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [4, 5], 2: [6], 3: [7], 4: [2], 6: [4, 5], 7: [1, 2] })} />

      <Table label="posts" columns={['user_id', 'post_date']} rows={POSTS.map((p) => [p[0], p[1]])} x={40} y={TY} rowH={RH} colW={[110, 175]} highlightRows={tint} dimRows={s === 6 ? [0, 2, 3, 4, 5, 6] : lanes ? [0, 1, 2, 3, 4, 5, 6] : []} />

      <Label x={400} y={rowY(2)} anchor="start" size="sm" tone="muted" wrap={540} show={s === 0}>
        Goal: users with two or more posts in 2021, and the days between their first and last one
      </Label>
      <Label x={400} y={rowY(1)} anchor="start" size="sm" weight={650} tone="danger" show={s === 1} delay={0.5}>
        A 2020 post: dropped
      </Label>

      {[1, 2, 3].map((u) => (
        <Label key={u} x={375} y={LANE[u]!} anchor="start" size="xs" mono tone="muted" show={lanes} opacity={u === 2 && s >= 4 ? 0.3 : 1}>
          {`user ${u}`}
        </Label>
      ))}
      {[1, 2, 3].map((u) => (
        <Arrow key={u} from={[460, LANE[u]!]} to={[970, LANE[u]!]} tone="faint" trim={[0, 0]} show={lanes && !(u === 2 && s >= 4)} />
      ))}
      <Box x={dayX(7)} y={510} w={3} h={210} tone="muted" show={lanes} />
      <Label x={dayX(7)} y={385} size="xs" tone="muted" show={lanes}>
        1 Jan 2021
      </Label>
      {POSTS.map((p, i) => {
        const edge = s >= 4 && p[0] !== 2 && p[2] !== 26;
        return <Travel key={i} path={PATHS[i]!} w={18} h={18} tone={p[0] === 2 && s >= 3 ? 'danger' : edge ? 'accent' : 'info'} delay={0.2 + i * 0.18} duration={1} show={lanes && i !== 1} />;
      })}
      <Label x={dayX(75) - 24} y={LANE[2]! - 26} anchor="end" size="sm" weight={650} tone="danger" show={s === 3} delay={0.4}>
        only 1 post: dropped
      </Label>
      {[
        ['Jan 5', 11, 1],
        ['Mar 1', 66, 1],
        ['Feb 1', 38, 3],
        ['Feb 11', 48, 3],
      ].map(([t, d, u], i) => (
        <Label key={i} x={dayX(Number(d)) + (t === 'Jan 5' ? 18 : t === 'Feb 11' ? 12 : t === 'Feb 1' ? -12 : 0)} y={LANE[Number(u)]! + 28} size="xs" mono tone="accent" show={s === 4 || s === 5} delay={s === 4 ? 0.3 + i * 0.35 : 0}>
          {String(t)}
        </Label>
      ))}
      <Span user={1} from={11} to={66} text="55 days" tone="accent" show={s === 5 || s === 7} delay={s === 5 ? 0.3 : 0} />
      <Span user={3} from={38} to={48} text="10 days" tone="accent" show={s === 5 || s === 7} delay={s === 5 ? 1.2 : 0} />
      <Travel path={PATHS[1]!} w={18} h={18} tone="danger" delay={0.3} duration={1} show={s === 6} />
      <Span user={3} from={5} to={48} text="43 days: wrong" tone="danger" show={s === 6} delay={1.4} />

      <Table label="result" columns={['user_id', 'days_between']} rows={[[1, 55], [3, 10]]} x={560} y={642} rowH={34} colW={[120, 190]} highlightRows={{ 0: 'success', 1: 'success' }} show={s === 7} delay={0.3} />
    </>
  );
}

export default defineChapter({
  title: 'Filter the year, then last minus first',
  steps: [
    { caption: 'Each row is one post. For users who posted **at least twice in 2021**, we want the number of days from their first to their last post.' },
    { caption: '`WHERE` runs first and keeps only 2021: from 1 January, up to but not including 1 January 2022. One post of user 3 is from 2020, so it goes.', duration: 9000 },
    { caption: '`GROUP BY user_id` collects the posts of each user. Here every user has a line, and each dot is a post on its date.' },
    { caption: '`HAVING COUNT(*) >= 2` checks each group. User 2 has a single post, so there is no "first and last" to compare.' },
    { caption: '`MIN(post_date)` is the earliest date and `MAX(post_date)` is the latest one. The posts in between do not matter.' },
    { caption: 'In PostgreSQL, subtracting two dates gives the **number of days**: 55 for user 1 and 10 for user 3.' },
    {
      caption: 'What if we forget the year filter? The December post becomes the first one, and user 3 gets **43** days. The filter must run before `MIN` and `MAX`.',
      duration: 9500,
      checkpoint: {
        prompt: 'User 3 also posted on 30 December 2020. What happens to their 10 days if we leave out the `WHERE` filter?',
        options: ['It stays 10', 'It grows', 'The user disappears'],
        answer: 1,
        explanation: 'MIN would pick the December post, so the distance to 11 February grows from 10 to 43 days.',
      },
    },
    { caption: 'The final result. Say it as: *filter the year, group by user, keep groups with two posts, and subtract the minimum date from the maximum*.', duration: 8500 },
  ],
  Scene,
});
