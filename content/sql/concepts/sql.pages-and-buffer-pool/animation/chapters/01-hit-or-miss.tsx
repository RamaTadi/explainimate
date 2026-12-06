'use client';
import { Arrow, BarChart, Cells, CodeBlock, Label, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

const POOL = { x: 560, y: 250, cell: 84, gap: 12 };
const DISK = { x: 500, y: 520, cell: 52, gap: 8 };
const DISK_PAGES = ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8'];
const BOTTOM = 722;

type Slot = string | null;
/** buffer pool contents per step */
const POOLS: Record<number, Slot[]> = {
  0: [null, null, null, null],
  1: ['p3', null, null, null],
  2: ['p3', null, null, null],
  3: ['p3', 'p5', 'p1', 'p7'],
  4: ['p3', 'p8', 'p1', 'p7'],
};

const poolXY = (i: number): [number, number] => [cellX(POOL.x, i, POOL.cell, POOL.gap), POOL.y];
const diskXY = (i: number): [number, number] => [cellX(DISK.x, i, DISK.cell, DISK.gap), DISK.y];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pool = POOLS[Math.min(s, 4)] ?? POOLS[4]!;
  const poolTint: Record<number, Tone> = s === 1 ? { 0: 'warning' } : s === 2 ? { 0: 'success' } : s === 3 ? { 1: 'muted' } : s === 4 ? { 1: 'warning' } : {};
  const diskTint: Record<number, Tone> = s === 1 ? { 2: 'warning' } : s === 4 ? { 7: 'warning' } : {};
  const need = c.pick<string>({ 0: '', 1: 'p3', 3: 'p8' });

  return (
    <>
      <SceneTitle sub="memory is fast, disk is slow">Pages and the buffer pool</SceneTitle>

      <CodeBlock x={40} y={130} w={440} lineH={36} lang="sql" code={'SELECT *\nFROM orders\nWHERE id = 103;'} highlight={s >= 1 && s <= 2 ? [3] : []} show={s <= 4} />
      <Label x={40} y={320} anchor="start" size="sm" mono weight={650} tone="accent" show={s >= 1 && s <= 4}>
        {`needs page: ${need}`}
      </Label>

      <Label x={POOL.x - 20} y={POOL.y - POOL.cell / 2 - 24} anchor="start" size="sm" tone="accent">
        buffer pool (memory): 4 slots
      </Label>
      <Cells values={pool} keys={pool.map((p, i) => p ?? `empty${i}`)} x={POOL.x} y={POOL.y} cell={POOL.cell} gap={POOL.gap} indices={false} highlight={poolTint} />

      <Label x={DISK.x} y={DISK.y - DISK.cell / 2 - 24} anchor="start" size="sm" tone="muted">
        disk: every page of the table
      </Label>
      <Cells values={DISK_PAGES} x={DISK.x} y={DISK.y} cell={DISK.cell} gap={DISK.gap} indices={false} highlight={diskTint} />

      {/* miss: copy from disk into the pool */}
      <Arrow from={diskXY(2)} to={poolXY(0)} trim={[34, 50]} tone="warning" show={s === 1} draw label="miss: read from disk (slow)" labelSize="xs" />
      <Arrow from={[40 + 260, 320]} to={poolXY(0)} trim={[10, 50]} bend={-0.2} tone="success" show={s === 2} draw label="hit: no disk (fast)" labelSize="xs" />
      <Label x={cellX(POOL.x, 1, POOL.cell, POOL.gap)} y={POOL.y + 74} size="xs" tone="muted" show={s === 3}>
        not used recently
      </Label>
      <Arrow from={diskXY(7)} to={poolXY(1)} trim={[34, 50]} tone="warning" show={s === 4} draw label="p5 evicted, p8 loaded" labelSize="xs" />

      <BarChart
        x={80}
        y={380}
        w={320}
        h={230}
        yLabel="time for the same query"
        format={(v) => `${v} s`}
        show={s >= 5}
        bars={[
          { label: '1st run (cold)', value: 4, tone: 'warning' },
          { label: '2nd run (warm)', value: 0.2, tone: 'success' },
        ]}
      />

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        the database reads whole pages, and keeps them in memory once read
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={900} show={s === 1}>
        miss: page 3 is not in memory, so it is fetched from disk
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={900} show={s === 2}>
        hit: the next query finds page 3 already in memory
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 3}>
        the pool is full, and the next query needs page 8
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={900} show={s === 4}>
        evict a page that has not been used recently, reuse its slot
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 5}>
        same query: the second run found its pages already in memory
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 6}>
        BUFFERS output: shared hit = from memory, read = from disk
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Hit in memory, miss to disk',
  steps: [
    { caption: 'A database never fetches one row from disk; it reads the whole **page** (a fixed-size block of rows). Pages it has read are kept in a memory cache called the **buffer pool**. Here it has 4 empty slots.', duration: 9000 },
    { caption: 'The query needs order 103, which lives on page 3. The database checks the pool first: not there, a **miss**. Page 3 is read from disk into a free slot. Disk is far slower than memory, so this is the expensive part.', duration: 9500 },
    { caption: 'Another query needs page 3. This time it is in the pool: a **hit**. No disk read at all, so it is fast.', duration: 7000 },
    { caption: 'Queries keep running and the pool fills up with pages 3, 5, 1 and 7. Page 5 has not been used for a while. Now a query needs **page 8**, and there is no free slot.', duration: 8500 },
    {
      caption: 'The database **evicts** (removes) a page that has not been used recently, here page 5, and loads page 8 into its slot. Busy pages, like the top of a popular index, tend to stay; pages read once get pushed out.',
      checkpoint: {
        prompt: 'The pool is full and a query needs page 8. What happens?',
        options: ['The query fails: out of memory', 'A page not used recently is evicted and page 8 is loaded in its slot', 'Page 8 is read straight from disk every time and never cached'],
        answer: 1,
        explanation: 'The pool has a fixed number of slots. To load a new page, the database removes one that has not been used recently and reuses its slot.',
      },
      duration: 9500,
    },
    { caption: 'This is why the **same query** can take 4 seconds the first time and 0.2 seconds the second: the first run loaded its pages (a **cold** cache), the second found them in memory (a **warm** cache). Nothing was fixed.', duration: 9500 },
    { caption: 'Interview judgment: time a query more than once and say whether the cache was warm. In PostgreSQL, `EXPLAIN (ANALYZE, BUFFERS)` shows **shared hit** (pages from memory) vs **read** (pages fetched). Real fixes touch **fewer pages**.', duration: 10000 },
  ],
  Scene,
});
