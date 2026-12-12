'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   list values ink · values waiting in the heap (the current fronts) info
 *   the heap's top, the next to leave, accent · the merged output success
 */

const LISTS = [
  [1, 4, 7],
  [2, 3, 9],
  [5, 6],
];
const LX = 130;
const LY = [220, 310, 400];
const CELL = 64;
const HEAP: Point[] = [
  [720, 250],
  [630, 370],
  [810, 370],
];
const OX = 130;
const OY = 600;

interface State {
  used: number[]; // per list: how many values have already been popped into the output
  heap: [number, number][]; // [value, list] in heap array order
  out: number[];
  pops: number; // values popped this step (they travel to the output)
  pushes: [number, number][]; // [list, position] pushed this step
}
const ST: Record<number, State> = {
  0: { used: [0, 0, 0], heap: [], out: [], pops: 0, pushes: [] },
  1: { used: [0, 0, 0], heap: [], out: [], pops: 0, pushes: [] },
  2: { used: [0, 0, 0], heap: [[1, 0], [2, 1], [5, 2]], out: [], pops: 0, pushes: [[0, 0], [1, 0], [2, 0]] },
  3: { used: [1, 0, 0], heap: [[2, 1], [5, 2], [4, 0]], out: [1], pops: 1, pushes: [[0, 1]] },
  4: { used: [1, 1, 0], heap: [[3, 1], [5, 2], [4, 0]], out: [1, 2], pops: 1, pushes: [[1, 1]] },
  5: { used: [1, 2, 0], heap: [[4, 0], [5, 2], [9, 1]], out: [1, 2, 3], pops: 1, pushes: [[1, 2]] },
  6: { used: [2, 2, 2], heap: [[7, 0], [9, 1]], out: [1, 2, 3, 4, 5, 6], pops: 3, pushes: [[0, 2], [2, 1]] },
  7: { used: [3, 3, 2], heap: [], out: [1, 2, 3, 4, 5, 6, 7, 9], pops: 2, pushes: [] },
  8: { used: [3, 3, 2], heap: [], out: [1, 2, 3, 4, 5, 6, 7, 9], pops: 0, pushes: [] },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 9;
  const st = c.pick(ST);
  const land = 0.3 + st.pops * 0.5 + 0.9; // pushes leave after the pops have gone

  const listHl = (i: number): Record<number, Tone> => {
    const lst = LISTS[i]!;
    const u = st.used[i]!;
    if (s === 1) return { 0: 'accent' };
    if (s >= 2 && u < lst.length) return { [u]: 'info' };
    return {};
  };
  const listDim = (i: number) => Array.from({ length: st.used[i]! }, (_, k) => k);

  return (
    <>
      <SceneTitle sub="a min-heap holds one front per list; the smallest front leaves next">Merging K sorted lists</SceneTitle>

      {!card && (
        <>
          {LISTS.map((lst, i) => (
            <g key={`list${i}`}>
              <Label x={LX - 22} y={LY[i]!} anchor="end" size="sm" mono tone="muted">
                {`L${i}`}
              </Label>
              <Cells values={lst} x={LX} y={LY[i]!} cell={CELL} indices={false} highlight={listHl(i)} dim={listDim(i)} />
            </g>
          ))}
          <Label x={LX + 120} y={470} size="sm" tone="accent" show={s === 1} delay={0.4}>
            the next value is one of these fronts
          </Label>

          {/* the heap */}
          <Label x={720} y={175} size="sm" tone="muted" show={s >= 2 && s <= 8}>
            min-heap (size ≤ K)
          </Label>
          {st.heap.length > 1 && <Arrow from={HEAP[0]!} to={HEAP[1]!} head="none" trim={34} draw={false} tone="faint" />}
          {st.heap.length > 2 && <Arrow from={HEAP[0]!} to={HEAP[2]!} head="none" trim={34} draw={false} tone="faint" />}
          {st.heap.map(([v, li], k) => (
            <Box key={`h${v}`} x={HEAP[k]![0]} y={HEAP[k]![1]} w={84} h={68} radius={34} label={String(v)} sub={`L${li}`} mono labelSize="sm" tone={k === 0 ? 'accent' : 'info'} fill="soft" glow={k === 0} delay={st.pushes.length ? land : 0} />
          ))}

          {/* pops travel from the heap's top to the output; pushes travel from a list into the heap */}
          {Array.from({ length: st.pops }, (_, k) => {
            const slot = st.out.length - st.pops + k;
            return <Travel key={`p${s}${k}`} path={[HEAP[0]!, [cellX(OX, slot, CELL), OY]]} label={String(st.out[slot])} tone="success" duration={0.9} delay={0.3 + k * 0.5} absorb />;
          })}
          {st.pushes.map(([li, pos], k) => (
            <Travel key={`q${s}${k}`} path={[[cellX(LX, pos, CELL), LY[li]!], HEAP[Math.min(k + (s === 2 ? 0 : st.heap.length - st.pushes.length), 2)]!]} label={String(LISTS[li]![pos])} tone="info" duration={0.9} delay={(s === 2 ? 0.3 : land - 0.9) + k * 0.3} absorb />
          ))}

          {/* the output */}
          <Label x={OX - 22} y={OY} anchor="end" size="sm" mono tone="success" show={s >= 2}>
            out
          </Label>
          <Cells values={st.out} keys={st.out.map((v) => `o${v}`)} x={OX} y={OY} cell={CELL} indices={false} highlight={Object.fromEntries(st.out.map((_, k) => [k, 'success' as Tone]))} delay={st.pops ? 0.9 : 0} />

          <Label x={60} y={690} anchor="start" size="sm" tone="muted" wrap={880} show={s === 0} delay={0.6}>
            sorting everything again ignores that each list is already sorted
          </Label>
          <Label x={60} y={690} anchor="start" size="sm" tone="info" wrap={880} show={s === 2} delay={1.4}>
            each entry: (value, which list, position)
          </Label>
          <Label x={60} y={690} anchor="start" size="sm" tone="muted" wrap={880} show={s === 6} delay={2}>
            L2 runs out after 6: nothing to push, the heap shrinks
          </Label>
          <Label x={60} y={690} anchor="start" size="sm" tone="ink" wrap={880} show={s === 8}>
            N values, each pushed and popped once at O(log K): O(N log K)
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>K-way merge</Label>
          <Label x={500} y={320} size="sm" tone="info" wrap={820}>min-heap holds each list&apos;s current front</Label>
          <Label x={500} y={380} size="sm" tone="accent" wrap={820}>pop the smallest, push the next value from the same list</Label>
          <Label x={500} y={440} size="sm" mono tone="muted" wrap={820}>entries: (value, list index, position)</Label>
          <Label x={500} y={520} size="sm" tone="success" wrap={820}>O(N log K) time · O(K) extra space</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'The smallest front wins',
  steps: [
    { caption: 'Three sorted lists must become one sorted list. Pouring them together and sorting works, but it ignores that each list is **already sorted**.', duration: 8500 },
    { caption: 'Each list\'s **front** is the smallest value left in it. So the smallest value left anywhere must be one of the K fronts: here 1, 2 or 5.', duration: 9500 },
    { caption: 'Put the fronts in a **min-heap**: its top is always the smallest entry. Each entry remembers its value, which list it came from, and its position there.', duration: 10000 },
    { caption: 'Pop the top, 1, and append it to the output. It came from L0, so push L0\'s next value, 4. The heap again holds one front per list.', duration: 10000 },
    { caption: 'Pop 2, from L1, and push L1\'s next value, 3. The heap holds 3, 5 and 4.', duration: 8500 },
    {
      caption: 'Pop 3, the smallest front, and push L1\'s next value, 9. The heap now holds 4, 5 and 9.',
      duration: 9000,
      checkpoint: {
        prompt: 'The heap holds 3 (from L1), 5 (from L2) and 4 (from L0). Which value is popped next, and what is pushed in its place?',
        options: ['3, then L1\'s next value 9', '4, then L0\'s next value 7', '5, then L2\'s next value 6'],
        answer: 0,
        explanation: 'The heap always pops its smallest entry, 3. It came from L1, so L1\'s next value, 9, takes its place.',
      },
    },
    { caption: 'Keep going: pop 4 and push 7, pop 5 and push 6, pop 6. L2 is now empty, so nothing is pushed for it and the heap shrinks.', duration: 10000 },
    { caption: 'Pop 7, then 9. The heap is empty and the output is fully sorted: 1 2 3 4 5 6 7 9.', duration: 8000 },
    { caption: 'Cost: with N values in total, each is pushed once and popped once, and the heap never holds more than K entries, so each step is O(log K). Total **O(N log K)** time and **O(K)** extra space, versus O(N log N) for sorting everything.', duration: 12500 },
    { caption: 'Interview answer: put each list\'s front into a min-heap. Pop the smallest, append it, and push the next value from the same list. Each of N values costs O(log K): O(N log K) time, O(K) space.', duration: 10500 },
  ],
  Scene,
});
