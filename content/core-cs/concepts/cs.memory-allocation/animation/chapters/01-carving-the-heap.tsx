'use client';
import { Box, CodeBlock, Label, LinkedList, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   blocks in use: a info · b accent · c success · d warning · e accent (b's tone reused once b is gone)
 *   free blocks muted (dashed) · the failed request danger · the free-list search probe warning
 * The 20-unit heap and every size are ILLUSTRATIVE units, not bytes.
 */

const CODE = `a = malloc(4)
b = malloc(6)
c = malloc(4)
free(b)
d = malloc(3)
e = malloc(8)
free(c)`;

type Block = { id: string; start: number; end: number };
// heap layout per step; ids that start with "f" are free
const LAYOUT: Record<number, Block[]> = {
  0: [{ id: 'f0', start: 0, end: 20 }],
  1: [{ id: 'a', start: 0, end: 4 }, { id: 'b', start: 4, end: 10 }, { id: 'c', start: 10, end: 14 }, { id: 'f14', start: 14, end: 20 }],
  2: [{ id: 'a', start: 0, end: 4 }, { id: 'f4', start: 4, end: 10 }, { id: 'c', start: 10, end: 14 }, { id: 'f14', start: 14, end: 20 }],
  3: [{ id: 'a', start: 0, end: 4 }, { id: 'd', start: 4, end: 7 }, { id: 'f7', start: 7, end: 10 }, { id: 'c', start: 10, end: 14 }, { id: 'f14', start: 14, end: 20 }],
  5: [{ id: 'a', start: 0, end: 4 }, { id: 'd', start: 4, end: 7 }, { id: 'f7', start: 7, end: 20 }],
  6: [{ id: 'a', start: 0, end: 4 }, { id: 'd', start: 4, end: 7 }, { id: 'e', start: 7, end: 15 }, { id: 'f15', start: 15, end: 20 }],
};
const TONE: Record<string, Tone> = { a: 'info', b: 'accent', c: 'success', d: 'warning', e: 'accent' };
const LINES: Record<number, number[]> = { 0: [], 1: [1, 2, 3], 2: [4], 3: [5], 4: [6], 5: [7], 6: [6], 7: [] };

const HX = 80;
const U = 42;
const HY = 520;
const ux = (u: number) => HX + u * U;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const blocks = c.pick(LAYOUT);
  const free = blocks.filter((b) => b.id.startsWith('f'));
  const fail = s === 4;

  return (
    <>
      <SceneTitle sub="how malloc finds room, and how it runs out">Heap allocation</SceneTitle>
      <CodeBlock x={60} y={140} w={420} lineH={38} code={CODE} highlight={c.pick(LINES)} highlightTone={fail ? 'danger' : 'accent'} />

      {/* the heap strip */}
      <Label x={HX} y={HY - 70} size="xs" tone="faint" anchor="start">
        heap: 20 units (illustrative)
      </Label>
      {blocks.map((b) => {
        const isFree = b.id.startsWith('f');
        const w = (b.end - b.start) * U - 4;
        return <Box key={b.id} x={ux(b.start) + ((b.end - b.start) * U) / 2} y={HY} w={w} h={70} label={isFree ? `free ${b.end - b.start}` : `${b.id}: ${b.end - b.start}`} labelSize={w < 140 ? 'sm' : 'md'} mono tone={isFree ? (fail ? 'danger' : 'muted') : TONE[b.id]} fill={isFree ? 'none' : 'soft'} dashed={isFree} glow={(s === 5 && b.id === 'f7') || (s === 6 && b.id === 'e') || (s === 3 && b.id === 'd')} glowTone={isFree ? 'success' : TONE[b.id]} />;
      })}
      {[0, 5, 10, 15, 20].map((u) => (
        <Label key={u} x={ux(u)} y={HY + 56} size="xs" tone="faint" mono>
          {String(u)}
        </Label>
      ))}

      {/* the free list */}
      <LinkedList x={HX} y={660} w={150} gap={60} label="free list" show={s >= 1} nodes={free.map((b) => ({ id: b.id, value: `${b.start}–${b.end}`, tone: fail ? 'danger' : s === 3 && b.id === 'f7' ? 'warning' : undefined }))} />
      {s === 3 && <Travel key="probe" path={[[HX + 55, 615], [HX + 55, HY + 40]]} label="6 ≥ 3: fits" size="xs" tone="warning" absorb delay={0.4} duration={1.4} />}

      {/* side notes */}
      <Label x={720} y={200} size="sm" tone="muted" wrap={420} show={s === 1} delay={0.6}>
        Each malloc takes the front of the free space and splits off the rest.
      </Label>
      <Label x={720} y={200} size="sm" tone="muted" wrap={420} show={s === 2} delay={0.6}>
        b&apos;s block goes back on the free list: now two holes.
      </Label>
      <Label x={720} y={200} size="sm" tone="warning" wrap={420} show={s === 3} delay={0.8}>
        First fit: the first hole that is big enough, split into 3 used + 3 free.
      </Label>
      <Label x={720} y={190} size="md" tone="danger" wrap={420} show={fail} delay={0.6}>
        3 + 6 = 9 units free
      </Label>
      <Label x={720} y={260} size="sm" tone="danger" wrap={420} show={fail} delay={1.4}>
        but the largest hole is 6, and 8 must be contiguous
      </Label>
      <Label x={720} y={200} size="sm" tone="success" wrap={420} show={s === 5} delay={1}>
        Coalesce: 3 + 4 + 6 free neighbours become one hole of 13.
      </Label>
      <Label x={720} y={200} size="sm" tone="success" wrap={420} show={s === 6} delay={0.8}>
        Now malloc(8) fits.
      </Label>
      <Label x={720} y={250} size="sm" wrap={420} show={s === 7} delay={0.2}>
        malloc: search, split, return. free: give back, merge.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Carving up the heap',
  steps: [
    { caption: '`malloc(n)` asks for n units of the **heap**, the memory for data created while the program runs; `free(p)` gives them back. The **allocator** decides where each block goes. At the start the heap is one big free block.', duration: 11000 },
    { caption: 'Three calls carve blocks for `a`, `b` and `c` from the front. Each time the allocator **splits** the free block: it hands out the front and keeps the rest free. A small header on each block records its size, so `free` knows how much to give back.', duration: 12500 },
    { caption: '`free(b)` marks b\'s block free and puts it on the **free list**, the allocator\'s list of free blocks. The heap now has two holes: 6 units between a and c, and 6 at the end.', duration: 10000 },
    { caption: '`malloc(3)` walks the free list. **First fit** takes the first hole big enough: 4–10, size 6. It splits it into 3 for `d` and a 3-unit hole. (**Best fit** would pick the smallest hole that fits.)', duration: 11500 },
    {
      caption: '`malloc(8)` finds **no hole of 8**. There are 9 free units in total, but split into 3 and 6, and a block must be **contiguous**, one unbroken run. This is **external fragmentation**.',
      duration: 12000,
      checkpoint: {
        prompt: 'Free holes of 3 and 6 units: 9 free in total. Does malloc(8) find a block in this heap?',
        options: ['Yes, 9 ≥ 8', 'No, no single hole is 8 long', 'Yes, after moving d out of the way'],
        answer: 1,
        explanation: 'A block must be one contiguous run. Blocks in use cannot move, because the program holds their addresses.',
      },
    },
    { caption: '`free(c)` releases the block between the two holes. Free neighbours are **coalesced**, merged into one: 3 + 4 + 6 becomes a single 13-unit hole.', duration: 10000 },
    { caption: 'Retry `malloc(8)`: the 13-unit hole fits, splits into 8 for `e` and 5 free. (When nothing fits, a real allocator first asks the operating system for more heap; if that fails, malloc returns NULL.)', duration: 11500 },
    { caption: 'The interview answer: malloc searches a free list for a block big enough, splits it and returns its address; free returns the block and merges free neighbours. Fragmentation is free memory split into holes too small for a request, even when the total is enough.', duration: 12500 },
  ],
  Scene,
});
