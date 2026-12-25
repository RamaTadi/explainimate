'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client and app ink · cache success · database info
 *   requests for real keys ink-on-warning travel · requests for missing keys danger
 *   the null marker muted · the Bloom filter accent
 * Ids and the 60 s TTL are illustrative.
 */

const CLIENT: Point = [90, 390];
const FILTER: Point = [250, 390];
const APP: Point = [420, 390];
const CACHE: Point = [680, 250];
const DB: Point = [680, 530];

const toApp: Point[] = [[CLIENT[0] + 45, 390], [APP[0] - 50, 390]];
const toCache: Point[] = [[APP[0] + 50, 370], [CACHE[0] - 50, 270]];
const toDb: Point[] = [[APP[0] + 50, 410], [DB[0] - 50, 510]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sys = s <= 6;
  const filter = s === 6;
  const entries = c.pick<string>({ 0: '42 → Ann', 4: '42 → Ann\n999999 → null (60 s)', 5: '42 → Ann\n999999 → null\n123457 → null\n888001 → null …', 6: '42 → Ann' });
  const dbLoad = c.pick({ 0: 0.15, 2: 0.25, 3: 0.95, 4: 0.2, 5: 0.9, 6: 0.15 });

  const req = (k: string, label: string, tone: 'warning' | 'danger', d: number, viaDb: boolean, start: Point[] = toApp) => (
    <g key={`${k}-${s}`}>
      <Travel path={start} label={label} size="xs" tone={tone} absorb delay={d} duration={0.8} />
      <Travel path={toCache} label="?" size="xs" tone={tone} absorb delay={d + 0.9} duration={0.7} />
      {viaDb && <Travel path={toDb} label="?" size="xs" tone={tone} absorb delay={d + 1.7} duration={0.7} />}
    </g>
  );

  return (
    <>
      <SceneTitle sub="requests for keys that don't exist miss the cache every time">Cache penetration</SceneTitle>

      <NetNode kind="user" x={CLIENT[0]} y={CLIENT[1]} size={80} label="clients" show={sys} />
      <Box x={FILTER[0]} y={FILTER[1]} w={150} h={84} label="Bloom" sub="existing ids" tone="accent" fill="soft" glow={filter} show={filter} />
      <NetNode kind="server" x={APP[0]} y={APP[1]} size={96} label="app" show={sys} />
      <NetNode kind="cache" x={CACHE[0]} y={CACHE[1]} size={96} label="cache" tone="success" show={sys} />
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={96} label="database" tone={dbLoad > 0.8 ? 'danger' : 'info'} glow={dbLoad > 0.8} show={sys} />
      <Label x={CACHE[0] + 62} y={CACHE[1]} anchor="start" size="xs" mono tone="success" show={sys}>
        {entries}
      </Label>
      <Meter x={580} y={680} w={200} value={dbLoad} tone={dbLoad > 0.8 ? 'danger' : 'info'} label="DB load" duration={1.4} show={sys} />

      {s === 0 && req('hit', 'id 42', 'warning', 0.2, false)}
      <Label x={280} y={560} size="sm" tone="success" wrap={380} show={s === 0} delay={1.8}>
        hit: answered from the cache
      </Label>

      {s === 1 && req('miss', 'id 999999', 'danger', 0.2, true)}
      <Label x={280} y={560} size="sm" tone="danger" wrap={380} show={s === 1} delay={2.6}>
        DB: not found. Nothing to cache.
      </Label>
      <Label x={280} y={620} size="sm" tone="muted" wrap={380} show={s === 2}>
        The next request for 999999 misses again, and again.
      </Label>
      {s === 2 && req('again', 'id 999999', 'danger', 0.2, true)}

      {s === 3 && [0, 1, 2, 3, 4].map((i) => req(`flood${i}`, `id ${[123457, 888001, 555190, 700023, 314159][i]}`, 'danger', i * 0.4, true))}
      <Label x={280} y={600} size="sm" tone="danger" wrap={380} show={s === 3} delay={2.4}>
        Every made-up id passes the cache and lands on the database.
      </Label>

      {s === 4 && [0, 1, 2].map((i) => req(`null${i}`, 'id 999999', 'danger', i * 0.5, false))}
      <Label x={280} y={600} size="sm" tone="success" wrap={380} show={s === 4} delay={1.6}>
        Repeats now hit the cached "not found".
      </Label>

      {s === 5 && [0, 1, 2].map((i) => req(`rand${i}`, `id ${[123457, 888001, 555190][i]}`, 'danger', i * 0.5, true))}
      <Label x={280} y={600} size="sm" tone="danger" wrap={380} show={s === 5} delay={2}>
        Random ids are all new: still misses, and the cache fills with junk.
      </Label>

      {s === 6 && [0, 1, 2].map((i) => <Travel key={`bf${i}`} path={[[CLIENT[0] + 45, 390], [FILTER[0] - 75, 390]]} label={`id ${[123457, 888001, 555190][i]}`} size="xs" tone="danger" absorb delay={i * 0.5} duration={0.7} />)}
      {s === 6 && req('ok', 'id 42', 'warning', 1.8, false, [[FILTER[0] + 75, 390], [APP[0] - 50, 390]])}
      <Label x={FILTER[0]} y={500} size="sm" tone="accent" wrap={260} show={s === 6} delay={0.9}>
        definitely not: rejected
      </Label>
      <Label x={280} y={620} size="sm" tone="muted" wrap={380} show={s === 6} delay={2.6}>
        "maybe" (like id 42) continues as usual
      </Label>

      <Table
        x={60}
        y={180}
        columns={['', 'null caching', 'Bloom filter']}
        colW={[290, 300, 300]}
        rowH={70}
        rows={[
          ['same missing id', 'stopped', 'stopped'],
          ['random missing ids', 'still miss', 'stopped'],
          ['cost', 'junk entries, TTL', 'keep filter updated'],
          ['also', 'validate ids', 'rate-limit floods'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={420} size="md" wrap={840} show={s === 8} delay={0.2}>
        Requests for missing keys are never cached, so they all hit the database. Cache "not found" briefly for repeats, and put a Bloom filter of existing ids in front for random ones.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Missing keys slip through',
  steps: [
    { caption: 'With **cache-aside**, the app checks the cache first. User 42 is in the cache, so the request is a hit and the database is never touched.', duration: 9000 },
    { caption: 'A request for user 999999, who does not exist. Cache miss, so the app asks the database: not found. There is no value to store, so **nothing is cached**.', duration: 10500 },
    { caption: 'So the next request for 999999 misses the cache again and goes to the database again. A missing key never becomes a cache hit.', duration: 9000 },
    { caption: 'Now a buggy client or an attacker sends thousands of made-up ids. Every one passes the cache and lands on the database. This is **cache penetration**: the cache no longer protects the database.', duration: 12000 },
    {
      caption: 'Fix 1, **null caching**: when the database says not found, cache a "nothing here" marker with a short **TTL** (time to live: it expires after, say, 60 seconds). Repeats of 999999 are now cache hits.',
      duration: 12500,
      checkpoint: {
        prompt: 'The same missing id, 999999, is requested over and over. What simple change keeps the repeats away from the database?',
        options: ['Make the cache bigger', 'Cache a short-lived "not found" marker for 999999', 'Add a read replica'],
        answer: 1,
        explanation: 'The problem is that nothing is cached for a missing key. Caching "not found" with a short TTL turns every repeat into a cache hit.',
      },
    },
    { caption: 'But null caching only helps with repeats. Random ids are all different, so each one still misses and reaches the database, and the markers fill the cache with junk.', duration: 10500 },
    { caption: 'Fix 2, a **Bloom filter** loaded with every existing id, checked before the app goes to the cache. Made-up ids get "definitely not" and are rejected at once; "maybe", like id 42, continues as usual.', duration: 12500 },
    { caption: 'Compared: null caching stops repeated missing keys; a Bloom filter also stops random ones but must be kept updated as ids are created. Validating id formats and rate-limiting floods help too. They are often combined.', duration: 12000 },
    { caption: 'The interview answer: requests for keys that do not exist are never cached, so they all hit the database. I cache "not found" briefly for repeats and put a Bloom filter of existing ids in front to reject random ones.', duration: 11500 },
  ],
  Scene,
});
