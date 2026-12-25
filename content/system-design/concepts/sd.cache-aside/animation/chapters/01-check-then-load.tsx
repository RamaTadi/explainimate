'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the app (which runs the code) and its calls info · the cache and hits success
 *   the database ink · a miss and the database trip warning · the write and its delete accent
 */

const READ = `def get_user(user_id):
    key = f"user:{user_id}"
    user = cache.get(key)            # look in the cache
    if user is not None:
        return user                  # hit
    user = db.query_user(user_id)    # miss: read the DB
    cache.set(key, user, ttl=300)    # store a copy
    return user`;

const WRITE = `def update_name(user_id, name):
    db.update_user(user_id, name)   # 1. database first
    cache.delete(f"user:{user_id}") # 2. drop the copy`;

const Y = 610;
const APP: Point = [500, Y];
const CACHE: Point = [170, Y];
const DB: Point = [830, Y];
const toCache: Point[] = [[APP[0] - 50, Y - 14], [CACHE[0] + 50, Y - 14]];
const fromCache: Point[] = [[CACHE[0] + 50, Y + 14], [APP[0] - 50, Y + 14]];
const toDb: Point[] = [[APP[0] + 50, Y - 14], [DB[0] - 50, Y - 14]];
const fromDb: Point[] = [[DB[0] - 50, Y + 14], [APP[0] + 50, Y + 14]];

const HL: Record<number, number[]> = { 0: [], 1: [3, 4], 2: [6], 3: [7, 8], 4: [3, 4, 5], 5: [2, 3], 6: [] };
const ENTRY: Record<number, string | null> = { 0: null, 3: 'user:42 = Asha', 5: null, 6: null };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const entry = c.pick(ENTRY);
  const hl = HL[s] ?? [];

  return (
    <>
      <SceneTitle sub="the app checks the cache, and fills it on a miss">Cache-aside</SceneTitle>

      <CodeBlock x={40} y={130} w={920} code={READ} lineH={38} highlight={hl} highlightTone={s === 4 ? 'success' : s === 1 || s === 2 ? 'warning' : 'accent'} focus={hl.length > 0} show={s <= 4} />
      <CodeBlock x={40} y={170} w={920} code={WRITE} lineH={44} highlight={hl} highlightTone="accent" focus show={s === 5} />

      <NetNode kind="cache" x={CACHE[0]} y={Y} size={84} tone="success" label="cache" show={diagram} glow={s === 4} />
      <NetNode kind="client" x={APP[0]} y={Y} size={84} tone="info" label="app" sub="runs this code" show={diagram} />
      <NetNode kind="db" x={DB[0]} y={Y} size={84} tone="ink" label="database" show={diagram} />
      <Box key={`entry-${entry}`} x={CACHE[0]} y={Y - 92} w={250} h={46} label={entry ?? 'empty'} mono labelSize="xs" tone={entry ? 'success' : 'faint'} fill={entry ? 'soft' : 'surface'} show={diagram} delay={s === 3 ? 1 : s === 5 ? 3 : 0} />

      {/* step 1: look in the cache, miss */}
      {s === 1 && [
        <Travel key="g1" path={toCache} label="GET user:42" size="xs" tone="info" delay={0.3} duration={1} absorb />,
        <Travel key="n1" path={fromCache} label="None" size="xs" tone="warning" delay={1.5} duration={1} absorb />,
      ]}
      {/* step 2: read the database */}
      {s === 2 && [
        <Travel key="q2" path={toDb} label="SELECT id=42" size="xs" tone="warning" delay={0.3} duration={1.4} absorb />,
        <Travel key="r2" path={fromDb} label="Asha" size="xs" tone="ink" delay={1.9} duration={1.4} absorb />,
      ]}
      {/* step 3: store a copy, then return */}
      {s === 3 && <Travel key="s3" path={toCache} label="SET ttl=300" size="xs" tone="info" delay={0.2} duration={1} absorb />}
      {/* step 4: second call, a hit */}
      {s === 4 && [
        <Travel key="g4" path={toCache} label="GET user:42" size="xs" tone="info" delay={0.3} duration={1} absorb />,
        <Travel key="h4" path={fromCache} label="Asha" size="xs" tone="success" delay={1.5} duration={1} absorb glow />,
      ]}
      <Label x={DB[0]} y={Y - 92} size="sm" tone="success" show={s === 4} delay={2.4}>
        not asked
      </Label>
      {/* step 5: a write updates the database, then deletes the copy */}
      {s === 5 && [
        <Travel key="w5" path={toDb} label="UPDATE name=Ravi" size="xs" tone="accent" delay={0.3} duration={1.4} absorb />,
        <Travel key="d5" path={toCache} label="DELETE user:42" size="xs" tone="accent" delay={2} duration={1} absorb />,
      ]}
      <Label x={500} y={420} size="sm" tone="muted" wrap={880} show={s === 5} delay={3.4}>
        the next get_user(42) misses and loads Ravi from the database
      </Label>

      {/* step 6+: trade-offs */}
      <Box x={500} y={220} w={860} h={70} label="only data that is actually read gets cached (lazy)" labelSize="sm" tone="success" fill="soft" show={s >= 6} />
      <Box x={500} y={310} w={860} h={70} label="cache down? the app still works, just slower" labelSize="sm" tone="success" fill="soft" show={s >= 6} delay={0.4} />
      <Box x={500} y={400} w={860} h={70} label="first read of every key is a miss (cold cache)" labelSize="sm" tone="warning" fill="soft" show={s >= 6} delay={0.8} />
      <Box x={500} y={490} w={860} h={70} label="a missed delete leaves stale data: the TTL is the safety net" labelSize="sm" tone="warning" fill="soft" show={s >= 6} delay={1.2} />
    </>
  );
}

