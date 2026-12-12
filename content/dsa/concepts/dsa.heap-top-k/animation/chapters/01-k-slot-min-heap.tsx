'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stream values ink · the value arriving now accent · the heap (current top K) info
 *   the root, the "doorkeeper" to beat warning · evicted or ignored values danger · the answer success
 */

const STREAM = [5, 1, 9, 3, 7, 8, 2];
const SX = 230;
const SY = 215;
const HP: Point[] = [
  [330, 380],
  [240, 490],
  [420, 490],
];
const R = 32;
const HAX = 330 - (3 * 78 - 6) / 2;
const HAY = 625;

interface State {
  heap: number[]; // array order, heap[0] = root
  at: number; // index of the stream value being handled, -1 none
  from?: number[]; // stream indices travelling into the heap this step
  out?: number; // value evicted this step
  gone: number[]; // all values dropped so far
  note: string;
  noteTone: Tone;
}
const S: Record<number, State> = {
  0: { heap: [], at: -1, gone: [], note: 'keep only the K = 3 largest seen so far', noteTone: 'muted' },
  1: { heap: [1, 5, 9], at: 2, from: [0, 1, 2], gone: [], note: 'fewer than K items: just push', noteTone: 'info' },
  2: { heap: [1, 5, 9], at: -1, gone: [], note: 'root = smallest of the top 3: the one to beat', noteTone: 'warning' },
  3: { heap: [3, 5, 9], at: 3, from: [3], out: 1, gone: [1], note: '3 > 1: replace the root, sift down', noteTone: 'accent' },
  4: { heap: [5, 7, 9], at: 4, from: [4], out: 3, gone: [1, 3], note: '7 > 3: replace, then 7 sifts below 5', noteTone: 'accent' },
  5: { heap: [7, 8, 9], at: 5, from: [5], out: 5, gone: [1, 3, 5], note: '8 > 5: replace, then 8 sifts below 7', noteTone: 'accent' },
  6: { heap: [7, 8, 9], at: 6, gone: [1, 3, 5, 2], note: '2 < 7: ignored, the heap is untouched', noteTone: 'danger' },
  7: { heap: [7, 8, 9], at: -1, gone: [1, 3, 5, 2], note: 'top 3 = {7, 8, 9}; 3rd largest = root = 7', noteTone: 'success' },
  8: { heap: [7, 8, 9], at: -1, gone: [1, 3, 5, 2], note: 'the weakest of the top K sits on top, ready to evict. O(n log k) time, O(k) space', noteTone: 'ink' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 9;
  const st = c.pick(S);
  const streamHl: Record<number, Tone> = {};
  if (st.at >= 0) streamHl[st.at] = 'accent';
  if (st.from && st.from.length > 1) st.from.forEach((i) => (streamHl[i] = 'accent'));
  const done = st.at >= 0 ? STREAM.map((_, i) => i).filter((i) => i < st.at && !(st.from ?? []).includes(i)) : s >= 7 ? STREAM.map((_, i) => i) : [];
  const final = s >= 7;
  const heapTone = (i: number): Tone => (final ? 'success' : i === 0 && s >= 2 ? 'warning' : 'info');
  const hHl: Record<number, Tone> = {};
  st.heap.forEach((_, i) => (hHl[i] = heapTone(i)));

  return (
    <>
      <SceneTitle sub="a min-heap of size K keeps the K largest; its root is the bar to beat">Top K with a heap of size K</SceneTitle>

      {!card && (
        <>
          <Cells values={STREAM} x={SX} y={SY} label="stream" highlight={streamHl} dim={done} />

          {st.heap.length > 0 && (
            <>
              <Arrow from={HP[0]!} to={HP[1]!} head="none" trim={R} draw={false} tone="faint" />
              <Arrow from={HP[0]!} to={HP[2]!} head="none" trim={R} draw={false} tone="faint" />
            </>
          )}
          {st.heap.map((v, i) => (
            <Box key={`h${v}`} x={HP[i]![0]} y={HP[i]![1]} w={2 * R} h={2 * R} radius={R} label={String(v)} mono labelSize="sm" tone={heapTone(i)} fill="soft" glow={i === 0 && (s === 2 || s === 7)} glowTone={heapTone(0)} delay={st.from ? 1 : 0} />
          ))}
          <Label x={330} y={310} size="sm" tone="warning" show={s >= 2 && s <= 6}>
            root
          </Label>
          <Label x={130} y={380} size="sm" tone="muted" anchor="start" show={st.heap.length > 0}>
            min-heap
          </Label>
          <Cells values={st.heap} keys={st.heap.map((v) => `a${v}`)} x={HAX} y={HAY} highlight={hHl} label="heap list" show={st.heap.length > 0} delay={st.from ? 1 : 0} />

          {(st.from ?? []).map((i, k) => (
            <Travel key={`in${s}-${i}`} path={[[cellX(SX, i), SY + 40], HP[0]!]} label={String(STREAM[i])} tone="accent" duration={0.9} delay={0.2 + k * 0.3} absorb />
          ))}
          {st.out !== undefined && <Travel key={`out${s}`} path={[HP[0]!, [800, 600]]} label={String(st.out)} tone="danger" duration={0.9} delay={0.9} absorb />}
          {s === 6 && <Travel key="skip" path={[[cellX(SX, 6), SY + 40], [cellX(SX, 6), 330], [800, 600]]} label="2" tone="danger" duration={1.2} delay={0.4} absorb />}

          <Label x={760} y={400} size="sm" tone={st.noteTone} wrap={400} delay={st.from ? 1.2 : 0.3}>
            {st.note}
          </Label>
          <Label x={800} y={560} size="sm" tone="danger" show={st.gone.length > 0}>
            dropped
          </Label>
          <Label x={800} y={605} size="sm" mono tone="danger" show={st.gone.length > 0} delay={0.6}>
            {st.gone.join(' ')}
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>K largest = min-heap of size K</Label>
          <Label x={500} y={320} size="sm" tone="warning" wrap={860}>root = weakest of the top K: the value to beat</Label>
          <Label x={500} y={380} size="sm" tone="accent" wrap={860}>bigger than the root: replace it and sift down; else skip</Label>
          <Label x={500} y={440} size="sm" tone="success" wrap={860}>at the end the root is the Kth largest</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={860}>O(n log k) time · O(k) space · works on a stream</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'A K-slot min-heap',
  steps: [
    { caption: 'Find the **3 largest** values in a stream: 5, 1, 9, 3, 7, 8, 2. Sorting everything costs O(n log n) and needs all the data first. Instead, keep only the best K = 3 seen so far.', duration: 10500 },
    { caption: 'The keeper is a **min-heap** of size K. While it holds fewer than K values, just push: 5, 1 and 9 go in.', duration: 8000 },
    { caption: 'The heap\'s root is the **smallest of the current top 3**: here 1. It is the weakest member, the value any newcomer must beat to get in.', duration: 9000 },
    { caption: '3 arrives. 3 > 1, so 1 cannot be in the top 3 any more. Replace the root with 3 (`heapq.heapreplace`) and sift down.', duration: 9000 },
    { caption: '7 > 3: evict 3, put 7 at the root, and 7 sifts down below 5. The root is now 5.', duration: 8000 },
    { caption: '8 > 5: evict 5; 8 sifts below 7. The heap holds 7, 8, 9 and the root is 7.', duration: 7500 },
    {
      caption: '2 arrives, and 2 < 7: it cannot be among the 3 largest, so it is skipped without touching the heap.',
      checkpoint: {
        prompt: 'The heap holds 7, 8, 9 with root 7. Value 2 arrives. What happens?',
        options: ['2 is skipped', '2 replaces the root', '2 replaces 9'],
        answer: 0,
        explanation: 'A newcomer only gets in if it beats the root, the weakest of the current top 3. 2 < 7, so it is ignored.',
      },
      duration: 8000,
    },
    { caption: 'The stream is done. The heap holds the top 3: **7, 8, 9**, and the root, 7, is the **3rd largest**. That is the classic "Kth largest element" answer.', duration: 9000 },
    { caption: 'Why a min-heap for the largest? You must evict the **weakest** of the top K fast, and a min-heap keeps it on top. Each step is O(log k), so **O(n log k)** time and **O(k)** space. For "top K frequent", count with a dict first, then run the same heap on the counts.', duration: 14000 },
    { caption: 'Interview answer: keep a min-heap of size K. Push until it has K items; after that, a value bigger than the root replaces it and sifts down, a smaller one is skipped. The heap ends with the K largest and its root is the Kth largest. O(n log k) time, O(k) space.', duration: 12500 },
  ],
  Scene,
});
