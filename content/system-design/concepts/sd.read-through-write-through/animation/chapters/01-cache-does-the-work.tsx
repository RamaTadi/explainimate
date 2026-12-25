'use client';
import { Arrow, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app ink · cache accent · database info · requests in flight warning
 *   a hit / caches agreeing success · a miss danger
 */

const APP: Point = [140, 300];
const CACHE: Point = [500, 300];
const DB: Point = [850, 300];
const REQ = 284; // request lane (left to right)
const REP = 320; // reply lane (right to left)
const go = (a: Point, b: Point): Point[] => [[a[0] + 56, REQ], [b[0] - 56, REQ]];
const back = (a: Point, b: Point): Point[] => [[a[0] - 56, REP], [b[0] + 56, REP]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flows = s <= 5;
  // what each store holds, and when (seconds) a new value lands
  const cacheVal = s <= 1 ? null : s <= 3 ? 'Asha' : 'Ravi';
  const dbVal = s <= 3 ? 'Asha' : 'Ravi';
  const cacheAt = s === 2 ? 2.6 : s === 4 ? 1.2 : 0;
  const dbAt = s === 4 ? 2.4 : 0;

  return (
    <>
      <SceneTitle sub="the app talks to the cache; the cache talks to the database">Read-through and write-through</SceneTitle>

      {/* actors */}
      <NetNode kind="server" x={APP[0]} y={APP[1]} label="app" tone="ink" size={100} show={flows} />
      <NetNode kind="cache" x={CACHE[0]} y={CACHE[1]} label="cache" tone="accent" size={100} show={flows} glow={s === 2 || s === 4} />
      <NetNode kind="db" x={DB[0]} y={DB[1]} label="database" tone="info" size={100} show={flows} />

      {/* who talks to whom */}
      <Arrow from={[APP[0] + 40, APP[1] - 60]} to={[DB[0] - 40, DB[1] - 60]} bend={-0.18} tone="danger" dashed label="app reads the db itself" labelSize="sm" show={s === 0} />
      <Arrow from={[APP[0] + 56, 300]} to={[CACHE[0] - 56, 300]} tone="ink" head="both" show={s === 0} />
      <Arrow from={[CACHE[0] + 56, 300]} to={[DB[0] - 56, 300]} tone="accent" head="both" show={s >= 1 && flows} draw />
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 0}>
        cache-aside: the app checks the cache, and on a miss reads the database and fills the cache itself
      </Label>

      {/* contents */}
      <Table x={390} y={455} columns={['key', 'value']} colW={[120, 110]} rowH={46} label="cache holds" rows={cacheVal ? [['user:42', cacheVal]] : []} rowKeys={[`c-${cacheVal}`]} highlightRows={cacheVal ? { 0: s >= 3 ? 'success' : 'accent' } : {}} delay={cacheAt} show={flows} />
      <Table x={735} y={455} columns={['key', 'value']} colW={[120, 110]} rowH={46} label="database holds" rows={[['user:42', dbVal]]} rowKeys={[`d-${dbVal}`]} highlightRows={s === 5 ? { 0: 'success' } : {}} delay={dbAt} show={flows} />

      {/* step 1-2: read-through on a miss */}
      {(s === 1 || s === 2) && <Travel key={`get${s}`} path={go(APP, CACHE)} label="GET user:42" delay={0.3} duration={1} absorb={s === 2} />}
      <Label x={CACHE[0]} y={200} size="md" tone="danger" weight={650} show={s === 1} delay={1.4}>
        miss
      </Label>
      {s === 2 && <Travel key="rd" path={go(CACHE, DB)} label="read" delay={0.2} duration={0.9} absorb />}
      {s === 2 && <Travel key="rdv" path={back(DB, CACHE)} label="Asha" tone="info" delay={1.3} duration={0.9} absorb />}
      {s === 2 && <Travel key="ans" path={back(CACHE, APP)} label="Asha" tone="accent" delay={2.8} duration={1} />}

      {/* step 3: the next read is a hit */}
      {s === 3 && <Travel key="get3" path={go(APP, CACHE)} label="GET user:42" delay={0.2} duration={0.8} absorb />}
      {s === 3 && <Travel key="hit3" path={back(CACHE, APP)} label="Asha" tone="success" delay={1.1} duration={0.8} />}
      <Label x={CACHE[0]} y={200} size="md" tone="success" weight={650} show={s === 3} delay={1}>
        hit: the database is not touched
      </Label>

      {/* step 4: write-through */}
      {s === 4 && <Travel key="set" path={go(APP, CACHE)} label="SET Ravi" delay={0.2} duration={1} absorb />}
      {s === 4 && <Travel key="wr" path={go(CACHE, DB)} label="write" delay={1.3} duration={1} absorb />}
      {s === 4 && <Travel key="ok1" path={back(DB, CACHE)} label="ok" tone="info" delay={2.5} duration={0.9} absorb />}
      {s === 4 && <Travel key="ok2" path={back(CACHE, APP)} label="ok" tone="accent" delay={3.5} duration={1} />}
      <Label x={APP[0]} y={200} size="sm" tone="muted" show={s === 4} wrap={240}>
        the app waits for this ok
      </Label>

      {/* step 5: the cost of a write */}
      <Meter x={120} y={640} w={340} value={s === 5 ? 0.3 : 0} tone="accent" label="write to the cache only" show={s === 5} delay={0.4} />
      <Meter x={540} y={640} w={340} value={s === 5 ? 0.9 : 0} tone="warning" label="write-through: cache + database" show={s === 5} delay={0.4} duration={2} />
      <Label x={500} y={705} size="xs" tone="faint" show={s === 5} delay={1}>
        bar lengths are illustrative
      </Label>

      {/* step 6-7: trade-offs */}
      <Table
        x={60}
        y={170}
        columns={['policy', 'gain', 'cost']}
        colW={[230, 300, 350]}
        rowH={72}
        rows={[
          ['read-through', 'one load path', '1st read still slow'],
          ['write-through', 'never stale', 'slower writes'],
          ['write-through', 'next read hits', 'caches unread data'],
        ]}
        highlightRows={s === 7 ? { 1: 'success' } : {}}
        show={s >= 6}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.4}>
        A TTL (an expiry timer per entry) clears values that were written but never read.
      </Label>
      <Label x={500} y={620} size="sm" tone="accent" wrap={860} show={s === 7} delay={0.3}>
        app asks the cache · cache loads on a miss · writes go to both before the ok
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The cache does the work',
  steps: [
    { caption: 'Recall **cache-aside**: the app checks the cache, and on a miss it reads the database and fills the cache itself. The app talks to both.', duration: 8500 },
    { caption: '**Read-through** changes who does the work. The app talks only to the cache, and the cache talks to the database. The app asks for `user:42`, and the cache does not have it: a miss.', duration: 9500 },
    {
      caption: 'The **cache itself** reads the database, keeps a copy of Asha and returns it. The app never touched the database.',
      duration: 10000,
      checkpoint: {
        prompt: 'The cache has no `user:42`. In read-through, who reads the database?',
        options: ['The app', 'The cache', 'Nobody: the app gets an empty answer'],
        answer: 1,
        explanation: 'In read-through the loading logic lives in the cache layer: on a miss it reads the database, stores the value and returns it.',
      },
    },
    { caption: 'The next read of `user:42` is a **hit**: the cache already has it and answers straight away.', duration: 7000 },
    { caption: '**Write-through**: the app writes Ravi to the cache. The cache writes the same value to the database and only then sends the app its ok.', duration: 11000 },
    { caption: 'Now the cache and the database agree the moment the write finishes, so the next read is a fresh hit. The price: every write waits for **two** writes, so writes are slower.', duration: 10000 },
    { caption: 'Trade-offs. Read-through gives one loading path and simpler app code, but the first read is still slow. Write-through keeps the cache fresh, but slows writes and caches values nobody may read, which a TTL clears.', duration: 12000 },
    { caption: 'The interview answer: read-through means the cache loads from the database on a miss; write-through means each write goes to the cache and the database before it is confirmed, so the cache is never stale, at the cost of slower writes.', duration: 11000 },
  ],
  Scene,
});
