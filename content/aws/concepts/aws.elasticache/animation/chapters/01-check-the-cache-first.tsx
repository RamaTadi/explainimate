'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the app and its requests info · ElastiCache and hits success
 *   RDS ink · a miss and the database trip warning · stale data danger
 * Latencies, hit ratio and load are illustrative.
 */

const Y = 560;
const CACHE: Point = [170, Y];
const APP: Point = [500, Y];
const DB: Point = [830, Y];
const toCache: Point[] = [[APP[0] - 50, Y - 14], [CACHE[0] + 50, Y - 14]];
const fromCache: Point[] = [[CACHE[0] + 50, Y + 14], [APP[0] - 50, Y + 14]];
const toDb: Point[] = [[APP[0] + 50, Y - 14], [DB[0] - 50, Y - 14]];
const fromDb: Point[] = [[DB[0] - 50, Y + 14], [APP[0] + 50, Y + 14]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 4 || s === 6;
  const hasCache = s >= 1 && diagram;
  const entry = s >= 2 && s <= 4 ? 'product:7 (TTL 300 s)' : s === 6 ? 'product:7 = old price' : 'empty';

  return (
    <>
      <SceneTitle sub="keep popular data in memory, in front of the database">ElastiCache</SceneTitle>

      <NetNode kind="client" x={APP[0]} y={Y} size={90} tone="info" label="app" show={diagram} />
      <NetNode kind="db" x={DB[0]} y={Y} size={90} tone="ink" label="RDS" sub="disk + query" show={diagram} />
      <NetNode kind="cache" x={CACHE[0]} y={Y} size={90} tone="success" label="ElastiCache" sub="in memory" glow={s === 1 || s === 3} show={hasCache} />
      <Box key={entry} x={CACHE[0]} y={Y - 100} w={290} h={48} label={entry} mono labelSize="xs" tone={s === 6 ? 'danger' : entry === 'empty' ? 'faint' : 'success'} fill="soft" show={hasCache} delay={s === 2 ? 3.4 : 0} />

      {/* step 0: everything hits the database */}
      {s === 0 && [0, 1, 2, 3, 4].map((k) => (
        <Travel key={`d${k}`} path={toDb} label="SELECT" size="xs" tone="warning" delay={0.3 + k * 0.5} duration={1.2} absorb />
      ))}
      <Meter x={120} y={260} w={760} value={s === 0 ? 0.9 : s === 4 ? 0.12 : 0.5} tone={s === 0 ? 'danger' : s === 4 ? 'success' : 'muted'} label="database load" duration={1.6} delay={s === 4 ? 1 : 0.6} show={s === 0 || s === 4} />
      <Label x={500} y={340} size="sm" tone="muted" wrap={800} show={s === 0} delay={1}>
        every page view reads the same popular products from disk, again and again
      </Label>
      <Label x={500} y={260} size="sm" tone="success" wrap={800} show={s === 1} delay={0.4}>
        AWS runs the cache nodes in your network, patches them and replaces failed ones
      </Label>

      {/* step 2: a miss */}
      {s === 2 && [
        <Travel key="g2" path={toCache} label="GET product:7" size="xs" tone="info" delay={0.3} duration={0.9} absorb />,
        <Travel key="n2" path={fromCache} label="miss" size="xs" tone="warning" delay={1.3} duration={0.9} absorb />,
        <Travel key="q2" path={toDb} label="SELECT" size="xs" tone="warning" delay={2.2} duration={0.8} absorb />,
        <Travel key="r2" path={fromDb} label="row" size="xs" tone="ink" delay={2.9} duration={0.8} absorb />,
        <Travel key="s2" path={toCache} label="SET ttl=300" size="xs" tone="info" delay={3.6} duration={0.9} absorb />,
      ]}
      <Label x={500} y={300} size="sm" tone="warning" show={s === 2} delay={2.2}>
        miss: read RDS, then store a copy with a TTL (expiry)
      </Label>

      {/* step 3: a hit */}
      {s === 3 && [
        <Travel key="g3" path={toCache} label="GET product:7" size="xs" tone="info" delay={0.3} duration={0.9} absorb />,
        <Travel key="h3" path={fromCache} label="hit" size="xs" tone="success" delay={1.3} duration={0.9} absorb glow />,
      ]}
      <Label x={DB[0]} y={Y - 100} size="sm" tone="success" show={s === 3} delay={2.2}>
        not asked
      </Label>
      <Meter x={120} y={300} w={330} value={0.04} tone="success" label="cache hit" valueLabel="< 1 ms" show={s === 3} delay={2} />
      <Meter x={550} y={300} w={330} value={0.5} tone="warning" label="database read" valueLabel="a few ms" show={s === 3} delay={2} />

      {/* step 4: most reads are hits */}
      {s === 4 && [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((k) => (
        <Travel key={`m${k}`} path={k === 9 ? toDb : toCache} size="xs" tone={k === 9 ? 'warning' : 'info'} delay={0.2 + k * 0.3} duration={0.9} absorb />
      ))}
      <Label x={500} y={340} size="sm" tone="success" show={s === 4} delay={1.8}>
        9 of 10 reads are hits: the database rests
      </Label>

      {/* step 5: engines */}
      <Label x={270} y={210} size="md" tone="success" show={s === 5}>
        Redis (Redis OSS, Valkey)
      </Label>
      <Label x={730} y={210} size="md" tone="ink" show={s === 5}>
        Memcached
      </Label>
      {['lists, sets, sorted sets, counters', 'replicas + automatic failover', 'backups possible', 'the usual choice'].map((t, i) => (
        <Box key={`r${i}`} x={270} y={300 + i * 95} w={420} h={72} label={t} labelSize="sm" tone="success" fill="soft" show={s === 5} delay={i * 0.3} />
      ))}
      {['plain key-value strings', 'no replicas', 'node dies: its data is gone', 'simple throwaway cache'].map((t, i) => (
        <Box key={`c${i}`} x={730} y={300 + i * 95} w={420} h={72} label={t} labelSize="sm" tone={i === 1 || i === 2 ? 'warning' : 'ink'} fill="soft" show={s === 5} delay={1.2 + i * 0.3} />
      ))}

      {/* step 6: staleness */}
      <Label x={500} y={300} size="sm" tone="danger" wrap={820} show={s === 6} delay={0.4}>
        the price changed in RDS, but the cache still serves the old copy until the TTL expires or the key is deleted
      </Label>
      <Box x={DB[0]} y={Y - 100} w={310} h={48} label="product:7 = new price" mono labelSize="xs" tone="ink" show={s === 6} />

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        A managed in-memory cache beside the database: check it first, hits return in under a millisecond, misses read the database and fill it with a TTL.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Check the cache first',
  steps: [
    { caption: 'An app reads products from an RDS database. Every page view sends a query, even for the same popular products, so the database is busy repeating the same work.', duration: 11000 },
    { caption: 'Add **ElastiCache**, AWS\'s managed **in-memory cache**: a key-value store that keeps copies of data in RAM. AWS runs the cache nodes (machines) for you.', duration: 11000 },
    { caption: 'The app asks the cache for `product:7` first. It is empty: a **miss**. So the app reads RDS, then stores a copy in the cache with a **TTL** (time to live, an expiry time), and returns the row.', duration: 13500 },
    {
      caption: 'The next request for `product:7` finds the copy: a **hit**, answered from memory in well under a millisecond. The database is not asked at all.',
      duration: 11000,
      checkpoint: {
        prompt: 'A second request for product:7 arrives 10 seconds later. Who answers it?',
        options: ['RDS, because the cache only stores writes', 'The cache, from memory; RDS is not asked', 'Both, and the app compares them'],
        answer: 1,
        explanation: 'The copy was stored with a 300-second TTL, so the cache has it. That is a hit.',
      },
    },
    { caption: 'When most reads are hits, pages are faster and database load falls sharply. That can save you a bigger database instance or extra read replicas.', duration: 11000 },
    { caption: 'Two engines. **Redis** (as Redis OSS or Valkey) has data types such as sorted sets for leaderboards, plus replicas with automatic failover: the usual choice. **Memcached** is plain key-value with no replicas.', duration: 14000 },
    { caption: 'The catch: the cache is a **copy**, never the source of truth. When data changes in RDS, the cache can serve the old value until the TTL expires, so delete the key on writes.', duration: 12000 },
    { caption: 'The interview answer: ElastiCache is a managed in-memory cache in front of a database. The app checks it first; hits return in under a millisecond; misses read the database and fill the cache with a TTL. Pick Redis for data structures and failover, Memcached for a plain cache.', duration: 13500 },
  ],
  Scene,
});
