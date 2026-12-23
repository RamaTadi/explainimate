'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user ink · edge accent · origin bucket info · request in flight warning
 *   fresh copy success · stale copy danger · you (the developer) muted
 * The one-day TTL and the hit ratios are illustrative.
 */

const O: Point = [140, 330];
const E: Point = [500, 330];
const U: Point = [860, 330];
const ask: Point[] = [[U[0] - 40, U[1] - 12], [E[0] + 50, E[1] - 12]];
const reply: Point[] = [[E[0] + 50, E[1] + 12], [U[0] - 40, U[1] + 12]];
const toO: Point[] = [[E[0] - 50, E[1] - 12], [O[0] + 50, O[1] - 12]];
const fromO: Point[] = [[O[0] + 50, O[1] + 12], [E[0] - 50, E[1] + 12]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const net = s <= 5;
  const originFile = s === 0 ? 'app.js · v1' : 'app.js · v2';
  // what the edge holds: [label, tone, appears after (s)]
  const edgeCopy = c.pick<[string, 'success' | 'danger' | 'faint', number]>({
    0: ['app.js · v1', 'success', 1.4],
    1: ['app.js · v1', 'success', 0],
    2: ['app.js · v1', 'danger', 0],
    3: ['app.js · v2', 'success', 2.4],
    4: ['app.js · v2', 'success', 3.4],
    5: ['app.v2.js', 'success', 2.6],
  });
  const ttl = c.pick({ 0: 1, 1: 0.8, 2: 0.6, 3: 0, 4: 1, 5: 1 });

  return (
    <>
      <SceneTitle sub={s <= 3 ? 'the edge keeps its copy until the TTL runs out' : s <= 5 ? 'updating sooner' : 'what counts as the same object'}>CloudFront caching</SceneTitle>

      <NetNode kind="storage" x={O[0]} y={O[1]} size={92} label="S3 origin" tone="info" show={net} />
      <NetNode kind="cache" x={E[0]} y={E[1]} size={92} label="edge" tone="accent" show={net} glow={s === 3} />
      <NetNode kind="user" x={U[0]} y={U[1]} size={76} label="user" show={net} />

      {/* origin's file(s) */}
      <Box key={`of-${originFile}`} x={O[0]} y={O[1] + 120} w={200} h={40} label={s === 5 ? 'app.v1.js' : originFile} mono labelSize="xs" tone={s === 0 || s === 5 ? 'info' : 'accent'} fill="soft" show={net} delay={s === 1 ? 1.4 : 0} />
      <Box x={O[0]} y={O[1] + 170} w={200} h={40} label="app.v2.js" mono labelSize="xs" tone="accent" fill="soft" show={s === 5} />
      {s === 1 && <Travel key="up" path={[[O[0], 620], [O[0], O[1] + 150]]} label="you upload v2" w={190} tone="muted" delay={0.3} duration={1} absorb />}

      {/* edge's copy */}
      <Box key={`ec-${s}`} x={E[0]} y={E[1] - 100} w={200} h={40} label={edgeCopy[0]} mono labelSize="xs" tone={edgeCopy[1]} fill="soft" show={net} delay={edgeCopy[2]} glow={s === 2} glowTone="danger" />
      <Box x={E[0]} y={E[1] - 150} w={200} h={40} label="app.v1.js" mono labelSize="xs" tone="faint" fill="surface" show={s === 5} />
      <Meter x={E[0] - 110} y={E[1] + 125} w={220} value={net ? ttl : 0} tone={ttl === 0 ? 'danger' : 'accent'} label="TTL left" valueLabel={s === 0 ? '1 day' : undefined} duration={s === 3 ? 1.2 : 0.6} show={net && s !== 5} />

      {/* step 0: the file arrives with its Cache-Control header */}
      {s === 0 && <Travel key="f0" path={fromO} label="app.js + max-age=86400" w={300} tone="info" delay={0.3} duration={1.1} absorb />}
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 0} delay={1.6}>
        Cache-Control: max-age=86400 means "reuse for one day"
      </Label>

      {/* step 2: the user gets the old file */}
      {s === 2 && <Travel key="q2" path={ask} label="app.js?" delay={0.2} duration={0.8} absorb />}
      {s === 2 && <Travel key="a2" path={reply} label="v1 (stale)" w={150} tone="danger" delay={1.2} duration={0.8} />}
      <Label x={500} y={600} size="sm" weight={650} tone="danger" wrap={820} show={s === 2} delay={2}>
        the bucket has v2, but the edge is not asked until the TTL runs out
      </Label>

      {/* step 3: TTL expires, edge asks again */}
      {s === 3 && <Travel key="q3" path={toO} label="changed?" w={130} delay={1.2} duration={0.7} absorb />}
      {s === 3 && <Travel key="b3" path={fromO} label="v2" tone="info" delay={2} duration={0.7} absorb />}

      {/* step 4: invalidation */}
      {s === 4 && <Travel key="inv" path={[[E[0], 640], [E[0], E[1] + 140]]} label="invalidate /app.js" w={230} tone="muted" delay={0.2} duration={0.8} absorb />}
      <Label x={E[0] + 150} y={E[1] - 150} size="sm" tone="danger" show={s === 4} delay={1.1}>
        copy dropped
      </Label>
      {s === 4 && <Travel key="q4" path={ask} label="app.js?" delay={1.4} duration={0.6} absorb />}
      {s === 4 && <Travel key="o4" path={toO} label="miss →" tone="danger" delay={2.1} duration={0.6} absorb />}
      {s === 4 && <Travel key="b4" path={fromO} label="v2" tone="info" delay={2.8} duration={0.6} absorb />}
      <Label x={500} y={640} size="sm" tone="muted" wrap={820} show={s === 4} delay={3.6}>
        takes seconds to minutes; charged per path beyond a free allowance
      </Label>

      {/* step 5: versioned names */}
      {s === 5 && <Travel key="q5" path={ask} label="app.v2.js?" w={150} delay={0.3} duration={0.7} absorb />}
      {s === 5 && <Travel key="o5" path={toO} label="new name: miss" w={190} tone="danger" delay={1.1} duration={0.7} absorb />}
      {s === 5 && <Travel key="b5" path={fromO} label="app.v2.js" w={150} tone="info" delay={1.9} duration={0.7} absorb />}
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 5} delay={3}>
        index.html (short TTL) now points at app.v2.js; versioned files can keep long TTLs
      </Label>

      {/* step 6: the cache key */}
      <Table x={60} y={180} columns={['cache key = path only', 'served']} colW={[540, 340]} rowH={56} rows={[['/logo.png', 'one shared copy: hits']]} highlightRows={{ 0: 'success' }} show={s >= 6} />
      <Table
        x={60}
        y={340}
        columns={['cache key = path + session cookie', 'served']}
        colW={[540, 340]}
        rowH={56}
        rows={[
          ['/logo.png + user=ana', 'own copy, miss'],
          ['/logo.png + user=bo', 'own copy, miss'],
          ['/logo.png + user=cy', 'own copy, miss'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'danger', 2: 'danger' }}
        show={s >= 6}
        delay={0.8}
      />
      <Meter x={60} y={620} w={400} value={s >= 6 ? 0.95 : 0} tone="success" label="hit ratio, path only (illustrative)" show={s >= 6} delay={0.4} />
      <Meter x={540} y={620} w={400} value={s >= 6 ? 0.1 : 0} tone="danger" label="hit ratio, with cookie" show={s >= 6} delay={1.2} />
    </>
  );
}

