'use client';
import { Box, Label, SceneTitle, Table, Timeline, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   cache accent · database info · the write / delete in flight warning
 *   stale data danger · fresh after the fix success
 * Times are illustrative seconds.
 */

const TL = { x: 60, y: 330, w: 880, labelW: 290, laneH: 66 };
const px = TL.x + TL.labelW;
const sx = (t: number) => px + (t / 60) * (TL.w - TL.labelW);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const top = s <= 5;
  const until = c.pick({ 0: 8, 1: 14, 2: 60 });
  const cursor = c.pick<number | undefined>({ 0: 8, 1: 14, 2: undefined });

  // the cache box: [label, tone, when it lands]
  const cacheState: [string, Tone, number] =
    s === 0 ? ['cache: $10', 'accent', 0] : s === 1 ? ['cache: $10  (stale)', 'danger', 1.6] : s === 2 ? ['cache: $12  (reloaded)', 'accent', 2.2] : s === 3 ? ['cache: $12  (reloaded)', 'success', 2.6] : ['cache: $12', 'success', 0];
  const dbVal = s === 0 ? 'database: $10' : 'database: $12';

  const lanes = [
    { id: 'db', label: 'database', segments: [{ start: 0, end: 10, tone: 'info' as const, label: '$10' }, { start: 10, end: 60, tone: 'info' as const, label: '$12' }] },
    {
      id: 'ttl',
      label: 'cache, TTL 30s',
      segments: [{ start: 0, end: 10, tone: 'accent' as const, label: '$10' }, { start: 10, end: 30, tone: 'danger' as const, label: 'stale $10' }, { start: 30, end: 60, tone: 'accent' as const, label: '$12' }],
    },
    ...(s >= 3
      ? [{ id: 'del', label: 'delete on write', segments: [{ start: 0, end: 10, tone: 'accent' as const, label: '$10' }, { start: 10, end: 12, ghost: true }, { start: 12, end: 60, tone: 'success' as const, label: '$12' }] }]
      : []),
  ];

  return (
    <>
      <SceneTitle sub="the database changed; the cached copy did not">TTL and cache invalidation</SceneTitle>

      {/* the two copies */}
      <Box key={`cache-${s}`} x={290} y={225} w={360} h={70} label={cacheState[0]} mono labelSize="sm" tone={cacheState[1]} fill="soft" glow={s >= 1 && s <= 3} glowTone={cacheState[1]} show={top} delay={cacheState[2]} from={cacheState[2] ? 'scale' : 'none'} />
      <Box key={`db-${dbVal}`} x={750} y={225} w={320} h={70} label={dbVal} mono labelSize="sm" tone="info" fill="soft" show={top} delay={s === 1 ? 1.2 : 0} from={s === 1 ? 'scale' : 'none'} />
      {s === 1 && <Travel key="upd" path={[[960, 150], [750, 150], [750, 186]]} label="UPDATE $12" delay={0.2} duration={1} absorb />}
      {s === 3 && <Travel key="del" path={[[960, 150], [290, 150], [290, 186]]} label="DELETE price:7" delay={0.4} duration={1.6} absorb />}

      {/* the timeline of what readers see */}
      <Timeline lanes={lanes} {...TL} domain={[0, 60]} until={until} cursor={cursor} ticks={[0, 10, 20, 30, 40, 50, 60]} tickFormat={(v) => `${v}s`} show={top} />
      <Label x={sx(20)} y={620} size="sm" tone="danger" weight={650} show={s === 2} delay={0.9}>
        stale for up to the TTL
      </Label>
      <Label x={sx(11)} y={620} size="sm" tone="success" weight={650} anchor="start" show={s === 3} delay={1.6}>
        stale window ≈ 0: the next read reloads
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 4} delay={0.3}>
        two writers updating the cache can land in the wrong order and leave the old price; a delete is safe in any order
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.3}>
        if a delete is lost (a crash right after the database write), the TTL still removes the stale copy
      </Label>
      <Label x={500} y={705} size="xs" tone="faint" show={top && s >= 2}>
        times are illustrative
      </Label>

      {/* picking a TTL */}
      <Table
        x={60}
        y={170}
        columns={['TTL', 'freshness', 'database load']}
        colW={[200, 360, 320]}
        rowH={72}
        rows={[
          ['short (5 s)', 'nearly fresh', 'more misses'],
          ['long (1 h)', 'stale up to 1 h', 'few misses'],
        ]}
        highlightRows={{ 0: 'info', 1: 'warning' }}
        show={s >= 6}
      />
      <Label x={500} y={440} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.4}>
        Ask how stale the business can tolerate: seconds for prices and stock, hours for a profile picture.
      </Label>
      <Label x={500} y={560} size="sm" tone="accent" wrap={860} show={s === 7} delay={0.3}>
        delete on write · TTL as the safety net
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The stale window',
  steps: [
    { caption: 'A product costs $10. The database has it, and so does the cache. Below is a timeline of what readers see, second by second.', duration: 8000 },
    { caption: 'At second 10 the price changes to $12 in the database. The cache still says $10: it is now **stale**, and every reader gets the wrong price.', duration: 9500 },
    {
      caption: 'Fix 1, a **TTL** (time to live): the entry was cached at second 0 with a 30-second expiry timer. At second 30 it expires, and the next read reloads $12. Readers saw the old price for 20 seconds.',
      duration: 12000,
      checkpoint: {
        prompt: 'The entry was cached at second 0 with a 30 s TTL, and the price changed at second 10. Until when do readers see $10?',
        options: ['Until second 10: the cache notices the change', 'Until second 30, when the entry expires', 'Forever, until someone restarts the cache'],
        answer: 1,
        explanation: 'The cache does not know the database changed. It keeps serving $10 until the TTL runs out at second 30; staleness lasts at most the TTL.',
      },
    },
    { caption: 'Fix 2, **delete on write**: when the app updates the database, it also deletes the cache key. The next read misses and loads $12. The stale window shrinks to almost nothing.', duration: 11000 },
    { caption: 'Why delete rather than write the new price into the cache? Two writers updating the cache at once can land in the wrong order and leave the older price behind. A delete is safe in any order.', duration: 11000 },
    { caption: 'Keep a TTL anyway, as a **safety net**. If a delete is ever lost, say the app crashes right after the database write, the stale copy still disappears within the TTL.', duration: 10000 },
    { caption: 'Picking a TTL is a trade-off: short means fresher data but more misses and more database load; long means fewer misses but staler data. Ask how stale the business can tolerate.', duration: 10500 },
    { caption: 'The interview answer: delete the cache key whenever the row changes so the next read reloads fresh data, and keep a TTL as a safety net. The TTL length trades freshness against database load.', duration: 10500 },
  ],
  Scene,
});
