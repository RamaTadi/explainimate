'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

// Roles: success = ok post, danger = failed post, accent = the previous status being handed on, muted = left out.
const QUERY = `SELECT ROUND(100.0 * AVG(CASE WHEN status = 'ok'
    THEN 1 ELSE 0 END), 1) AS success_pct
FROM (
  SELECT status, LAG(status) OVER (
    PARTITION BY user_id ORDER BY posted_at) AS prev
  FROM posts
) AS t
WHERE prev = 'failed';`;

interface Post {
  user: 0 | 1;
  pos: number;
  day: string;
  status: 'ok' | 'failed';
  prev: 'ok' | 'failed' | 'NULL';
}
const POSTS: Post[] = [
  { user: 0, pos: 0, day: 'Apr 1', status: 'failed', prev: 'NULL' },
  { user: 0, pos: 1, day: 'Apr 2', status: 'ok', prev: 'failed' },
  { user: 0, pos: 2, day: 'Apr 3', status: 'failed', prev: 'ok' },
  { user: 1, pos: 0, day: 'Apr 1', status: 'ok', prev: 'NULL' },
  { user: 1, pos: 1, day: 'Apr 2', status: 'failed', prev: 'ok' },
  { user: 1, pos: 2, day: 'Apr 4', status: 'failed', prev: 'failed' },
  { user: 1, pos: 3, day: 'Apr 5', status: 'ok', prev: 'failed' },
];
const LANE_Y = [418, 566];
const X = (pos: number) => 235 + pos * 205;
const at = (p: Post): Point => [X(p.pos), LANE_Y[p.user]!];
const ANSWER: Point = [810, 690];
/** The status leaves its box and lands in the "prev" line of the next post. */
const HAND: Point[][] = POSTS.map((p, i) => (p.pos === 0 ? [at(p), at(p)] : [at(POSTS[i - 1]!), [X(p.pos) + 24, LANE_Y[p.user]! + 50]]));
const FLY: Point[][] = POSTS.map((p) => [[X(p.pos), LANE_Y[p.user]! + 50], ANSWER]);
const KEPT = POSTS.filter((p) => p.prev === 'failed');

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const note = c.pick<string>({
    0: 'Goal: success rate of posts right after a failed one',
    1: 'User 1: each status is handed to the next post',
    2: 'User 2: the same, inside user 2’s own posts',
    3: 'Three posts come after a failed one',
    4: 'ok becomes 1, failed becomes 0',
    5: '(1 + 0 + 1) ÷ 3',
    6: '2 ÷ 4 failed posts: one of them has no next post',
    7: '2 of the 3 posts after a failure succeeded',
  });

  return (
    <>
      <SceneTitle>What happens after a failed post?</SceneTitle>
      <CodeBlock x={40} y={86} w={830} lineH={28} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 1: [4, 5], 3: [8], 4: [1, 2], 6: [8], 7: [1, 2] })} highlightTone={trap ? 'danger' : 'accent'} />

      {LANE_Y.map((y, u) => (
        <g key={y}>
          <Label x={40} y={y} anchor="start" size="sm" weight={700}>
            {`user ${u + 1}`}
          </Label>
          <Label x={40} y={y + 50} anchor="start" size="sm" mono tone="muted" show={c.at(1 + u) && !trap}>
            {s >= 4 ? 'flag' : 'prev'}
          </Label>
        </g>
      ))}
      {POSTS.map((p, i) => {
        const [x, y] = at(p);
        const kept = p.prev === 'failed';
        const failed = p.status === 'failed';
        const dim = (s >= 3 && !trap && !kept) || (trap && !failed);
        const handStep = p.user + 1;
        const flag = s >= 4 && !trap && kept;
        const lost = trap && i === 2;
        return (
          <g key={i}>
            <Label x={x} y={y - 42} size="xs" tone="muted" opacity={dim ? 0.3 : 1}>
              {p.day}
            </Label>
            {p.pos > 0 && <Arrow from={[X(p.pos - 1) + 66, y]} to={[x - 66, y]} tone="faint" width="hair" />}
            <Box x={x} y={y} w={124} h={48} label={p.status} labelSize="sm" mono tone={failed ? 'danger' : 'success'} fill="soft" opacity={dim ? 0.25 : 1} glow={(s === 3 && kept) || lost} glowTone={lost ? 'danger' : 'accent'} />
            <Label key={flag ? 'f' : 'p'} x={x} y={y + 50} size="sm" mono weight={flag ? 750 : 600} tone={flag ? 'accent' : p.prev === 'NULL' ? 'muted' : 'ink'} opacity={dim ? 0.3 : 1} show={s >= handStep && !trap && (s <= 3 || kept)} delay={s === handStep ? (p.pos === 0 ? 0.2 : 0.4 + p.pos * 0.9) : 0}>
              {flag ? (p.status === 'ok' ? '1' : '0') : p.prev}
            </Label>
            {lost && (
              <Label x={x + 84} y={y} anchor="start" size="sm" weight={650} tone="danger" delay={0.6}>
                no next post
              </Label>
            )}
          </g>
        );
      })}
      {POSTS.map((p, i) => (p.pos > 0 && s === p.user + 1 ? <Travel key={`h${i}`} path={HAND[i]!} label={POSTS[i - 1]!.status} tone="accent" delay={0.4 + (p.pos - 1) * 0.9} duration={0.85} absorb /> : null))}

      <Label x={620} y={690} anchor="start" size="sm" mono tone="muted" show={c.at(5)}>
        success_pct
      </Label>
      <Label key={trap ? 'bad' : 'good'} x={ANSWER[0]} y={ANSWER[1]} anchor="start" size="lg" mono weight={750} tone={trap ? 'danger' : 'success'} show={c.at(5)} delay={s === 5 ? 2.2 : trap ? 0.9 : 0}>
        {trap ? '50.0' : '66.7'}
      </Label>
      {s === 5 && KEPT.map((p, k) => <Travel key={`v${k}`} path={FLY[POSTS.indexOf(p)]!} label={p.status === 'ok' ? '1' : '0'} tone="accent" delay={0.3 + k * 0.45} duration={0.95} absorb />)}

      <Label key={s} x={40} y={690} anchor="start" size="sm" weight={650} tone={trap ? 'danger' : s === 7 ? 'success' : 'accent'} wrap={c.at(5) ? 540 : 920} delay={s === 5 ? 2.2 : 0.4}>
        {note}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the success rate of a post that follows a failed post',
  steps: [
    { caption: 'Two users and their posts in order. Some posts failed. If a post comes **right after a failed one**, how often does it succeed?' },
    { caption: '`LAG(status)` reads the status of the post before. For user 1, each status moves on to the next post. The first post has nothing before it, so it gets **NULL**.', duration: 8500 },
    { caption: '`PARTITION BY user_id` starts fresh for user 2. Their first post does not see anything from user 1.' },
    { caption: 'The outer query keeps posts where `prev` is failed. Three posts are left, and all the others are out.' },
    { caption: '`CASE` gives each remaining post a number: **1** if it is ok, **0** if it failed again.' },
    {
      caption: '`AVG` adds the numbers and divides by how many there are. 2 divided by 3 is **66.7 percent**. The average of ones and zeros is a success rate.',
      duration: 8500,
      checkpoint: {
        prompt: 'The three flags are 1, 0 and 1. What does their average tell us?',
        options: ['The share of posts that succeeded', 'The number of posts that succeeded'],
        answer: 0,
        explanation: 'The sum counts the successes, and dividing by the number of rows makes it a share: 2 of 3.',
      },
    },
    { caption: 'The common mistake is to divide by all **4 failed posts**. User 1’s last post failed and has no next post, so it says nothing about what happens afterwards.', duration: 9500 },
    { caption: 'The result: 66.7 percent. Say it as: *lag the status per user, keep rows after a failure, average the success flag*.' },
  ],
  Scene,
});
