'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   data files (their min/max ranges) info · the filter and the files it must read accent
 *   skipped files dimmed · the second column's filter warning
 * Ranges are illustrative.
 */

const X0 = 230;
const X1 = 900;
const fx = (v: number) => X0 + ((v - 1) / 999) * (X1 - X0);
const ROW_Y = [275, 355, 435, 515];
const UNSORTED: [number, number][] = [[12, 981], [5, 995], [33, 970], [8, 999]];
const SORTED: [number, number][] = [[1, 250], [251, 500], [501, 750], [751, 1000]];
const Q: [number, number] = [400, 450];
const overlaps = ([a, b]: [number, number]) => a <= Q[1] && b >= Q[0];

/* 2-D view: x = customer_id, y = product_id (high at top). Square 120..520 × 200..600. */
const STRIPS = [170, 270, 370, 470].map((x) => ({ x, y: 400, w: 100, h: 400 }));
const QUADS = [
  { x: 220, y: 300, w: 200, h: 200 },
  { x: 420, y: 300, w: 200, h: 200 },
  { x: 220, y: 500, w: 200, h: 200 },
  { x: 420, y: 500, w: 200, h: 200 },
];
/* Files each 2-D step must read. */
const READ2D: Record<number, number[]> = { 3: [0, 1, 2, 3], 4: [0, 2], 5: [0, 1] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const line = s <= 2;
  const grid = s >= 3 && s <= 5;
  const ranges = s >= 2 ? SORTED : UNSORTED;
  const query = s === 1 || s === 2;
  const zorder = s >= 4;
  const read2d = READ2D[s] ?? [];

  return (
    <>
      <SceneTitle sub="min/max per file decides what can be skipped">Sorting and clustering</SceneTitle>

      {/* number line of customer_id */}
      <Arrow from={[X0, 232]} to={[X1, 232]} head="none" tone="muted" show={line} />
      {[1, 500, 1000].map((v) => (
        <Label key={v} x={fx(v)} y={208} size="xs" mono tone="faint" show={line}>
          {String(v)}
        </Label>
      ))}
      <Label x={X0 - 40} y={208} size="xs" mono tone="faint" anchor="end" show={line}>
        customer_id
      </Label>
      {ROW_Y.map((y, i) => {
        const r = ranges[i]!;
        const read = !query || overlaps(r);
        const tone: Tone = query && read ? 'accent' : 'info';
        return (
          <g key={`f${i}`} opacity={read ? 1 : 0.3}>
            <Label x={150} y={y - 12} size="sm" mono tone="muted" show={line}>
              {`file ${i + 1}`}
            </Label>
            <Label key={`r${s >= 2}`} x={150} y={y + 16} size="xs" mono tone={tone} show={line} delay={s === 2 ? 0.6 + i * 0.2 : 0}>
              {`${r[0]}–${r[1]}`}
            </Label>
            <Box x={(fx(r[0]) + fx(r[1])) / 2} y={y} w={fx(r[1]) - fx(r[0])} h={44} tone={tone} fill="soft" show={line} delay={s === 2 ? 0.4 + i * 0.2 : 0} />
          </g>
        );
      })}
      <Box x={(fx(Q[0]) + fx(Q[1])) / 2} y={395} w={fx(Q[1]) - fx(Q[0])} h={330} tone="accent" fill="none" dashed show={query} />
      <Label x={565} y={600} size="sm" mono tone="accent" show={query}>
        WHERE customer_id BETWEEN 400 AND 450
      </Label>
      <Label x={565} y={650} size="sm" tone={s === 2 ? 'success' : 'danger'} show={query} delay={s === 2 ? 1.6 : 0.6}>
        {s === 2 ? 'sorted: reads 1 of 4 files, skips 3' : 'every range overlaps: reads 4 of 4 files'}
      </Label>

      {/* 2-D view: two columns */}
      <Label x={120} y={180} size="sm" mono tone="faint" anchor="start" show={grid}>
        product_id ↑
      </Label>
      <Label x={320} y={635} size="sm" mono tone="faint" show={grid}>
        customer_id →
      </Label>
      {[0, 1, 2, 3].map((i) => {
        const r = zorder ? QUADS[i]! : STRIPS[i]!;
        const read = read2d.includes(i);
        return (
          <g key={`g${i}`} opacity={read ? 1 : 0.35}>
            <Box x={r.x} y={r.y} w={r.w} h={r.h} radius={4} label={`f${i + 1}`} labelSize="sm" mono tone={read ? 'accent' : 'info'} fill="soft" show={grid} delay={s === 4 ? 0.3 : 0} />
          </g>
        );
      })}
      <Box x={320} y={340} w={400} h={40} tone="warning" fill="none" dashed show={s === 3 || s === 5} delay={0.4} />
      <Box x={270} y={400} w={60} h={400} tone="accent" fill="none" dashed show={s === 4} delay={0.8} />
      <Label x={760} y={190} size="sm" weight={650} show={grid}>
        {zorder ? 'Z-order (customer, product)' : 'sorted by customer_id'}
      </Label>
      <Table
        x={570}
        y={240}
        columns={['filter on', 'files read']}
        colW={[230, 160]}
        rowH={60}
        rows={zorder ? [['customer_id', '2 of 4'], ['product_id', '2 of 4']] : [['customer_id', '1 of 4'], ['product_id', '4 of 4']]}
        highlightRows={s === 3 ? { 1: 'danger' } : s === 4 ? { 0: 'accent' } : s === 5 ? { 1: 'warning' } : {}}
        show={grid}
      />
      <Label x={760} y={480} size="sm" tone="muted" wrap={380} show={grid} delay={0.8}>
        {zorder ? 'each file covers a square of both ranges' : 'each file still spans every product_id'}
      </Label>

      {/* partitioning vs clustering */}
      <Table
        x={60}
        y={170}
        columns={['', 'partitioning', 'clustering']}
        colW={[180, 350, 350]}
        rowH={62}
        rows={[
          ['splits by', 'folders', 'row order in files'],
          ['column', 'few values (date)', 'many values (id)'],
          ['skips via', 'folder names', 'min/max stats'],
          ['cost', 'more folders', 'rewrite, re-cluster'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s >= 6}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s >= 7} delay={0.2}>
        Partition by date, then cluster by customer inside each day.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Narrow ranges skip files',
  steps: [
    { caption: 'One day of orders is stored in 4 files, written in arrival order. Each file\'s footer records the **minimum and maximum** `customer_id` it holds. In random order, every file covers almost 1 to 1,000.', duration: 10000 },
    { caption: 'A query asks for customers 400 to 450. A file can be skipped only if its range cannot contain them. Every range overlaps the filter, so **all 4 files** are read.', duration: 9500 },
    {
      caption: 'Now sort the rows by `customer_id` before writing. File 1 holds 1 to 250, file 2 holds 251 to 500, and so on. The same filter overlaps only file 2: **three files are skipped**.',
      duration: 11000,
      checkpoint: {
        prompt: 'The same rows are rewritten sorted by `customer_id`. How many of the 4 files must the filter read now?',
        options: ['Still all 4', 'Only 1', 'None: sorting removes the need to read'],
        answer: 1,
        explanation: 'Sorting gives each file a narrow, non-overlapping range, so only the file whose range covers 400 to 450 can contain matches.',
      },
    },
    { caption: 'But one sort order helps one column. Draw the files over two columns: sorted by customer, each file is a thin strip that still spans **every** `product_id`. A filter on product reads all 4 files.', duration: 11000 },
    { caption: '**Z-order** mixes both columns into one sort order, so rows close in both land in the same file. Each file now covers a square. A customer filter reads 2 files instead of 1, a fair trade.', duration: 11000 },
    { caption: 'And a product filter also reads just 2 of 4. Z-order gives up some skipping on the first column to gain a lot on the second.', duration: 8500 },
    { caption: '**Partitioning** splits data into folders by a column with few values, like a date. **Clustering** orders rows inside the files, for columns with many values, and skips using min/max. Sorting means rewriting, so it is done during compaction and repeated as new rows arrive.', duration: 13000 },
    { caption: 'The interview answer: files store min/max per column. Sorting by a filtered column gives each file a narrow range, so most files are skipped. Z-order clusters on several columns at once. Partition on few-valued columns, cluster on many-valued ones.', duration: 11000 },
  ],
  Scene,
});
