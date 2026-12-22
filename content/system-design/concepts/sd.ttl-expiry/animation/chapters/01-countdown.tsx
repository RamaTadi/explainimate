'use client';
import { Box, Counter, Label, Meter, NetNode, SceneTitle, Swimlane, Table, Timeline, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the app and its reads info · a fresh cache entry success · a stale entry danger
 *   the database and its value ink · the countdown accent · database load warning
 */

const APP: Point = [100, 300];
const CACHE: Point = [430, 300];
const DB: Point = [830, 300];

type F = { t: number; ttl: number | null; cached: string | null; db: string; stale: boolean };
const FRAMES: Record<number, F> = {
  0: { t: 0, ttl: 60, cached: '$10', db: '$10', stale: false },
  1: { t: 30, ttl: 30, cached: '$10', db: '$10', stale: false },
  2: { t: 45, ttl: 15, cached: '$10', db: '$12', stale: true },
  3: { t: 80, ttl: 50, cached: '$12', db: '$12', stale: false },
};

const lanes = (t: number) => [
  { id: 'db', label: 'database', segments: [{ start: 0, end: 40, label: '$10' }, { start: 40, end: 120, label: '$12' }] },
  {
    id: 'cache',
    label: 'cache',
    segments: [
      { start: 0, end: 40, label: '$10', tone: 'success' as const },
      { start: 40, end: 60, label: 'stale', tone: 'danger' as const },
      { start: 60, end: 70, ghost: true },
      { start: 70, end: Math.max(70, t), label: '$12', tone: 'success' as const },
    ],
  },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const f = c.pick(FRAMES);
  const story = s <= 3;

  return (
    <>
      <SceneTitle sub="every cached copy carries an expiry timer">TTL and expiry</SceneTitle>

      <NetNode kind="client" x={APP[0]} y={APP[1]} size={80} tone="info" label="app" show={story} />
      <NetNode kind="cache" x={CACHE[0]} y={CACHE[1] - 30} size={70} tone="success" show={story} />
      <Box key={`e${f.cached}`} x={CACHE[0]} y={CACHE[1] + 60} w={240} h={56} label={`price:7 = ${f.cached}`} mono labelSize="sm" tone={f.stale ? 'danger' : 'success'} fill="soft" show={story} glow={s === 2 || s === 3} glowTone={f.stale ? 'danger' : 'success'} delay={s === 3 ? 2.6 : s === 0 ? 1.4 : 0} />
      <Counter key={`ttl${s === 3 ? 'b' : 'a'}`} x={CACHE[0]} y={CACHE[1] + 140} value={f.ttl ?? 0} format={(v) => `TTL ${Math.round(v)} s`} size="md" tone="accent" show={story} delay={s === 3 ? 2.6 : 0.2} />
      <NetNode kind="db" x={DB[0]} y={DB[1] - 30} size={80} tone="ink" label={`price:7 = ${f.db}`} show={story} glow={s === 2} />

      {/* reads */}
      {s === 0 && [
        <Travel key="q0" path={[[APP[0] + 45, APP[1]], [CACHE[0] - 40, APP[1]]]} label="get" tone="info" delay={0.2} duration={0.6} absorb />,
        <Travel key="m0" path={[[CACHE[0] + 40, CACHE[1] - 30], [DB[0] - 45, DB[1] - 30]]} label="miss" tone="warning" delay={0.8} duration={0.8} absorb />,
      ]}
      {(s === 1 || s === 2) && <Travel key={`h${s}`} path={[[CACHE[0] - 40, APP[1] + 20], [APP[0] + 45, APP[1] + 20]]} label={f.cached ?? ''} tone={f.stale ? 'danger' : 'success'} delay={0.4} duration={0.8} absorb />}
      {s === 3 && [
        <Travel key="q3" path={[[APP[0] + 45, APP[1]], [CACHE[0] - 40, APP[1]]]} label="get" tone="info" delay={1} duration={0.6} absorb />,
        <Travel key="m3" path={[[CACHE[0] + 40, CACHE[1] - 30], [DB[0] - 45, DB[1] - 30]]} label="miss" tone="warning" delay={1.6} duration={0.8} absorb />,
      ]}
      <Label x={CACHE[0]} y={200} size="sm" tone="faint" show={s === 3} delay={0.2}>
        (entry deleted at 0)
      </Label>

      <Timeline lanes={lanes(f.t)} x={60} y={540} w={880} domain={[0, 120]} until={f.t} cursor={f.t} ticks={[0, 40, 60, 120]} tickFormat={(v) => `${v}s`} show={story} />

      {/* step 4: the trade-off */}
      <Swimlane x={40} y={170} w={440} h={420} tone="success" title="short TTL (5 s)" sub="fresh, but many misses" show={s === 4} />
      <Swimlane x={520} y={170} w={440} h={420} tone="warning" title="long TTL (1 hour)" sub="few misses, but stale" show={s === 4} />
      <Meter x={80} y={330} w={360} value={s === 4 ? 0.05 : 0} tone="danger" label="worst staleness" valueLabel="5 s" show={s === 4} delay={0.4} />
      <Meter x={80} y={450} w={360} value={s === 4 ? 0.8 : 0} tone="warning" label="database load" valueLabel="high" show={s === 4} delay={0.8} />
      <Meter x={560} y={330} w={360} value={s === 4 ? 1 : 0} tone="danger" label="worst staleness" valueLabel="1 hour" show={s === 4} delay={0.4} />
      <Meter x={560} y={450} w={360} value={s === 4 ? 0.1 : 0} tone="warning" label="database load" valueLabel="low" show={s === 4} delay={0.8} />
      <Label x={500} y={650} size="sm" tone="faint" show={s === 4}>
        bars are illustrative
      </Label>

      {/* step 5+: pick by tolerable staleness */}
      <Table
        x={70}
        y={180}
        columns={['data', 'how stale is OK?', 'TTL (example)']}
        colW={[300, 300, 260]}
        rowH={64}
        rows={[
          ['stock left', 'seconds', '10 s'],
          ['product text', 'an hour', '1 h'],
          ['list of countries', 'a day', '24 h'],
        ]}
        show={s >= 5}
      />
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s >= 5} delay={0.3}>
        must be exact (a bank balance)? don't rely on a TTL: delete the copy on write or skip the cache
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The countdown',
  steps: [
    {
      caption: 'A read misses, so the app fetches `price:7 = $10` from the database and stores a copy with a **TTL** (time to live) of 60 seconds: a countdown after which the cache deletes the entry.',
      duration: 11000,
    },
    {
      caption: 'At 30 seconds, reads still hit the cached `$10` and the timer shows 30 seconds left. While the timer runs, the database is not asked.',
      duration: 9000,
    },
    {
      caption: 'At 40 seconds someone changes the price to `$12` in the database. The cache does not know: at 45 seconds it still answers `$10`. The copy is **stale**, and stays so until the timer runs out.',
      duration: 12000,
    },
    {
      caption: 'At 60 seconds the entry **expires** and is deleted. The next read, at 70 seconds, misses, fetches `$12` and stores it with a fresh 60-second timer (50 s left by 80 s). So a change shows up at most one TTL late.',
      duration: 13000,
      checkpoint: {
        prompt: 'The entry\'s timer reached 0 at 60 s. A read for price:7 arrives at 70 s. What happens?',
        options: ['The cache returns $10', 'A miss: the app reads $12 from the database and caches it again', 'The cache returns an error'],
        answer: 1,
        explanation: 'The expired entry was deleted, so the read misses, gets the current $12 and starts a new 60-second timer.',
      },
    },
    {
      caption: 'Picking a TTL is a trade-off. Short: copies are fresh but expire often, so more reads miss and hit the database. Long: few misses and a light database, but changes can stay invisible for that long.',
      duration: 13000,
    },
    {
      caption: 'So choose by asking **how stale may this data be?** Seconds for stock levels, an hour for product text, a day for a country list. Data that must be exact needs the copy removed when it changes, with the TTL only as a safety net.',
      duration: 14000,
    },
    {
      caption: 'The interview answer: a TTL makes each cache entry expire after a set time, so stale data lasts at most one TTL. Shorter means fresher but more misses and database load; pick it from how much staleness the data can tolerate.',
      duration: 12000,
    },
  ],
  Scene,
});
