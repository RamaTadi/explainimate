'use client';
import { Arrow, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app ink · cache accent · database info · writes in flight warning
 *   dirty (not yet saved) warning · saved / correct success · lost data, crash, miss danger
 */

const APP: Point = [140, 300];
const CACHE: Point = [500, 300];
const DB: Point = [850, 300];
const REQ = 284;
const REP = 320;
const go = (a: Point, b: Point): Point[] => [[a[0] + 56, REQ], [b[0] - 56, REQ]];
const back = (a: Point, b: Point): Point[] => [[a[0] - 56, REP], [b[0] + 56, REP]];
const around: Point[] = [[APP[0] + 40, APP[1] - 56], [300, 196], [700, 196], [DB[0] - 40, DB[1] - 56]];

type Row = [string, string, string];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flows = s <= 5;
  const crashed = s === 3;
  const wb = s <= 3;

  // cache rows: key, value, state
  const cacheRows: Row[] =
    s === 0 ? [] : s === 1 ? [['likes:7', '3', 'dirty']] : s === 2 ? [['likes:7', '3', 'saved']] : s === 3 ? [['likes:7', '5', 'dirty']] : [];
  const dbRows: [string, string][] = wb ? [['likes:7', s >= 2 ? '3' : '0']] : s === 4 ? [['report:9', 'v2']] : [['report:9', 'v2']];
  const cacheRows2: Row[] = s === 5 ? [['report:9', 'v2', 'saved']] : [];
  const rows = wb ? cacheRows : cacheRows2;

  return (
    <>
      <SceneTitle sub={wb ? 'write-back: confirm now, save to the database later' : s <= 5 ? 'write-around: skip the cache on writes' : 'four places a write can go'}>Write-back and write-around</SceneTitle>

      <NetNode kind="server" x={APP[0]} y={APP[1]} label="app" tone="ink" size={100} show={flows} />
      <NetNode kind="cache" x={CACHE[0]} y={CACHE[1]} label={crashed ? undefined : 'cache'} tone="accent" size={100} show={flows} glow={s === 1} />
      <NetNode key="crash" kind="cache" x={CACHE[0]} y={CACHE[1]} label="cache crashed" tone="danger" size={100} show={crashed} delay={2.4} glow />
      <NetNode kind="db" x={DB[0]} y={DB[1]} label="database" tone="info" size={100} show={flows} glow={s === 2} />

      <Table
        x={350}
        y={455}
        columns={['key', 'value', 'state']}
        colW={[140, 80, 110]}
        rowH={46}
        label="cache holds"
        rows={rows}
        rowKeys={rows.map((r) => `${r[0]}-${r[1]}-${r[2]}`)}
        highlightRows={rows.length ? { 0: crashed ? 'danger' : rows[0]![2] === 'dirty' ? 'warning' : 'success' } : {}}
        delay={s === 1 ? 1.2 : s === 2 ? 2.2 : s === 3 ? 1.9 : s === 5 ? 2.6 : 0}
        show={flows}
      />
      <Label x={505} y={600} size="md" tone="danger" weight={650} show={crashed} delay={2.6}>
        gone with the crash: likes 4 and 5
      </Label>
      <Table x={735} y={455} columns={['key', 'value']} colW={[140, 90]} rowH={46} label="database holds" rows={dbRows} rowKeys={dbRows.map((r) => r.join('-'))} highlightRows={s === 2 || s === 4 ? { 0: 'success' } : {}} delay={s === 2 ? 2.2 : s === 4 ? 1.6 : 0} show={flows} />

      {/* step 1: three writes, each confirmed at once by the cache */}
      {s === 1 && [1, 2, 3].map((n, i) => <Travel key={`w${n}`} path={go(APP, CACHE)} label={`like ${n}`} delay={0.2 + i * 0.9} duration={0.7} absorb />)}
      {s === 1 && [1, 2, 3].map((n, i) => <Travel key={`ok${n}`} path={back(CACHE, APP)} label="ok" tone="accent" delay={0.9 + i * 0.9} duration={0.6} absorb />)}
      <Label x={DB[0]} y={200} size="sm" tone="muted" wrap={260} show={s === 1} delay={3}>
        the database still says 0
      </Label>

      {/* step 2: the flush, one batched write */}
      {s === 2 && <Travel key="flush" path={go(CACHE, DB)} label="flush: likes=3" delay={0.4} duration={1.6} glow absorb />}
      <Label x={500} y={640} size="sm" tone="success" wrap={860} show={s === 2} delay={2.4}>
        three writes became one database write
      </Label>

      {/* step 3: two more likes, then the crash before the flush */}
      {s === 3 && [4, 5].map((n, i) => <Travel key={`w${n}`} path={go(APP, CACHE)} label={`like ${n}`} delay={0.2 + i * 0.8} duration={0.7} absorb />)}
      {s === 3 && [4, 5].map((n, i) => <Travel key={`ok${n}`} path={back(CACHE, APP)} label="ok" tone="accent" delay={0.9 + i * 0.8} duration={0.6} absorb />)}
      <Label x={500} y={660} size="sm" tone="danger" wrap={860} show={crashed} delay={2.8}>
        the app was told ok, but the only copy was in the cache
      </Label>

      {/* step 4: write-around goes over the cache to the database */}
      <Arrow from={around[0]!} to={around[3]!} bend={-0.12} tone="warning" dashed show={s === 4 || s === 5} />
      {s === 4 && <Travel key="wa" path={around} label="write report:9" delay={0.2} duration={1.4} absorb />}
      {s === 4 && <Travel key="del" path={go(APP, CACHE)} label="delete old copy" tone="danger" delay={0.6} duration={1} absorb />}
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 4} delay={1.8}>
        the cache is not filled: no space spent on data nobody may read
      </Label>

      {/* step 5: the next read misses and goes to the database */}
      {s === 5 && <Travel key="get" path={go(APP, CACHE)} label="GET report:9" delay={0.2} duration={0.8} absorb />}
      <Label x={320} y={370} size="md" tone="danger" weight={650} show={s === 5} delay={1}>
        miss
      </Label>
      {s === 5 && <Travel key="rd" path={go(CACHE, DB)} label="read" delay={1.2} duration={0.8} absorb />}
      {s === 5 && <Travel key="rv" path={back(DB, CACHE)} label="v2" tone="info" delay={2} duration={0.7} absorb />}

      {/* step 6-7: compare */}
      <Table
        x={40}
        y={170}
        columns={['policy', 'write lands in', 'database updated', 'risk']}
        colW={[200, 210, 240, 270]}
        rowH={70}
        rows={[
          ['write-through', 'cache + db', 'right away', 'slower writes'],
          ['write-back', 'cache only', 'later, batched', 'lost on crash'],
          ['write-around', 'db only', 'right away', 'next read miss'],
        ]}
        highlightRows={s === 6 ? { 1: 'danger' } : { 1: 'warning', 2: 'info' }}
        show={s >= 6}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.4}>
        write-back for data you can lose or rebuild (counters) · write-around for data written often, read rarely
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Write later, or write around',
  steps: [
    { caption: 'Write-through writes the cache and the database together. **Write-back** makes a different choice: the cache confirms the write now and saves it to the database **later**.', duration: 8500 },
    { caption: 'Three likes arrive. Each lands in the cache and gets its ok at once. The entry is **dirty**: changed in the cache, not yet saved. The database still says 0.', duration: 10500 },
    { caption: 'A moment later the cache **flushes**: it writes its dirty entries to the database in one batch. Three writes became one database write, which is why write-back is so fast.', duration: 10000 },
    {
      caption: 'Likes 4 and 5 arrive and are confirmed. Then the cache **crashes** before the next flush. They are **lost**: the app was told ok, but the only copy was in the cache.',
      duration: 12000,
      checkpoint: {
        prompt: 'Likes 4 and 5 are confirmed by the cache, then the cache crashes before flushing. What does the database end up with?',
        options: ['5 likes: the cache saved them', '3 likes: the last two are lost', '0 likes: everything is lost'],
        answer: 1,
        explanation: 'The flush already saved 3. Likes 4 and 5 existed only in the cache, so the crash loses them even though the app was told they succeeded.',
      },
    },
    { caption: '**Write-around**: the write goes straight to the database and skips the cache. Any old copy of the key is deleted, so nobody reads a stale value.', duration: 9500 },
    { caption: 'The cost: the next read of `report:9` is a **miss**, a trip to the database. That is fine for data that is written often but read rarely, such as logs or bulk imports.', duration: 10000 },
    { caption: 'Side by side: write-through updates both now and slows writes; write-back is fastest but can lose writes on a crash; write-around keeps the cache clean but the next read misses.', duration: 11000 },
    { caption: 'The interview answer: write-back confirms once the write is in the cache and saves it later in batches, fast but a crash loses unflushed writes. Write-around writes only the database, at the cost of a miss on the next read.', duration: 11000 },
  ],
  Scene,
});
