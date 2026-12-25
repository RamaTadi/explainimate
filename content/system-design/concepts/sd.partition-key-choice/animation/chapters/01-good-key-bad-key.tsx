'use client';
import { BarChart, Box, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   shards ink · the key under test accent · an overloaded shard danger · an even spread success
 *   queries in flight warning
 * All counts are illustrative: 100 orders spread over 4 shards.
 */

type Candidate = { key: string; note: string; bars: number[]; even: boolean; inQueries: string };
const CANDIDATES: Record<number, Candidate> = {
  1: { key: 'country', note: 'few values; one country has most orders', bars: [70, 15, 10, 5], even: false, inQueries: 'rarely' },
  2: { key: 'order date', note: 'every new order is "today": all writes hit the newest shard', bars: [0, 0, 0, 100], even: false, inQueries: 'sometimes' },
  3: { key: 'user id (hashed)', note: 'millions of values, none dominant', bars: [26, 24, 25, 25], even: true, inQueries: 'yes' },
};
const SHARD_X = [200, 400, 600, 800];
const NODE_Y = 470;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cand = CANDIDATES[s];
  const chart = s >= 1 && s <= 3;

  return (
    <>
      <SceneTitle sub="orders table, 4 shards: which column decides where a row goes?">Choosing a shard key</SceneTitle>

      {/* step 0: the two goals */}
      <Box x={300} y={330} w={400} h={90} label="1. spreads rows and load evenly" labelSize="sm" tone="success" fill="soft" show={s === 0} delay={0.3} />
      <Box x={720} y={330} w={400} h={90} label="2. appears in most queries" labelSize="sm" tone="info" fill="soft" show={s === 0} delay={0.8} />

      {/* steps 1-3: candidates and the spread they produce */}
      {cand && <Box key={`k${s}`} x={500} y={175} w={600} h={56} label={`shard key = ${cand.key}`} labelSize="md" mono tone="accent" fill="soft" from="scale" />}
      {cand && (
        <BarChart
          key={`b${s}`}
          x={140}
          y={260}
          w={720}
          h={300}
          max={100}
          yLabel={s === 2 ? "today's writes per shard (illustrative)" : 'orders per shard (illustrative)'}
          bars={cand.bars.map((v, i) => ({ label: `shard ${i + 1}`, value: v, tone: (cand.even ? 'success' : v >= 50 ? 'danger' : 'muted') as Tone }))}
          delay={0.5}
        />
      )}
      {cand && (
        <Label key={`n${s}`} x={500} y={640} size="sm" tone={cand.even ? 'success' : 'danger'} weight={650} wrap={900} delay={1.6}>
          {cand.note}
        </Label>
      )}

      {/* step 4: the second goal, queries */}
      {SHARD_X.map((x, i) => (
        <NetNode key={x} kind="db" x={x} y={NODE_Y} size={84} label={`shard ${i + 1}`} tone="ink" show={s === 4} active={false} glow={s === 4 && i === 2} />
      ))}
      <Box x={290} y={210} w={380} h={52} label="orders of user 42" labelSize="sm" mono tone="success" fill="soft" show={s === 4} />
      <Box x={710} y={210} w={380} h={52} label="orders placed today" labelSize="sm" mono tone="danger" fill="soft" show={s === 4} delay={2.2} />
      {s === 4 && <Travel key="q1" path={[[290, 240], [290, 330], [SHARD_X[2]!, 330], [SHARD_X[2]!, NODE_Y - 48]] as Point[]} delay={0.6} duration={1.3} label="user 42" absorb />}
      {s === 4 && SHARD_X.map((x, i) => <Travel key={`q2-${i}`} path={[[710, 240], [710, 360], [x, 360], [x, NODE_Y - 48]] as Point[]} delay={2.8} duration={1.4} label="today?" absorb />)}
      <Label x={500} y={620} size="sm" tone="ink" wrap={900} show={s === 4} delay={1.6}>
        key in the query: one shard answers
      </Label>
      <Label x={500} y={660} size="sm" tone="danger" wrap={900} show={s === 4} delay={4.2}>
        key not in the query: every shard is asked
      </Label>

      {/* steps 5-6: checklist */}
      {[
        { t: 'many distinct values', d: 'user id, not country' },
        { t: 'no value much more common than others', d: 'no single giant customer or country' },
        { t: 'not always increasing', d: 'not a timestamp or auto-increment id on its own' },
        { t: 'in your most common queries', d: 'so most requests touch one shard' },
      ].map((o, i) => (
        <Box key={o.t} x={500} y={210 + i * 105} w={760} h={80} label={o.t} sub={o.d} labelSize="sm" tone="success" fill="soft" show={s >= 5} delay={0.3 + i * 0.4} />
      ))}
      <Label x={500} y={700} size="sm" tone="muted" show={s === 6}>
        a single overloaded shard is called a hot shard
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Good key, bad key',
  steps: [
    {
      caption: 'An orders table is sharded across 4 servers. The **shard key** is the column whose value decides which shard holds each row. A good key meets two goals: it **spreads** rows and load evenly, and it appears in most queries.',
      duration: 11000,
    },
    {
      caption: 'Try **country**. There are only a few values, and one country places most orders, so one shard holds 70 of 100 orders (illustrative) and does most of the work. An overloaded shard like this is called a **hot shard**.',
      duration: 11500,
    },
    {
      caption: 'Try **order date**, split by date ranges. The rows spread over time, but every **new** order is dated today, so all of today\'s writes land on the newest shard while the others sit idle. Any key that always increases does this.',
      duration: 12000,
    },
    {
      caption: 'Try **user id**, hashed (scrambled into a number) so neighbouring ids land on different shards. There are millions of users and none dominates, so each shard gets about a quarter.',
      checkpoint: {
        prompt: 'Which shard key spreads 100 orders most evenly over 4 shards: country, order date, or user id?',
        options: ['Country', 'Order date', 'User id'],
        answer: 2,
        explanation: 'User id has millions of distinct values, no single one is huge, and it does not always increase, so rows and writes spread evenly.',
      },
      duration: 11000,
    },
    {
      caption: 'The second goal. "Orders of user 42" includes the shard key, so the router sends it to one shard. "Orders placed today" does not, so it must ask **every** shard. Pick the key your most common queries already filter on.',
      duration: 13000,
    },
    {
      caption: 'The checklist: many distinct values (high **cardinality**), no value much more common than the rest, not always increasing, and present in your most common queries.',
      duration: 10000,
    },
    {
      caption: 'Interview answer: a good shard key, like user id, has many evenly used values and matches the main access pattern. Bad keys, such as country or creation date, pile rows or writes onto one **hot shard**. Changing the key later means moving all the data, so choose carefully.',
      duration: 13000,
    },
  ],
  Scene,
});
