'use client';
import { Arrow, Box, Brace, Cells, Label, SceneTitle, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   values ink · the value being sifted down accent · the children it is compared with info
 *   finished parts (leaves at the start, the sorted tail later) success · per-level work labels muted
 */

const CX = 500;
const TOP = 200;
const TW = 540;
const GAP = 100;
const R = 30;
const AY = 600;
const AX = CX - (7 * 78 - 6) / 2;

function pos(i: number): Point {
  const d = Math.floor(Math.log2(i + 1));
  const k = i - (2 ** d - 1);
  const span = TW / 2 ** d;
  return [CX - TW / 2 + span * (k + 0.5), TOP + d * GAP];
}
const parent = (i: number) => Math.floor((i - 1) / 2);

interface State {
  arr: number[];
  size: number; // heap part = indices < size; the rest is the sorted tail
  moving?: number;
  vs?: number[];
  note: string;
  noteTone?: Tone;
  phase: string;
}
const S: Record<number, State> = {
  0: { arr: [4, 10, 3, 5, 1, 8, 2], size: 7, note: 'not a heap yet', noteTone: 'muted', phase: 'build' },
  1: { arr: [4, 10, 3, 5, 1, 8, 2], size: 7, note: 'leaves are already heaps: skip them', noteTone: 'success', phase: 'build' },
  2: { arr: [4, 10, 8, 5, 1, 3, 2], size: 7, moving: 3, vs: [8, 2], note: 'index 2: 3 < 8, swap with the larger child', noteTone: 'info', phase: 'build' },
  3: { arr: [4, 10, 8, 5, 1, 3, 2], size: 7, moving: 10, vs: [5, 1], note: 'index 1: 10 ≥ 5 and 1, no swap', noteTone: 'info', phase: 'build' },
  4: { arr: [10, 4, 8, 5, 1, 3, 2], size: 7, moving: 4, vs: [10, 8], note: 'index 0: 4 < 10, swap', noteTone: 'info', phase: 'build' },
  5: { arr: [10, 5, 8, 4, 1, 3, 2], size: 7, moving: 4, vs: [5, 1], note: 'keep sifting: 4 < 5, swap. Max-heap built', noteTone: 'success', phase: 'build' },
  6: { arr: [10, 5, 8, 4, 1, 3, 2], size: 7, note: '', phase: 'build' },
  7: { arr: [8, 5, 3, 4, 1, 2, 10], size: 6, moving: 2, note: '10 swapped to the end, then 2 sifted down', noteTone: 'accent', phase: 'sort' },
  8: { arr: [5, 4, 3, 2, 1, 8, 10], size: 5, moving: 1, note: '8 to the end, sift down again', noteTone: 'accent', phase: 'sort' },
  9: { arr: [1, 2, 3, 4, 5, 8, 10], size: 0, note: 'repeat until the heap is empty: sorted', noteTone: 'success', phase: 'sort' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 10;
  const st = c.pick(S);
  const toneOf = (v: number, i: number): Tone | undefined => {
    if (i >= st.size) return 'success';
    if (v === st.moving) return 'accent';
    if (st.vs?.includes(v)) return 'info';
    if (s === 1 && i >= 3) return 'success';
    return undefined;
  };
  const hl: Record<number, Tone> = {};
  st.arr.forEach((v, i) => {
    const t = toneOf(v, i);
    if (t) hl[i] = t;
  });
  const work = s === 6;

  return (
    <>
      <SceneTitle sub="sift down from the bottom up, then pop the max into the tail">Heapify in O(n), then heap sort</SceneTitle>

      {!card && (
        <>
          <Label x={50} y={190} anchor="start" size="md" mono tone="accent" weight={650} show={!work}>
            {st.phase === 'build' ? 'build' : 'sort'}
          </Label>
          {st.arr.map((_, i) =>
            i === 0 ? null : <Arrow key={`e${i}`} from={pos(parent(i))} to={pos(i)} head="none" trim={R} draw={false} tone="faint" dashed={i >= st.size} />,
          )}
          {st.arr.map((v, i) => {
            const t = toneOf(v, i);
            return (
              <Box key={`n${v}`} x={pos(i)[0]} y={pos(i)[1]} w={2 * R} h={2 * R} radius={R} label={String(v)} mono labelSize="sm" tone={t ?? 'ink'} fill={t ? 'soft' : 'surface'} glow={t === 'accent'} opacity={i >= st.size && s < 9 ? 0.45 : 1} />
            );
          })}
          {[0, 1, 2].map((d) => (
            <Label key={`w${d}`} x={30} y={TOP + d * GAP} anchor="start" size="sm" tone="muted" show={work} delay={0.3 + (2 - d) * 0.5}>
              {['1 node: ≤ 2 swaps', '2 nodes: ≤ 1 swap', '4 leaves: 0 swaps'][d]!}
            </Label>
          ))}
          <Label x={CX} y={TOP + 3 * GAP - 30} size="sm" tone="success" wrap={820} show={work} delay={2}>
            most nodes barely move: total work O(n)
          </Label>

          <Label x={CX} y={TOP + 3 * GAP - 30} size="sm" tone={st.noteTone ?? 'muted'} wrap={820} show={!work && st.note !== ''} delay={0.5}>
            {st.note}
          </Label>
          <Cells values={st.arr} keys={st.arr.map((v) => `c${v}`)} x={AX} y={AY} highlight={hl} label={st.phase === 'build' ? 'array (heapified in place)' : 'array: heap | sorted tail'} />
          <Brace x1={AX + st.size * 78 - 2} x2={AX + 7 * 78 - 8} y={AY + 60} label="sorted" tone="success" show={st.phase === 'sort' && st.size < 7} />
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>heapify, then heap sort</Label>
          <Label x={500} y={320} size="sm" tone="accent" wrap={860}>build: sift down every parent, last parent first</Label>
          <Label x={500} y={380} size="sm" tone="success" wrap={860}>O(n): most nodes are near the bottom and move little</Label>
          <Label x={500} y={450} size="sm" tone="info" wrap={860}>sort: swap max to the end, shrink the heap, sift down</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={860}>O(n log n) time · O(1) extra space · not stable</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Build a heap, then sort with it',
  steps: [
    { caption: 'You have n numbers and want a heap. Pushing them one by one costs up to log n each: **O(n log n)**. **Heapify** does it in **O(n)**, in place. Here we build a **max-heap** (every parent ≥ its children) from `[4, 10, 3, 5, 1, 8, 2]`.', duration: 12500 },
    { caption: 'A leaf, a node with no children, is already a valid heap of one. So skip the leaves (indices 3 to 6) and start at the **last parent**, index n // 2 - 1 = 2, working backwards to the root.', duration: 11000 },
    { caption: 'Sift down 3: its children are 8 and 2. For a max-heap, swap with the **larger** child, 8. Now index 2 is the top of a small valid heap.', duration: 9500 },
    { caption: 'Index 1: 10 is already ≥ its children 5 and 1. Nothing to do.', duration: 6500 },
    { caption: 'Index 0: 4 is smaller than both children 10 and 8. Swap with the larger, 10.', duration: 7000 },
    { caption: 'Keep sifting the same value: 4 now meets 5 and 1, so swap with 5. 4 lands on a leaf. Every parent is ≥ its children: `[10, 5, 8, 4, 1, 3, 2]` is a max-heap.', duration: 10500 },
    { caption: 'Why only **O(n)**? Half the nodes are leaves and do no work. A quarter can sink at most 1 level, an eighth at most 2. Only the few nodes near the top can sink far, so the total number of swaps stays below n.', duration: 13000 },
    {
      caption: '**Heap sort**: swap the max, 10, with the last item and shrink the heap by one. 10 is now in its final place. Then sift the new root, 2, down: it ends below 3.',
      checkpoint: {
        prompt: 'The max-heap is [10, 5, 8, 4, 1, 3, 2]. To sort ascending in place, where should the max, 10, go?',
        options: ['To the last index', 'Stay at index 0', 'Into a new output list'],
        answer: 0,
        explanation: 'The largest value belongs at the end of a sorted array. Swapping it with the last item puts it there for free, and the heap shrinks to the first n - 1 slots.',
      },
      duration: 11500,
    },
    { caption: 'Repeat: swap the new max, 8, with the last heap slot and sift down. The sorted tail grows from the right while the heap shrinks from the right.', duration: 9000 },
    { caption: 'After n - 1 rounds the array is sorted: `[1, 2, 3, 4, 5, 8, 10]`. Each round is one O(log n) sift, so heap sort is **O(n log n)**, needs only **O(1)** extra space, and is **not stable** (equal values can swap order).', duration: 13000 },
    { caption: 'Interview answer: heapify sifts down every parent, last parent first; it is O(n) because most nodes sit near the bottom and move little. Heap sort then swaps the max to the end and sifts down, n times: O(n log n), in place, not stable.', duration: 12500 },
  ],
  Scene,
});