export default defineChapter({
  title: 'Stale until told',
  steps: [
    { caption: 'The edge fetched `app.js` version 1 from the bucket. With it came `Cache-Control: max-age=86400`: "reuse this for one day". That is the copy\'s **TTL** (time to live).', duration: 10500 },
    { caption: 'You find a bug, fix it and upload **version 2** of `app.js` to the S3 bucket. The origin now holds the new file.', duration: 8000 },
    {
      caption: 'A user asks the edge for `app.js` and gets **version 1**: the edge does not ask the origin while its TTL is still running. Users see the **stale** file.',
      duration: 10000,
      checkpoint: {
        prompt: 'v2 is in the bucket, and the edge\'s v1 copy still has hours of TTL left. What does the next user get?',
        options: ['v2, the edge always checks the origin', 'v1, until the TTL runs out', 'An error'],
        answer: 1,
        explanation: 'Within its TTL the edge serves its copy without asking the origin, so the old file keeps going out.',
      },
    },
    { caption: 'Only when the TTL runs out does the edge ask the origin "has it changed?". Now it gets version 2 and serves that. Waiting up to a day is often not acceptable.', duration: 10000 },
    { caption: 'Fix one: an **invalidation**. You tell CloudFront to drop `/app.js` from every edge; the next request misses and fetches version 2. It takes seconds to minutes and costs money at scale, so keep it for urgent fixes.', duration: 12500 },
    { caption: 'Fix two, the usual answer: **versioned file names**. Upload `app.v2.js` and point the page at it. A new name is a new object, so it is fetched fresh at once. The page gets a short TTL; versioned files can keep long ones.', duration: 13000 },
    { caption: 'The **cache key** decides what counts as "the same object". By default it is the path. Add a session cookie to it and every user gets their own copy, so the **hit ratio** (share served from cache) collapses. Include only what changes the response.', duration: 13000 },
    { caption: 'The interview answer: an edge serves its copy until the TTL expires, so origin changes look stale. Invalidate paths for urgent fixes, prefer **versioned file names** with long TTLs, and keep the **cache key** minimal.', duration: 11500 },
  ],
  Scene,
});
