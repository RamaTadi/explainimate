'use client';
import { Arrow, Box, Brace, Cells, CodeBlock, Label, Pointer, SceneTitle, Table, cellX, defineChapter, useLessonClock } from '@/lesson';

const CODE = `xs.append('i')      # O(1)
xs.insert(0, 'z')   # O(n): shift n pointers right
xs.pop(0)           # O(n): shift n pointers left
xs.pop()            # O(1)`;

const AX = 110;
const AY = 300;
const BASE = 'abcdefghi'.split('');

const BLOCKS = [230, 500, 770] as const;
const LINKS = [
  [230, 500],
  [500, 770],
] as const;

function Scene() {
  const c = useLessonClock();
  const values = c.pick<string[]>({ 0: BASE, 2: ['z', ...BASE], 3: BASE });
  const hl: Record<number, 'accent' | 'info'> = {};
  if (c.during(0, 0)) hl[8] = 'accent';
  if (c.during(1, 1)) hl[0] = 'accent';
  if (c.during(2, 2)) {
    hl[0] = 'accent';
    for (let i = 1; i < values.length; i++) hl[i] = 'info';
  }
  if (c.during(3, 3)) for (let i = 0; i < values.length; i++) hl[i] = 'info';
  const arrayPhase = c.during(0, 3);
  const dequePhase = c.at(5);
  return (
    <>
      <SceneTitle sub="Objects/listobject.c · ins1, list_pop_impl · Modules/_collectionsmodule.c">The front is expensive</SceneTitle>

      {/* The pointer array */}
      <Cells x={AX} y={AY} values={values} keys={values} highlight={hl} show={arrayPhase} label="ob_item (one pointer per letter)" />
      <Pointer x={cellX(AX, 0)} y={AY + 70} label="insert here — no free slot" show={c.during(1, 1)} />
      <Brace x1={cellX(AX, 1) - 36} x2={cellX(AX, values.length - 1) + 36} y={AY + 70} label="every existing pointer moves one slot right" tone="info" show={c.during(2, 2)} />
      <Brace x1={cellX(AX, 0) - 36} x2={cellX(AX, values.length - 1) + 36} y={AY + 70} label="pop(0): the rest slide left (memmove)" tone="info" show={c.during(3, 3)} />
      <CodeBlock x={60} y={480} w={820} code={CODE} highlight={c.pick({ 0: [1], 1: [2], 3: [3] })} focus show={arrayPhase} />

      {/* Measured cost */}
      <Table
        x={90}
        y={170}
        columns={['n', 'list: insert(0) + pop(0)', 'deque: appendleft + popleft']}
        colW={[140, 340, 340]}
        rows={[
          ['10,000', '≈ 2.5 µs', '≈ 0.04 µs'],
          ['100,000', '≈ 34 µs', '≈ 0.07 µs'],
        ]}
        highlightCols={{ 1: 'danger', 2: 'success' }}
        label="per operation pair · CPython 3.12.3, one machine — illustrative"
        show={c.during(4, 4)}
      />
      <Label x={500} y={380} size="sm" tone="danger" show={c.during(4, 4)}>
        10× more elements → ~10× slower per pop(0): linear
      </Label>
      <Label x={500} y={430} size="sm" tone="muted" show={c.during(4, 4)}>
        a queue of n items drained with pop(0) costs O(n²) in total
      </Label>

      {/* deque: doubly-linked list of blocks */}
      {BLOCKS.map((x, i) => (
        <Box key={x} x={x} y={300} w={210} h={96} label="block" sub="64 slots" tone={c.during(6, 6) && (i === 0 || i === 2) ? 'accent' : 'ink'} fill={c.during(6, 6) && (i === 0 || i === 2) ? 'soft' : 'surface'} show={dequePhase} delay={i * 0.1} />
      ))}
      {LINKS.map(([a, b]) => (
        <g key={`l${a}`}>
          <Arrow from={[a + 105, 285]} to={[b - 105, 285]} trim={[4, 4]} tone="muted" show={dequePhase} />
          <Arrow from={[b - 105, 318]} to={[a + 105, 318]} trim={[4, 4]} tone="muted" show={dequePhase} />
        </g>
      ))}
      <Label x={500} y={210} size="sm" tone="muted" show={dequePhase}>
        collections.deque: a doubly-linked list of fixed-size blocks
      </Label>
      <Pointer x={BLOCKS[0] - 60} y={360} label="appendleft / popleft" show={c.at(6)} tone="accent" />
      <Pointer x={BLOCKS[2] + 60} y={360} label="append / pop" show={c.at(6)} tone="accent" />

      <Table
        x={90}
        y={500}
        columns={['operation', 'list', 'deque']}
        colW={[340, 240, 240]}
        rows={[
          ['push / pop at the right end', 'O(1)*', 'O(1)'],
          ['push / pop at the left end', 'O(n)', 'O(1)'],
          ['index x[i] in the middle', 'O(1)', 'O(n)'],
        ]}
        highlightRows={c.during(7, 7) ? { 2: 'warning' } : c.at(8) ? { 1: 'success' } : {}}
        show={c.at(7)}
      />
      <Label x={90} y={720} anchor="start" size="xs" tone="faint" show={c.at(7)}>
        * amortized
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The front is expensive: insert(0), pop(0) and deque',
  steps: [
    { caption: 'Appending writes into the next free slot at the end. Nothing else in the array is touched: **O(1)** (amortized).' },
    {
      caption: 'Now `insert(0, \'z\')`. The pointer block starts exactly at `ob_item[0]` — there is **no spare room at the front**, only at the end.',
    },
    {
      caption: 'So CPython makes room by moving **every existing pointer one slot to the right**, then writes `z` into slot 0. With n elements that is n moves: **O(n)**.',
      duration: 8000,
      notes: 'ins1 (Objects/listobject.c, 3.12): list_resize(self, n+1), then `for (i = n; --i >= where; ) items[i+1] = items[i];`. Only pointers move — the objects stay where they are — but it is still n writes.',
    },
    {
      caption: '`pop(0)` is the mirror image: take slot 0, then `memmove` the remaining n − 1 pointers one slot left. Also **O(n)**. Only `pop()` from the end is O(1).',
      notes: 'list_pop_impl: memmove(&items[index], &items[index+1], (size_after_pop - index) * sizeof(PyObject *)), then list_resize. del xs[0] and xs[0:1] = [] go through list_ass_slice with the same memmove cost.',
    },
    {
      caption: 'Measure it. One insert-at-front plus pop-from-front costs microseconds on a 10,000-element list and about **10× more** at 100,000. A `deque` stays flat at tens of nanoseconds.',
      duration: 9000,
      checkpoint: {
        prompt: 'A BFS keeps its frontier in a list and calls queue.pop(0) for each of n nodes. What is the total cost of the pops?',
        options: ['O(n) — each pop is O(1)', 'O(n log n)', 'O(n²) — each pop shifts the remaining queue'],
        answer: 2,
        explanation: 'Every pop(0) memmoves the rest of the list, so draining n items is about n²/2 pointer moves.',
      },
      notes: 'Timings measured with timeit on CPython 3.12.3 (1000 iterations of insert(0, 1) + pop(0)); absolute numbers vary by machine. memmove is fast C code, so for small lists (tens of elements) pop(0) is perfectly fine.',
    },
    {
      caption: 'The fix is **`collections.deque`**. Internally it is a doubly-linked list of fixed-size **blocks**, each holding 64 pointers, plus indexes marking where the used part of the first and last block begins and ends.',
      duration: 9000,
      notes: 'Modules/_collectionsmodule.c (3.12): #define BLOCKLEN 64; each block has leftlink/rightlink pointers; the deque tracks leftblock/rightblock and leftindex/rightindex.',
    },
    {
      caption: 'Both ends have free slots. `appendleft` and `popleft` just write or clear one slot in the leftmost block (allocating or freeing a block every 64 items) — **O(1) at both ends**, nothing shifts.',
      duration: 8500,
    },
    {
      caption: 'The trade-off: a deque has no single contiguous array, so `d[i]` near the middle must walk blocks — **O(n)**. Deques also do not support slicing. Fast ends, slow middle.',
      notes: 'deque_item walks from whichever end is closer, so d[0] and d[-1] are O(1); the worst case is the middle, O(n/64) block hops — still linear in n.',
    },
    {
      caption: 'Rule of thumb: a list is a great **stack** (`append` / `pop()`); for a **queue** or anything that pushes and pops at the front, use `deque`. For a priority queue, `heapq` on a list.',
    },
  ],
  Scene,
});
