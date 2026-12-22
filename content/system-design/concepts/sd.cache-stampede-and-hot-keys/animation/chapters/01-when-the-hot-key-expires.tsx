'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   users ink · cache accent · database info · requests in flight warning
 *   overload / the stampede danger · the fix success
 * Traffic numbers are illustrative.
 */

const USERS: Point = [110, 330];
const CACHE: Point = [450, 330];
const DB: Point = [820, 330];
const N = 8; // dots drawn per burst (stands for many requests)

const toCache = (i: number): Point[] => [[USERS[0] + 50, USERS[1] - 42 + i * 12], [CACHE[0] - 52, CACHE[1] - 42 + i * 12]];
const toDb = (i: number): Point[] => [[CACHE[0] + 52, CACHE[1] - 42 + i * 12], [DB[0] - 52, DB[1] - 42 + i * 12]];
const NODES = [230, 500, 770];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;
  const hot = s === 5 || s === 6;
  const dbLoad = c.pick({ 0: 0.05, 1: 0.05, 2: 1, 3: 0.08, 4: 0.05 });

  return (
    <>
      <SceneTitle sub={hot ? 'one key, one node: a hot key' : s >= 7 ? 'problems and fixes' : 'one popular key expires'}>Cache stampede and hot keys</SceneTitle>

      <NetNode kind="user" x={USERS[0]} y={USERS[1]} size={96} label="users" sub="1,000 req/s" tone="ink" show={main} />
      <NetNode kind="cache" x={CACHE[0]} y={CACHE[1]} size={96} label="cache" tone="accent" show={main} />
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={96} label="database" tone={s === 2 ? 'danger' : 'info'} glow={s === 2} show={main} />

      {/* the hot key in the cache */}
      <Box x={CACHE[0]} y={185} w={250} h={54} label={s === 0 ? 'feed · TTL 3 s' : s === 1 || s === 2 ? 'feed · expired' : 'feed · fresh'} mono labelSize="sm" tone={s === 1 || s === 2 ? 'danger' : 'accent'} fill="surface" glow={s === 1} glowTone="danger" show={main} />

      {/* step 0: every request is a hit */}
      {(s === 0 || s === 4) && Array.from({ length: N }, (_, i) => <Travel key={`h${s}-${i}`} path={toCache(i % 8)} tone="warning" w={22} h={22} delay={0.2 + i * 0.35} duration={0.9} absorb />)}

      {/* step 2: all requests miss and go on to the database */}
      {s === 2 && Array.from({ length: N }, (_, i) => <Travel key={`m-${i}`} path={toCache(i)} tone="warning" w={22} h={22} delay={0.1 + i * 0.08} duration={0.8} absorb />)}
      {s === 2 && Array.from({ length: N }, (_, i) => <Travel key={`d-${i}`} path={toDb(i)} tone="danger" w={22} h={22} delay={1 + i * 0.08} duration={0.9} absorb />)}
      <Label x={640} y={600} size="md" weight={650} tone="danger" show={s === 2} delay={1.9}>
        1,000 identical queries
      </Label>

      {/* step 3: a lock, one rebuild */}
      {s === 3 && Array.from({ length: N }, (_, i) => <Travel key={`l-${i}`} path={toCache(i)} until={i === 0 ? 1 : 0.85} tone={i === 0 ? 'success' : 'warning'} w={22} h={22} delay={0.1 + i * 0.08} duration={0.8} absorb={i === 0} />)}
      {s === 3 && <Travel key="one" path={toDb(3)} label="1 query" tone="success" delay={1.1} duration={1} absorb />}
      <Box x={CACHE[0]} y={470} w={300} h={54} label="lock → request 1" mono labelSize="sm" tone="success" fill="soft" show={s === 3} delay={0.9} />
      <Label x={300} y={555} size="sm" tone="muted" anchor="start" wrap={520} show={s === 3} delay={1.6}>
        the others wait a moment, then read the fresh feed
      </Label>

      {/* step 4: refresh early */}
      {s === 4 && <Travel key="bg" path={toDb(3)} label="refresh at 1 s left" tone="success" delay={0.8} duration={1.4} absorb />}
      <Label x={500} y={545} size="sm" tone="muted" wrap={860} show={s === 4} delay={1.6}>
        rebuilt in the background before the TTL runs out, so it never expires under load
      </Label>

      <Meter x={DB[0] - 110} y={460} w={220} value={main ? dbLoad : 0} tone={s === 2 ? 'danger' : 'info'} label="database load" delay={s === 2 ? 1.4 : 0.2} duration={s === 2 ? 1.2 : 0.6} show={main} />
      <Label x={500} y={705} size="xs" tone="faint" show={main}>
        traffic and load are illustrative
      </Label>

      {/* steps 5-6: a hot key on one cache node */}
      {NODES.map((x, i) => {
        const keys = s === 5 ? ['user:7', 'feed', 'cart:3'][i]! : ['user:7  feed#1', 'cart:3  feed#2', 'feed#3'][i]!;
        const load = s === 5 ? [0.2, 1, 0.2][i]! : [0.45, 0.5, 0.4][i]!;
        const over = s === 5 && i === 1;
        return (
          <g key={`n${i}`}>
            <NetNode kind="cache" x={x} y={300} size={96} label={`cache node ${'ABC'[i]}`} tone={over ? 'danger' : 'accent'} glow={over} show={hot} />
            <Box key={`k${s}-${i}`} x={x} y={440} w={230} h={54} label={keys} mono labelSize="sm" tone={over ? 'danger' : s === 6 ? 'success' : 'accent'} fill="surface" show={hot} delay={s === 6 ? 0.8 : 0} />
            <Meter x={x - 100} y={540} w={200} value={hot ? load : 0} tone={over ? 'danger' : 'accent'} label="load" delay={0.6} show={hot} />
          </g>
        );
      })}
      <Label x={500} y={640} size="sm" tone="danger" wrap={860} show={s === 5} delay={1.2}>
        every read of feed lands on node B, even though nothing expired
      </Label>
      <Label x={500} y={640} size="sm" tone="success" wrap={860} show={s === 6} delay={1.4}>
        three copies on three nodes; each read picks one at random
      </Label>

      {/* summary */}
      <Table
        x={60}
        y={170}
        columns={['problem', 'fix']}
        colW={[300, 580]}
        rowH={66}
        rows={[
          ['hot key expires', 'lock: one request rebuilds'],
          ['', 'refresh before the TTL ends'],
          ['many keys expire', 'add random jitter to TTLs'],
          ['one key, huge load', 'copies on nodes, or local cache'],
        ]}
        highlightRows={{ 0: 'success' }}
        show={s >= 7}
      />
    </>
  );
}

