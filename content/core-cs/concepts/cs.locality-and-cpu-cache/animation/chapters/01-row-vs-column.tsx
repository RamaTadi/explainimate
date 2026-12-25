'use client';
import { Arrow, Box, Cells, CodeBlock, Counter, Label, SceneTitle, Swimlane, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   array elements and memory ink · the cache info · a cache line in flight warning
 *   a hit success · a miss danger
 * Toy model: a 4×4 array, a cache line holds one row (4 values), the cache holds 2 lines
 * (least recently used line is thrown out). Counts computed by simulation:
 * row by row = 4 misses, 12 hits; column by column = 16 misses, 0 hits.
 */

const ROW_CODE = `# row by row
for r in range(N):
    for c in range(N):
        total += a[r][c]`;
const COL_CODE = `# column by column
for c in range(N):
    for r in range(N):
        total += a[r][c]`;

const N = 4;
const VALS = Array.from({ length: N * N }, (_, i) => `${Math.floor(i / N)}${i % N}`);
const SX = 60;
const SCELL = 48;
const SGAP = 8;
const SY = 215;
const GX = 80;
const GCELL = 70;
const GGAP = 10;
const GY = 370;
const sx = (i: number) => cellX(SX, i, SCELL, SGAP);
const groupX = (r: number) => (sx(r * N) + sx(r * N + N - 1)) / 2;

// simulated results: H = hit, M = miss, indexed [row][col]
const ROW_RES = ['MHHH', 'MHHH', 'MHHH', 'MHHH'];
const COL_RES = ['MMMM', 'MMMM', 'MMMM', 'MMMM'];

function Grid({ res, colFirst, show }: { res: string[]; colFirst: boolean; show: boolean }) {
  return (
    <>
      {res.map((row, r) => {
        const hl: Record<number, Tone> = {};
        row.split('').forEach((ch, cIdx) => (hl[cIdx] = ch === 'H' ? 'success' : 'danger'));
        return (
          <Cells
            key={`${colFirst ? 'c' : 'r'}${r}`}
            x={GX}
            y={GY + r * (GCELL + GGAP)}
            cell={GCELL}
            gap={GGAP}
            indices={false}
            values={row.split('').map((ch) => (ch === 'H' ? '✓' : '✗'))}
            highlight={hl}
            show={show}
            delay={colFirst ? 0.3 + r * 0.3 : 0.3 + r * 1.2}
            stagger={colFirst ? 1.2 : 0.3}
          />
        );
      })}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const model = s >= 1 && s <= 5;
  const cache = c.pick<string[]>({ 0: ['empty', 'empty'], 2: ['row 0', 'empty'], 3: ['row 2', 'row 3'] });
  const counts = c.pick<[number, number]>({ 0: [0, 0], 3: [4, 12], 4: [16, 0] });

  return (
    <>
      <SceneTitle sub="caches reward walking memory in order">Locality and CPU caches</SceneTitle>

      {/* step 0: the two loops */}
      <CodeBlock x={30} y={170} w={460} lineH={44} code={ROW_CODE} highlight={[2, 3]} highlightTone="success" show={s === 0} />
      <CodeBlock x={510} y={170} w={460} lineH={44} code={COL_CODE} highlight={[2, 3]} highlightTone="danger" show={s === 0} delay={0.4} />
      <Label x={500} y={430} size="sm" tone="muted" wrap={820} show={s === 0} delay={1}>
        Same array, same sum, same number of additions. On a large array the right-hand loop can be several times slower.
      </Label>

      {/* memory: the array stored row after row */}
      <Cells x={SX} y={SY} cell={SCELL} gap={SGAP} indices={false} values={VALS} keys={VALS} show={model} stagger={s === 1 ? 0.06 : 0} />
      {Array.from({ length: N }, (_, r) => (
        <Label key={`rl${r}`} x={groupX(r)} y={SY - 50} size="xs" tone="faint" show={model && s !== 5} delay={s === 1 ? 1.2 + r * 0.2 : 0}>
          {`row ${r}`}
        </Label>
      ))}
      <Label x={SX} y={SY + 48} size="xs" anchor="start" tone="faint" show={s === 1} delay={2}>
        memory is one long line of addresses: rows stored one after another (row-major)
      </Label>
      {Array.from({ length: N }, (_, r) => (
        <Box key={`line${r}`} x={groupX(r)} y={SY} w={4 * (SCELL + SGAP) + 4} h={SCELL + 16} tone="info" fill="none" dashed show={s >= 2 && s <= 4} />
      ))}
      <Label x={SX} y={SY + 48} size="xs" anchor="start" tone="info" show={s === 2} delay={0.4}>
        cache line: the block that moves together (toy: one row)
      </Label>

      {/* step 5: the jumps */}
      {s === 5 && [0, 1, 2].map((k) => <Arrow key={`j${k}`} from={[sx(k * N), SY - 28]} to={[sx((k + 1) * N), SY - 28]} bend={-0.18} tone="danger" delay={0.3 + k * 0.4} draw />)}
      {s === 5 && [0, 1, 2].map((k) => <Arrow key={`n${k}`} from={[sx(k), SY + 28]} to={[sx(k + 1), SY + 28]} bend={0.4} tone="success" delay={1.6 + k * 0.2} draw />)}
      <Label x={SX + 10} y={SY + 70} size="xs" anchor="start" tone="success" show={s === 5} delay={2}>
        row by row: next door, same line
      </Label>
      <Label x={940} y={SY + 70} size="xs" anchor="end" tone="danger" show={s === 5} delay={1.2}>
        column by column: a whole row ahead, a new line
      </Label>

      {/* the 2D view */}
      <Grid res={ROW_RES} colFirst={false} show={s === 3} />
      <Grid res={COL_RES} colFirst show={s === 4} />
      <Label x={GX + 150} y={GY - 55} size="sm" tone={s === 3 ? 'success' : 'danger'} show={s >= 3 && s <= 4}>
        {s === 3 ? 'row by row' : 'column by column'}
      </Label>

      <Label x={GX + 150} y={GY + 4 * (GCELL + GGAP) + 10} size="sm" tone="muted" show={s >= 3 && s <= 4} delay={0.3}>
        ✓ hit · ✗ miss
      </Label>

      {/* step 5: what it costs */}
      <Box x={270} y={480} w={400} h={150} label="row by row" sub="1 miss per line, then hits" tone="success" fill="soft" show={s === 5} delay={2.4} />
      <Box x={730} y={480} w={400} h={150} label="column by column" sub="a miss on almost every read" tone="danger" fill="soft" show={s === 5} delay={1.4} />

      {/* the cache and counters */}
      <Swimlane x={470} y={330} w={490} h={170} title="cache (toy: holds 2 lines)" tone="info" show={s >= 2 && s <= 4} />
      {cache.map((v, i) => (
        <Box key={`slot${i}`} x={600 + i * 230} y={430} w={210} h={60} label={v} labelSize="sm" mono tone={v === 'empty' ? 'faint' : 'info'} fill="soft" show={s >= 2 && s <= 4} delay={s === 2 && i === 0 ? 1.4 : 0} />
      ))}
      {s === 2 && <Travel key="load" path={[[groupX(0), SY + 34], [groupX(0), 300], [600, 300], [600, 398]]} label="miss: load row 0" size="xs" tone="warning" absorb duration={1.3} delay={0.3} />}
      <Counter x={600} y={590} value={counts[0]} size="xl" tone="danger" label="MISSES" show={s >= 3 && s <= 4} delay={s >= 3 ? 1.5 : 0} />
      <Counter x={830} y={590} value={counts[1]} size="xl" tone="success" label="HITS" show={s >= 3 && s <= 4} delay={s >= 3 ? 1.5 : 0} />

      {/* step 6: locality, the general rule */}
      <Table
        x={60}
        y={180}
        columns={['locality', 'meaning', 'example']}
        colW={[180, 380, 320]}
        rowH={72}
        rows={[
          ['temporal', 'used again soon', 'loop counter, total'],
          ['spatial', 'neighbours used soon', 'next array element'],
        ]}
        show={s === 6}
      />
      <Label x={500} y={470} size="sm" tone="muted" wrap={840} show={s === 6} delay={0.8}>
        Rule: walk data in the order it is stored, and keep your working data small enough to stay in the cache.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Programs reuse recent data and nearby data. Caches load whole lines, so row-by-row traversal of a row-major array uses each line fully; column-by-column misses almost every time.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Row by row vs column by column',
  steps: [
    { caption: 'Two loops add up the same 2D array. The only difference is the order: row by row, or column by column. On a big array in C, Java or NumPy, the second can be several times slower. Why?', duration: 11500 },
    { caption: 'Memory is one long line of addresses. So a 2D array is stored **row after row**: row 0, then row 1, and so on. This is called row-major order. Here, "12" means row 1, column 2.', duration: 11500 },
    { caption: 'The cache, the small fast memory on the CPU chip, never fetches one value. On a **miss** it loads a whole **cache line**: a block of neighbours. In this toy model a line is one row, and the cache holds just 2 lines.', duration: 12500 },
    { caption: 'Walk **row by row**. The first value of each row misses and loads the line; the next three are already there: **hits**. Total: 4 misses, 12 hits.', duration: 11000 },
    {
      caption: 'Now walk **column by column**: 00, 10, 20, 30, then 01… Every access lands on a different line, and with only 2 lines the one you need was already thrown out. **16 misses, 0 hits.**',
      duration: 12500,
      checkpoint: {
        prompt: 'Same toy cache (2 lines of one row each). Walking column by column, how many of the 16 reads miss?',
        options: ['4, like row by row', '8', 'All 16'],
        answer: 2,
        explanation: 'Each step jumps to the next row, which is a different line. By the time the loop returns to row 0 for column 1, row 0 has been evicted to make room for rows 2 and 3.',
      },
    },
    { caption: 'In memory terms: row by row steps **next door**, staying inside a line. Column by column leaps **a whole row ahead** each time, always onto a new line. Real caches are bigger, but real arrays are too.', duration: 12000 },
    { caption: 'This is **locality of reference**. **Temporal**: data used now is used again soon. **Spatial**: its neighbours are used soon. Caches bet on both, so code that follows memory order wins.', duration: 11500 },
    { caption: 'The interview answer: programs reuse recent and nearby data. Caches load whole lines of neighbours, so a row-major array walked row by row uses each line fully, while column by column misses almost every time.', duration: 11000 },
  ],
  Scene,
});
