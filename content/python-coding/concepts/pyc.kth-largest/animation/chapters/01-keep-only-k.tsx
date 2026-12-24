'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones: the number being read accent · the heap's smallest value (top) info · thrown out danger · the answer success
 */

const CODE = 'import heapq\n\ndef kth_largest(nums, k):\n    heap = []\n    for x in nums:\n        heapq.heappush(heap, x)\n        if len(heap) > k:\n            heapq.heappop(heap)\n    return heap[0]';
const NUMS = [5, 8, 2, 8, 1, 6];
const X = 60;
const NY = 535;
const SPOT: Point[] = [[770, 195], [680, 300], [860, 300], [620, 405]];
const OUT: Point[] = [[90, 685], [165, 685], [240, 685]];
/** Step → index in nums sitting in heap place 0, 1, 2, 3 (the real heapq layout). */
const HEAP: Record<number, number[]> = { 0: [], 1: [2, 1, 0], 2: [2, 1, 0, 3], 3: [0, 1, 3], 4: [4, 0, 3, 1], 5: [0, 1, 3], 6: [0, 5, 3, 1], 7: [5, 1, 3] };
/** Step → [index pushed, route through the heap]. */
const PUSH: Record<number, [number, Point[]]> = { 2: [3, [SPOT[3]!]], 4: [4, [SPOT[3]!, SPOT[1]!, SPOT[0]!]], 6: [5, [SPOT[3]!, SPOT[1]!]] };
/** Step → value popped, slot among the thrown out. */
const POP: Record<number, number> = { 3: 0, 5: 1, 7: 2 };
const THROWN = [2, 1, 5];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 8;
  const end = s >= 9;
  const heap = c.pick(HEAP);
  const push = PUSH[s];
  const pop = POP[s];
  const thrown = c.pick({ 0: 0, 3: 1, 5: 2, 7: 3 });
  const read = c.pick({ 0: -1, 1: 2, 2: 3, 4: 4, 6: 5 });
  const hl: Record<number, Tone> = push ? { [push[0]]: 'accent' } : s === 1 ? { 0: 'accent', 1: 'accent', 2: 'accent' } : trap ? { 1: 'danger', 3: 'danger' } : end || s === 7 ? { 5: 'success' } : {};
  const live = s >= 1 && !trap;

  return (
    <>
      <SceneTitle sub="k = 3: the third largest value, repeats included">Kth largest element</SceneTitle>
      <CodeBlock x={40} y={125} w={522} lineH={33} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [5, 6], 2: [5, 6], 3: [7, 8], 4: [5, 6], 5: [7, 8], 6: [5, 6], 7: [7, 8, 9], 8: [] })} />

      <Label x={580} y={145} anchor="start" size="sm" mono tone="muted" show={live}>heap</Label>
      {[1, 2].map((k) => <Arrow key={k} from={SPOT[0]!} to={SPOT[k]!} head="none" tone="muted" trim={38} show={live} delay={s === 1 ? 1.6 : 0} />)}
      <Arrow from={SPOT[1]!} to={SPOT[3]!} head="none" tone="muted" trim={38} show={live && heap.length > 3} delay={0.8} />
      {NUMS.map((v, k) => {
        const spot = heap.indexOf(k);
        const at = SPOT[Math.max(0, spot)]!;
        const isNew = push?.[0] === k;
        const top = spot === 0;
        const won = top && s >= 7;
        const delay = s === 1 ? 1.2 + k * 0.4 : isNew ? (s === 4 ? 1.7 : 1.4) : push ? 0.9 : pop !== undefined ? 0.8 : 0;
        return <Box key={k} x={at[0]} y={at[1]} w={66} h={60} mono label={String(v)} tone={won ? 'success' : top ? 'info' : 'ink'} fill={top ? 'soft' : 'surface'} glow={won} glowTone="success" show={live && spot >= 0} delay={delay} />;
      })}
      <Label x={822} y={195} anchor="start" size="sm" tone="info" show={c.during(1, 6)} delay={s === 1 ? 2.4 : 0}>smallest</Label>
      <Label x={822} y={195} anchor="start" size="sm" weight={650} tone="success" show={s === 7 || end} delay={s === 7 ? 1.4 : 0}>3rd largest</Label>

      <Cells values={NUMS} x={X} y={NY} label="nums" indices={false} highlight={hl} dim={c.during(2, 6) ? NUMS.map((_, k) => k).filter((k) => k < read || (pop !== undefined && k === read)) : []} />
      {s === 1 && [0, 1, 2].map((k) => <Travel key={k} path={[[cellX(X, k), NY], SPOT[heap.indexOf(k)]!]} label={String(NUMS[k])} tone="accent" delay={0.4 + k * 0.4} duration={0.9} absorb />)}
      {push && <Travel key={`in${s}`} path={[[cellX(X, push[0]), NY], ...push[1]]} label={String(NUMS[push[0]])} tone="accent" delay={0.4} duration={s === 4 ? 1.4 : 1.1} absorb />}

      <Label x={X} y={625} anchor="start" size="sm" tone="muted" show={s >= 3 && !trap}>thrown out</Label>
      {THROWN.map((v, k) => <Box key={v} x={OUT[k]![0]} y={OUT[k]![1]} w={60} h={54} mono label={String(v)} tone="faint" show={k < thrown && !trap} delay={pop === k ? 1.1 : 0} />)}
      {pop !== undefined && <Travel key={`out${s}`} path={[SPOT[0]!, OUT[pop]!]} label={String(THROWN[pop])} tone="danger" delay={0.1} duration={1} absorb />}

      <Label key={`m${s}`} x={600} y={500} anchor="start" size="sm" tone="danger" show={!!push} delay={1.8}>4 values, one more than k</Label>
      <Label x={600} y={625} anchor="start" size="sm" weight={600} tone="success" show={end}>heap: O(n log k)</Label>
      <Label x={600} y={670} anchor="start" size="sm" tone="muted" show={end} delay={0.3}>sort everything: O(n log n)</Label>

      <Label x={600} y={180} anchor="start" size="sm" weight={600} tone="success" show={trap}>repeats count</Label>
      <Label x={600} y={222} anchor="start" size="sm" mono tone="success" show={trap}>8, 8, 6: answer 6</Label>
      <Label x={600} y={310} anchor="start" size="sm" weight={600} tone="danger" show={trap} delay={0.6}>different values only</Label>
      <Label x={600} y={352} anchor="start" size="sm" mono tone="danger" show={trap} delay={0.6}>8, 6, 5: answer 5</Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the Kth largest element in an unsorted list',
  steps: [
    { caption: 'Find the **3rd largest** value in this unsorted list. Sorting works, but we only care about the top three.' },
    { caption: 'Keep the best values in a **min-heap**: a structure, drawn as a tree, whose **smallest** value is always on top. The first three numbers go in.', duration: 9500 },
    { caption: 'The second 8 goes in as well. Now the heap holds 4 values, one more than `k`.', duration: 6500 },
    {
      caption: '`heappop` removes the smallest value, **2**. Three larger values remain, so 2 can\'t be the 3rd largest. The next smallest, 5, moves to the top.',
      duration: 8500,
      checkpoint: {
        prompt: 'The heap holds 2, 5, 8 and 8, but only 3 may stay. Which one leaves?',
        options: ['The smallest, 2', 'The largest, 8', 'The newest, 8'],
        answer: 0,
        explanation: 'heappop always removes the smallest value. The three larger ones stay in the running.',
      },
    },
    { caption: 'Next comes 1. It is smaller than everything in the heap, so it rises straight to the top.', duration: 6500 },
    { caption: 'Four values again, so the smallest leaves: 1 is out as quickly as it came in.', duration: 6000 },
    { caption: 'The last number, 6, goes in. It is larger than 5, so 5 stays on top.', duration: 6000 },
    { caption: '5 leaves, and 6 moves to the top. The heap now holds the three largest values, 8, 8 and 6. The smallest of them, `heap[0]`, is the answer: **6**.', duration: 9500 },
    { caption: 'A trap: do repeats count? Here the two 8s fill **two places**, so the answer is 6. If the interviewer means different values, the answer is 5. Ask first.', duration: 9000 },
    { caption: 'In the interview: a min-heap that never keeps more than k values, and its top is the answer. For n numbers it takes **O(n log k)** time and stores only k of them.' },
  ],
  Scene,
});