export default defineChapter({
  title: 'When the hot key expires',
  steps: [
    { caption: 'The home-page feed is cached and read about 1,000 times a second. Every request is a **hit**, so the database is nearly idle. But the entry has a TTL, and it is about to run out.', duration: 10000 },
    { caption: 'The TTL reaches zero and the feed **expires**. The very next requests will find nothing in the cache.', duration: 7000 },
    {
      caption: 'Every request arriving now misses, and each one, following cache-aside, rebuilds the feed from the database. One expiry becomes a **stampede** of identical queries, and the database load spikes.',
      duration: 11500,
      checkpoint: {
        prompt: 'The hot key just expired and 1,000 requests arrive in the next second. With plain cache-aside, how many query the database?',
        options: ['1: the first one refills the cache', 'Roughly all of them, until the rebuild finishes', 'None: the cache answers'],
        answer: 1,
        explanation: 'Every request that arrives before the first rebuild finishes also misses and runs the same query. That burst is the stampede.',
      },
    },
    { caption: 'Fix 1, a **lock**: the first request to miss takes a lock and is the only one that queries the database. The others wait a moment, then read the fresh value. One query instead of a thousand.', duration: 11500 },
    { caption: 'Fix 2, **refresh early**: rebuild the hot key in the background just before its TTL runs out, so it never expires while traffic is high. Fix 3, **jitter**: random TTLs, so many keys do not expire together.', duration: 12000 },
    { caption: 'A related problem: a big cache is spread over several machines, called **nodes**, and each key lives on one node. A **hot key** sends all its traffic to one node, which overloads even without any expiry.', duration: 11000 },
    { caption: 'Fix: store several copies, `feed#1`, `feed#2`, `feed#3`, on different nodes and read a random one. Or cache it for a few seconds in each app server\'s own memory.', duration: 10000 },
    { caption: 'The interview answer: a stampede is many requests missing the same expired hot key and all hitting the database. Prevent it with a lock, early refresh and TTL jitter; spread a hot key across nodes or cache it locally.', duration: 11000 },
  ],
  Scene,
});
