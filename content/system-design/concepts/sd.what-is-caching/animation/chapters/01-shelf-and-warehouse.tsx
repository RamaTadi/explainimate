'use client';
import { Box, Cells, Counter, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the app and its requests info · the cache (fast shelf) and hits success
 *   the database (slow warehouse) ink · a miss and its slow trip warning · costs danger
 */

const APP: Point = [100, 380];
const CACHE: Point = [440, 380];
const DB: Point = [840, 380];
const SHELF_X = 268;
const SHELF_Y = 560;

const toCache: Point[] = [[APP[0] + 50, APP[1]], [CACHE[0] - 50, CACHE[1]]];
const fromCache: Point[] = [...toCache].reverse();
const toDb: Point[] = [[CACHE[0] + 50, CACHE[1] - 16], [DB[0] - 50, DB[1] - 16]];
const fromDb: Point[] = [[DB[0] - 50, DB[1] + 16], [CACHE[0] + 50, CACHE[1] + 16]];
const direct: Point[] = [[APP[0] + 50, APP[1] - 70], [DB[0] - 50, DB[1] - 70]];
const directBack: Point[] = [[DB[0] - 50, DB[1] - 40], [APP[0] + 50, APP[1] - 40]];

const SHELF: Record<number, (string | null)[]> = { 0: [null, null, null, null], 2: ['p7', null, null, null], 4: ['p7', 'p3', null, null] };
const HITS: Record<number, [number, number]> = { 0: [0, 0], 2: [0, 1], 3: [1, 1], 4: [5, 2] };
const BURST = [
  { k: 'p7', hit: true },
  { k: 'p7', hit: true },
  { k: 'p3', hit: false },
  { k: 'p7', hit: true },
  { k: 'p3', hit: true },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const withCache = s >= 1 && s <= 5;
  const diagram = s <= 5;
  const shelf = c.pick(SHELF);
  const [hits, misses] = c.pick(HITS);
  const shelfTone: Record<number, Tone> = s === 2 ? { 0: 'warning' } : s === 3 ? { 0: 'success' } : s === 4 ? { 1: 'warning' } : {};

  return (
    <>
      <SceneTitle sub="keep a copy of popular data somewhere fast">What caching is</SceneTitle>

      <NetNode kind="client" x={APP[0]} y={APP[1]} size={84} tone="info" label="app" show={diagram} />
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={96} tone="ink" label="database" sub="big, slow: the warehouse" show={diagram} />
      <NetNode kind="cache" x={CACHE[0]} y={CACHE[1]} size={90} tone="success" label="cache" sub="small, fast: the shelf" show={withCache} glow={s === 3} />
      <Cells x={SHELF_X} y={SHELF_Y} cell={80} values={shelf} keys={['a', 'b', 'c', 'd']} highlight={shelfTone} indices={false} show={withCache} delay={s === 2 ? 4.6 : s === 4 ? 4.2 : 0} />
      <Label x={SHELF_X} y={SHELF_Y + 64} anchor="start" size="xs" tone="faint" show={withCache}>
        room for only a few items
      </Label>

      {/* step 0: no cache, every request walks to the warehouse */}
      {s === 0 && [0, 1].map((i) => [
        <Travel key={`d${i}`} path={direct} label="get p7" tone="info" delay={0.3 + i * 4.2} duration={2.2} absorb />,
        <Travel key={`db${i}`} path={directBack} label="p7" tone="ink" delay={2.6 + i * 4.2} duration={2.2} absorb />,
      ])}
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.6}>
        every request pays the slow trip, even for the same item
      </Label>

      {/* step 2: first request, a miss */}
      {s === 2 && [
        <Travel key="q" path={toCache} label="get p7" tone="info" delay={0.3} duration={0.8} absorb />,
        <Travel key="m" path={toDb} label="miss" tone="warning" delay={1.3} duration={1.6} absorb />,
        <Travel key="f" path={fromDb} label="p7" tone="warning" delay={3} duration={1.6} absorb />,
        <Travel key="r" path={fromCache} label="p7" tone="info" delay={4.8} duration={0.8} absorb />,
      ]}
      {/* step 3: the same item again, a hit */}
      {s === 3 && [
        <Travel key="q" path={toCache} label="get p7" tone="info" delay={0.3} duration={0.8} absorb />,
        <Travel key="h" path={fromCache} label="p7 hit" tone="success" delay={1.2} duration={0.8} absorb glow />,
      ]}
      {/* step 4: a burst of real traffic, mostly repeats */}
      {s === 4 &&
        BURST.map((b, i) => [
          <Travel key={`q${i}`} path={toCache} label={b.k} tone="info" delay={0.3 + i * 0.9} duration={0.7} absorb />,
          b.hit ? (
            <Travel key={`h${i}`} path={fromCache} label={b.k} tone="success" delay={1.0 + i * 0.9} duration={0.7} absorb />
          ) : (
            <Travel key={`m${i}`} path={toDb} label="miss" tone="warning" delay={1.0 + i * 0.9} duration={1.4} absorb />
          ),
        ])}

      {/* counters */}
      <Counter x={640} y={200} value={hits} label="HITS" size="lg" tone="success" show={s >= 2 && s <= 5} delay={s === 2 ? 0 : 1.2} />
      <Counter x={820} y={200} value={misses} label="MISSES" size="lg" tone="warning" show={s >= 2 && s <= 5} delay={s === 2 ? 1.3 : 1.2} />
      <Box x={770} y={650} w={400} h={70} label="hit ratio = 5 / 7 ≈ 71%" sub="hits ÷ all requests" labelSize="sm" tone="success" fill="soft" show={s === 5} glow />

      {/* step 6: the price */}
      <Box x={500} y={250} w={820} h={76} label="stale: the copy can be older than the database" labelSize="sm" tone="danger" fill="soft" show={s >= 6} />
      <Box x={500} y={350} w={820} h={76} label="small: when full, something must be evicted" labelSize="sm" tone="danger" fill="soft" show={s >= 6} delay={0.5} />
      <Box x={500} y={450} w={820} h={76} label="one more part to run, size and watch" labelSize="sm" tone="danger" fill="soft" show={s >= 6} delay={1} />
      <Label x={500} y={580} size="sm" tone="success" wrap={860} show={s >= 7} delay={0.2}>
        cache data that is read often and changes rarely
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A shelf in front of a warehouse',
  steps: [
    {
      caption: 'Without a cache, every read goes to the **database**: big, but slow to reach, like a warehouse at the edge of town. Asking for the same item twice costs the full trip twice.',
      duration: 11000,
    },
    {
      caption: 'A **cache** is a small, fast store that keeps **copies** of recently used data, usually in memory (RAM), which is much faster than disk. Think of a shelf by the counter: it holds only a few items.',
      duration: 12000,
    },
    {
      caption: 'The app asks for product `p7`. The shelf is empty: a **cache miss**. The request goes on to the database, the answer comes back, and a copy is put on the shelf before replying.',
      duration: 12000,
    },
    {
      caption: 'The app asks for `p7` again. It is on the shelf: a **cache hit**. The reply comes straight from the cache and the database is not touched at all.',
      duration: 10000,
      checkpoint: {
        prompt: 'The app asks for p7 a second time, just after the first request filled the cache. What happens?',
        options: ['Another full trip to the database', 'A hit: the cache answers and the database is not asked', 'The cache asks the database whether p7 changed'],
        answer: 1,
        explanation: 'The first request left a copy on the shelf, so the second is a hit and never reaches the database.',
      },
    },
    {
      caption: 'Why caching works: requests **repeat**. A few popular items get most of the reads, so a small shelf catches most of them. Here only the first `p3` is a miss.',
      duration: 11000,
    },
    {
      caption: 'The **hit ratio** measures how well it works: hits divided by all requests. Here 5 hits out of 7 requests, about 71%. Every hit is a fast reply and one less query on the database.',
      duration: 12000,
    },
    {
      caption: 'The price: a cache holds **copies**, so they can be **stale** (older than the database). It is small, so when full something must be **evicted** (removed). And it is one more component to run.',
      duration: 13000,
    },
    {
      caption: 'The interview answer: a cache is a small, fast store of copies of frequently read data. Hits skip the slow source, which cuts latency and database load; the costs are stale data and limited space.',
      duration: 12000,
    },
  ],
  Scene,
});
