'use client';
import { Arrow, Box, Cells, Counter, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   authors ink · celebrity Zed danger when he breaks push · queue and worker muted
 *   precomputed feeds info · a post in flight warning · the read path accent · merged result success
 * Follower counts are illustrative.
 */

const AUTHOR_X = 110;
const QUEUE_X = 330;
const WORKER_X = 515;
const ROW_Y = 330;
const FEED_X = 650;
const CELL = 58;
const FEED_Y = [220, 340, 460];
const FOLLOWERS = ['Bo', 'Cy', 'Di'];
const OLD: string[][] = [['p5', 'p2'], ['p7', 'p3'], ['p6', 'p1']];
const cx = (x: number, i: number) => x + i * (CELL + 6) + CELL / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const push = s <= 3 || s === 5;
  const pushed = s >= 1;
  const hybrid = s === 5;

  return (
    <>
      <SceneTitle sub="when is the feed built: at post time or at read time?">Fan-out on write vs on read</SceneTitle>

      {/* push layout: author -> queue -> worker -> precomputed feeds */}
      <NetNode kind="user" x={AUTHOR_X} y={ROW_Y} size={90} label="Ana" sub="3 followers" show={push} />
      <Box x={QUEUE_X} y={ROW_Y} w={150} h={70} label="queue" tone={s === 3 ? 'danger' : 'muted'} sub={s === 3 ? 'backed up' : undefined} show={push && s >= 1} />
      <Box x={WORKER_X} y={ROW_Y} w={140} h={70} label="worker" tone="muted" show={push && s >= 1} />
      <Arrow from={[AUTHOR_X + 50, ROW_Y]} to={[QUEUE_X - 78, ROW_Y]} tone="muted" show={push && s >= 1} />
      <Arrow from={[QUEUE_X + 78, ROW_Y]} to={[WORKER_X - 73, ROW_Y]} tone="muted" show={push && s >= 1} />
      {FEED_Y.map((y, i) => (
        <Arrow key={`fa${i}`} from={[WORKER_X + 73, ROW_Y]} to={[FEED_X - 8, y]} tone="info" show={push && s >= 1} dashed={hybrid && i > 0} />
      ))}
      {FEED_Y.map((y, i) => (
        <Cells
          key={`feed${i}`}
          x={FEED_X}
          y={y}
          cell={CELL}
          indices={false}
          label={`${FOLLOWERS[i]}'s feed`}
          values={pushed ? ['p9', ...OLD[i]!] : OLD[i]!}
          keys={pushed ? ['p9', ...OLD[i]!] : OLD[i]!}
          highlight={pushed ? { 0: 'info' } : {}}
          dim={hybrid && i > 0 ? [0, 1, 2] : []}
          show={push}
          delay={s === 1 ? 1.5 + i * 0.25 : 0}
        />
      ))}
      {s === 1 && <Travel key="p9a" path={[[AUTHOR_X + 50, ROW_Y], [WORKER_X, ROW_Y]]} label="p9" tone="warning" absorb duration={1} />}
      {s === 1 && FEED_Y.map((y, i) => <Travel key={`p9-${i}`} path={[[WORKER_X + 73, ROW_Y], [FEED_X + 10, y]]} label="p9" size="xs" tone="warning" absorb delay={1 + i * 0.25} duration={0.7} />)}
      <Label x={FEED_X} y={560} size="sm" tone="info" anchor="start" show={s === 1} delay={2.4}>
        1 post = 1 write per follower
      </Label>

      {/* step 2 and 5: Bo opens the app */}
      <NetNode kind="client" x={925} y={FEED_Y[0]!} size={80} label="Bo opens" tone="accent" show={s === 2 || hybrid} />
      {s === 2 && <Travel key="rd" path={[[cx(FEED_X, 2) + 30, FEED_Y[0]!], [882, FEED_Y[0]!]]} label="feed" size="xs" tone="accent" absorb delay={0.4} duration={0.8} />}
      <Label x={925} y={340} size="sm" tone="accent" show={s === 2} delay={1.3}>
        1 lookup
      </Label>

      {/* step 3: the celebrity */}
      <NetNode kind="user" x={AUTHOR_X} y={590} size={90} label="Zed" sub={hybrid ? 'not pushed' : '30M followers'} tone={s === 3 ? 'danger' : 'ink'} glow={s === 3} show={s === 3 || hybrid} />
      <Arrow from={[AUTHOR_X + 50, 590]} to={[QUEUE_X, ROW_Y + 38]} bend={-0.2} tone="danger" show={s === 3} />
      {s === 3 && [0, 1, 2, 3, 4].map((k) => <Travel key={`z${k}`} path={[[WORKER_X + 73, ROW_Y + 20], [800, 600]]} label="z1" size="xs" tone="warning" absorb delay={0.6 + k * 0.35} duration={0.9} />)}
      <Box x={800} y={620} w={300} h={70} label="30,000,000 feeds" tone="danger" dashed show={s === 3} delay={0.4} />
      <Counter x={430} y={640} value={s === 3 ? 30000000 : 0} size="lg" tone="danger" label="feed writes for one post" show={s === 3} delay={0.6} />

      {/* step 4: fan-out on read */}
      {[['Ana', ['p9', 'p4']], ['Kim', ['k7', 'k2']], ['Zed', ['z3', 'z1']]].map(([who, posts], i) => (
        <Cells key={`own${i}`} x={90} y={250 + i * 140} cell={CELL} indices={false} label={`${who}'s posts`} values={posts as string[]} keys={posts as string[]} show={s === 4} />
      ))}
      <Box x={560} y={390} w={210} h={80} label="merge by time" tone="accent" show={s === 4} delay={0.3} />
      {s === 4 && [0, 1, 2].map((i) => <Travel key={`pull${i}`} path={[[220, 250 + i * 140], [452, 390]]} label={['p9', 'k7', 'z3'][i]} size="xs" tone="accent" absorb delay={0.6 + i * 0.3} duration={0.9} />)}
      <NetNode kind="client" x={870} y={390} size={80} label="Bo opens" tone="accent" show={s === 4} />
      <Arrow from={[668, 390]} to={[824, 390]} tone="accent" show={s === 4} delay={1.8} />
      <Cells x={470} y={540} cell={CELL} indices={false} label="Bo's feed, built now" values={['p9', 'z3', 'k7']} highlight={{ 0: 'success', 1: 'success', 2: 'success' }} show={s === 4} delay={2} />
      <Label x={500} y={660} size="sm" tone="muted" wrap={820} show={s === 4} delay={2.4}>
        Posting is 1 write, but every open costs 1 fetch per followed account.
      </Label>

      {/* step 5: hybrid read merges the pushed feed with pulled celebrity posts */}
      <Cells x={FEED_X} y={600} cell={CELL} indices={false} label="Zed's posts (pulled)" values={['z3', 'z1']} keys={['z3', 'z1']} highlight={{ 0: 'accent' }} show={hybrid} delay={0.4} />
      {hybrid && <Travel key="hb1" path={[[cx(FEED_X, 2) + 30, FEED_Y[0]!], [882, FEED_Y[0]!]]} label="feed" size="xs" tone="accent" absorb delay={0.8} duration={0.8} />}
      {hybrid && <Travel key="hb2" path={[[cx(FEED_X, 1) + 30, 600], [925, 600], [925, 262]]} label="z3" size="xs" tone="accent" absorb delay={1.1} duration={1.2} />}
      <Label x={925} y={420} size="sm" tone="success" show={hybrid} delay={2.4}>
        p9 z3 p5
      </Label>
      <Label x={925} y={390} size="xs" tone="muted" show={hybrid} delay={2.4}>
        merged
      </Label>

      <Table
        x={60}
        y={200}
        columns={['', 'push (on write)', 'pull (on read)']}
        colW={[220, 330, 330]}
        rowH={64}
        rows={[
          ['a post costs', '1 write per follower', '1 write'],
          ['a read costs', '1 list lookup', '1 fetch per follow'],
          ['hurts when', 'author has millions', 'reader follows many'],
        ]}
        highlightRows={{ 2: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.5}>
        Hybrid: push for most accounts, pull the few celebrities at read time and merge.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Push each post into followers' precomputed feeds so reads are one lookup; pull celebrity posts at read time and merge, so no post costs millions of writes.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Push or pull',
  steps: [
    { caption: 'Ana posts, and her followers Bo, Cy and Di should see it at the top of their **home feed**: the recent posts of everyone they follow. Copying one post to many places is **fan-out**. When should that work happen?', duration: 11000 },
    { caption: '**Fan-out on write (push).** Each user has a precomputed feed: a short list of post ids in a cache. Ana\'s post `p9` goes onto a queue, and a worker adds it to every follower\'s feed. One post costs one write per follower.', duration: 12500 },
    { caption: 'The payoff comes at read time. When Bo opens the app, his feed is already built: one lookup of one ready list. Feeds are read far more often than they are written, so this is usually the right trade.', duration: 11000 },
    { caption: 'Now Zed, with 30 million followers (illustrative), posts. Push means 30 million feed writes for one post. The queue backs up and followers see the post late. This is the **celebrity problem**.', duration: 12000 },
    { caption: '**Fan-out on read (pull)** flips the cost. No precomputed feeds: when Bo opens the app, the server fetches the latest posts from each account he follows and merges them by time. Posting is one write, but every read pays one fetch per followed account.', duration: 13500 },
    {
      caption: 'The **hybrid**: push for ordinary accounts, pull for celebrities. Ana\'s `p9` was pushed into Bo\'s feed. Zed\'s posts are not pushed; when Bo opens the app, the server merges his ready feed with the latest posts of the few celebrities he follows.',
      duration: 14000,
      checkpoint: {
        prompt: 'Ana has 3 followers and Zed has 30 million. Which posts should be pushed into feeds, and which pulled at read time?',
        options: ['Push both', 'Pull both', 'Push Ana\'s, pull Zed\'s and merge at read time'],
        answer: 2,
        explanation: 'Pushing Ana\'s post costs 3 writes, so push it. Pushing Zed\'s costs 30 million, so leave it out and merge it in when a follower reads: only a few extra fetches per read.',
      },
    },
    { caption: 'Side by side: push makes posts expensive and reads cheap, pull does the opposite. Each breaks at its own extreme: authors with millions of followers for push, readers following many accounts for pull.', duration: 11500 },
    { caption: 'The interview answer: fan-out on write pushes posts into precomputed feeds so reads are one lookup; fan-out on read merges at read time. Use a hybrid: push normal accounts, pull celebrities and merge.', duration: 11000 },
  ],
  Scene,
});