export default defineChapter({
  title: 'Check, then load',
  steps: [
    {
      caption: 'In **cache-aside** (also called lazy loading) the **app** manages the cache itself. The cache sits beside the app, not between the app and the database; the app decides when to read it and when to fill it.',
      duration: 12000,
    },
    {
      caption: 'A request calls `get_user(42)`. The app first asks the cache for the key `user:42`. The cache is empty, so it returns `None`: a **miss**.',
      duration: 10000,
    },
    {
      caption: 'On a miss the app reads the database itself, the slow trip, and gets the row for user 42: Asha.',
      duration: 8500,
    },
    {
      caption: 'Before returning, the app **stores a copy** in the cache under `user:42`, with a TTL of 300 seconds so it cannot stay stale forever. Then it returns Asha.',
      duration: 10000,
    },
    {
      caption: 'The next `get_user(42)` finds the copy: a **hit**. The function returns at line 5 and the database is not asked at all.',
      duration: 10000,
      checkpoint: {
        prompt: 'get_user(42) is called again 10 seconds later. Which lines run, and is the database queried?',
        options: ['Lines 1–8; the database is queried again', 'Lines 1–5; a hit, the database is not queried', 'Only line 7, to refresh the copy'],
        answer: 1,
        explanation: 'cache.get finds user:42, so the if on line 4 is true and line 5 returns the copy. Lines 6–8 never run.',
      },
    },
    {
      caption: 'Writes: update the **database first**, then **delete** the cached copy instead of updating it. The next read misses and loads the fresh value. Deleting is simpler and safer than trying to keep two copies in step.',
      duration: 13000,
    },
    {
      caption: 'Trade-offs: only data that is actually read gets cached, and if the cache is down the app still works, just slower. But every key\'s first read is a miss, and a missed delete leaves stale data until the TTL expires.',
      duration: 13000,
    },
    {
      caption: 'The interview answer: in cache-aside the app checks the cache; on a miss it reads the database, stores the result with a TTL and returns it. On writes it updates the database and deletes the cached key.',
      duration: 11000,
    },
  ],
  Scene,
});
