'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   heap values ink · the value being sifted accent · the value it is compared with info
 *   the swap path / restored rule success · the popped minimum warning
 */

const CX = 500;
const TOP = 195;
const TW = 560;
const GAP = 92;
const R = 28;
const AY = 625;
const AX = CX - (8 * 78 - 6) / 2;

function pos(i: number): Point {
  const d = Math.floor(Math.log2(i + 1));
  const k = i - (2 ** d - 1);
  const span = TW / 2 ** d;
  return [CX - TW / 2 + span * (k + 0.5), TOP + d * GAP];
}
const parent = (i: number) => Math.floor((i - 1) / 2);

interface State {
  arr: number[];
  moving?: number; // value being sifted
  vs?: number[]; // values it is compared with
  op: string;
  path?: number[]; // indices whose edge to their parent is lit
}
const S: Record<number, State> = {
  0: { arr: [2, 5, 3, 9, 6, 8, 4], op: '' },
  1: { arr: [2, 5, 3, 9, 6, 8, 4, 1], moving: 1, vs: [9], op: 'push(1)' },
  2: { arr: [2, 5, 3, 1, 6, 8, 4, 9], moving: 1, vs: [5], op: 'push(1)' },
  3: { arr: [2, 1, 3, 5, 6, 8, 4, 9], moving: 1, vs: [2], op: 'push(1)' },
  4: { arr: [1, 2, 3, 5, 6, 8, 4, 9], moving: 1, op: 'push(1)' },
  5: { arr: [1, 2, 3, 5, 6, 8, 4, 9], op: 'push(1)', path: [7, 3, 1] },
  6: { arr: [9, 2, 3, 5, 6, 8, 4], moving: 9, vs: [2, 3], op: 'pop()' },
  7: { arr: [2, 9, 3, 5, 6, 8, 4], moving: 9, vs: [5, 6], op: 'pop()' },
  8: { arr: [2, 5, 3, 9, 6, 8, 4], moving: 9, op: 'pop()' },
  9: { arr: [2, 5, 3, 9, 6, 8, 4], op: 'pop()', path: [1, 3] },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 10;
  const st = c.pick(S);
  const tone = (v: number): Tone | undefined => (v === st.moving ? 'accent' : st.vs?.includes(v) ? 'info' : undefined);
  const hl: Record<number, Tone> = {};
  st.arr.forEach((v, i) => {
    const t = tone(v);
    if (t) hl[i] = t;
  });
  const lit = new Set(st.path ?? []);

  return (
    <>
      <SceneTitle sub="push sifts up from the bottom, pop sifts down from the top">Sift up and sift down</SceneTitle>

      {!card && (
        <>
          <Label x={50} y={190} anchor="start" size="md" mono tone="accent" weight={650} show={st.op !== ''}>
            {st.op}
          </Label>
          {st.arr.map((_, i) =>
            i === 0 ? null : <Arrow key={`e${i}`} from={pos(parent(i))} to={pos(i)} head="none" trim={R} draw={false} tone={lit.has(i) ? 'success' : 'faint'} width={lit.has(i) ? 'bold' : 'base'} />,
          )}
          {st.arr.map((v, i) => {
            const t = tone(v);
            return <Box key={`n${v}`} x={pos(i)[0]} y={pos(i)[1]} w={2 * R} h={2 * R} radius={R} label={String(v)} mono labelSize="sm" tone={t ?? (s === 4 && i === 0 ? 'success' : 'ink')} fill={t ? 'soft' : 'surface'} glow={t === 'accent'} />;
          })}
          <Cells values={st.arr} keys={st.arr.map((v) => `c${v}`)} x={AX} y={AY} highlight={hl} label="array" />

          {/* the popped minimum leaves the heap */}
          {s === 6 && <Travel path={[pos(0), [880, 200]]} label="1" tone="warning" duration={1} glow />}
          <Label x={880} y={250} size="sm" tone="warning" show={s >= 6 && s <= 9} delay={s === 6 ? 1 : 0}>
            returned
          </Label>
          <Box x={880} y={200} w={56} h={56} radius={28} label="1" mono labelSize="sm" tone="warning" fill="soft" show={s >= 6 && s <= 9} delay={s === 6 ? 1 : 0} />

          <Label x={CX} y={532} size="sm" tone="info" wrap={760} show={s >= 1 && s <= 3} delay={0.4}>
            {s === 1 ? '1 < 9: swap up' : s === 2 ? '1 < 5: swap up' : 'next: compare 1 with the root, 2'}
          </Label>
          <Label x={CX} y={532} size="sm" tone="success" wrap={760} show={s === 4} delay={0.6}>
            reached the root: stop
          </Label>
          <Label x={CX} y={532} size="sm" tone="success" wrap={760} show={s === 5 || s === 9} delay={0.3}>
            one root-to-leaf path: at most log n swaps
          </Label>
          <Label x={CX} y={532} size="sm" tone="info" wrap={760} show={s === 6} delay={1.5}>
            last value 9 jumps to the root
          </Label>
          <Label x={CX} y={532} size="sm" tone="info" wrap={760} show={s === 7} delay={0.4}>
            smaller child 2: swap down
          </Label>
          <Label x={CX} y={532} size="sm" tone="success" wrap={760} show={s === 8} delay={0.6}>
            then 5 &lt; 9: swap; a leaf, so stop
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>both operations: O(log n)</Label>
          <Label x={500} y={320} size="sm" tone="accent" wrap={860}>push: add at the end, swap up while smaller than the parent</Label>
          <Label x={500} y={390} size="sm" tone="info" wrap={860}>pop: take the root, move the last item up, swap down with the smaller child</Label>
          <Label x={500} y={460} size="sm" tone="success" wrap={860}>each walks one path: at most the height, about log n</Label>
          <Label x={500} y={540} size="sm" mono tone="muted">heapq.heappush(h, x) · heapq.heappop(h)</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Sift up and sift down',
  steps: [
    { caption: 'A min-heap: every parent ≤ its children, stored as an array. Two operations change it, **push** and **pop**, and each must keep the shape complete and the heap rule true.', duration: 9500 },
    { caption: '**push(1)**: put the new value in the next free slot, the end of the array (index 7). The shape stays complete, but 1 is below 9, which breaks the rule.', duration: 10000 },
    { caption: '**Sift up**: compare the new value with its parent. 1 < 9, so swap them. Now 1 sits at index 3, under 5.', duration: 8000 },
    { caption: '1 < 5, swap again. 1 is now at index 1, and its parent is the root, 2.', duration: 7000 },
    { caption: '1 < 2, so one last swap: 1 becomes the new root. Sifting stops at the root, or as soon as the parent is ≤ the value.', duration: 9000 },
    { caption: 'Cost: each swap moves up one level along a single path. A complete tree is about **log₂ n** levels tall, so push is **O(log n)**.', duration: 8500 },
    { caption: '**pop()**: the root is the answer, so remove it and return 1. To refill the hole without a gap, move the **last** value, 9, to the root.', duration: 9500 },
    {
      caption: '**Sift down**: compare 9 with its children and swap with the **smaller** child, 2. Now 2 sits above 9 and 3, so the top is fixed. 9 now meets its new children, 5 and 6.',
      checkpoint: {
        prompt: '9 is at the root, with children 2 and 3. Which child does it swap with?',
        options: ['2, the smaller child', '3, the larger child', 'Either one works'],
        answer: 0,
        explanation: 'The child that moves up becomes the parent of the other child, so it must be the smaller one: 2 ≤ 3. Swapping with 3 would put 3 above 2 and break the rule.',
      },
      duration: 12500,
    },
    { caption: 'The smaller child is 5, and 5 < 9: swap. 9 has reached a leaf (no children), so it stops. The heap rule holds everywhere again.', duration: 9000 },
    { caption: 'Pop also walks one root-to-leaf path, so it is **O(log n)** too. Reading the minimum without removing it, `h[0]`, stays O(1).', duration: 8500 },
    { caption: 'Interview answer: push appends at the end and sifts up, swapping with the parent while smaller. Pop removes the root, moves the last item to the top and sifts down, swapping with the smaller child. Both are O(log n), the height of the tree.', duration: 12500 },
  ],
  Scene,
});
