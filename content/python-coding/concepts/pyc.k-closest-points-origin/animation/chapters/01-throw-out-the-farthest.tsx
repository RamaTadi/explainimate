'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: current point accent · points kept in the heap info · point thrown out danger · answer success
 */

const CODE = 'def k_closest(points, k):\n    heap = []\n    for x, y in points:\n        d = x * x + y * y\n        heapq.heappush(heap, (-d, x, y))\n        if len(heap) > k:\n            heapq.heappop(heap)\n    return [(x, y) for _, x, y in heap]';
type P = { x: number; y: number; d: number; sum: string };
const PTS: P[] = [
  { x: 3, y: 3, d: 18, sum: '9 + 9 = 18' },
  { x: 1, y: 2, d: 5, sum: '1 + 4 = 5' },
  { x: 5, y: 1, d: 26, sum: '25 + 1 = 26' },
  { x: -2, y: 0, d: 4, sum: '4 + 0 = 4' },
  { x: 0, y: -1, d: 1, sum: '0 + 1 = 1' },
];
const at = (p: { x: number; y: number }) => [190 + 56 * p.x, 640 - 56 * p.y] as const;
const name = (p: P) => `(${p.x}, ${p.y})`;
const HX = 590;
const HY = 485;
const RH = 48;
/** Step -> index of the point being handled. */
const CURRENT: Record<number, number> = { 0: -1, 1: 0, 2: 1, 3: 2, 5: 3, 6: 4, 7: -1 };
/** Rows shown in the heap, farthest first (these are point indexes). */
const HEAP: Record<number, number[]> = { 0: [], 1: [0], 2: [0, 1], 3: [2, 0, 1], 4: [0, 1], 5: [0, 1, 3], 6: [1, 3, 4], 7: [3, 4] };
/** Points thrown out before or during each step. */
const OUT: Record<number, number[]> = { 0: [], 4: [2], 5: [2, 0], 6: [2, 0, 1] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cur = c.pick(CURRENT);
  const heap = c.pick(HEAP);
  const out = c.pick(OUT);
  const end = s >= 7;
  const p = PTS[cur];
  const arriving = p && s !== 4;
  const tint: Record<number, Tone> = {};
  heap.forEach((k, i) => {
    tint[i] = end ? 'success' : s >= 5 && i === 0 ? 'danger' : arriving && k === cur ? 'accent' : 'info';
  });
  const toneOf = (i: number): Tone => {
    if (end) return heap.includes(i) ? 'success' : 'faint';
    if (out.includes(i)) return heap.includes(i) || (s === 4 && i === 2) ? 'danger' : 'faint';
    if (i === cur) return 'accent';
    return heap.includes(i) ? 'info' : 'ink';
  };
  const note = c.pick<[string, Tone]>({
    0: ['', 'muted'],
    1: ['k = 2: room for two', 'muted'],
    2: ['k = 2: now it is full', 'muted'],
    3: ['one too many', 'danger'],
    4: ['(5, 1) is gone', 'danger'],
    5: ['(3, 3) goes out', 'danger'],
    6: ['(1, 2) goes out', 'danger'],
    7: ['the 2 closest points', 'success'],
    8: ['time: O(n log k)', 'success'],
  });

  return (
    <>
      <SceneTitle sub="k = 2">K points closest to the origin</SceneTitle>
      <CodeBlock x={40} y={125} w={645} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4, 5], 3: [4, 5], 4: [6, 7], 5: [4, 5, 6, 7], 7: [8], 8: [] })} />

      <Arrow from={[50, 640]} to={[540, 640]} tone="faint" />
      <Arrow from={[190, 730]} to={[190, 432]} tone="faint" />
      <Label x={222} y={664} size="xs" tone="muted">(0, 0)</Label>
      {arriving && <Arrow key={`l${s}`} from={at({ x: 0, y: 0 })} to={at(p)} head="none" tone="accent" />}
      {PTS.map((q, i) => {
        const [px, py] = at(q);
        return <Box key={i} x={px} y={py} w={24} h={24} radius={12} fill="solid" tone={toneOf(i)} delay={s >= 4 && s <= 6 && out.includes(i) ? 1.8 : 0} />;
      })}
      {PTS.map((q, i) => {
        const [px, py] = at(q);
        return <Label key={`t${i}`} x={i === 4 ? px + 66 : px} y={i === 4 ? py + 8 : py - 30} size="sm" mono tone={toneOf(i) === 'faint' ? 'muted' : 'ink'}>{name(q)}</Label>;
      })}

      <Label x={715} y={180} anchor="start" size="sm" tone="muted" show={!!arriving}>{arriving ? `point ${name(p)}` : ''}</Label>
      <Label x={715} y={222} anchor="start" size="sm" mono tone="muted" show={!!arriving} delay={0.3}>d = x² + y²</Label>
      <Label key={`d${s}`} x={715} y={264} anchor="start" size="sm" mono weight={700} tone="accent" show={!!arriving} delay={0.5}>{arriving ? p.sum : ''}</Label>
      <Label x={715} y={250} anchor="start" size="sm" tone="success" wrap={250} show={s === 8}>The minus sign makes the farthest point the smallest item.</Label>

      <Table label={end ? 'answer' : 'heap'} columns={['point', 'd', '-d']} colW={[130, 90, 100]} rowH={RH} x={HX} y={HY} rows={heap.map((k) => [name(PTS[k]!), PTS[k]!.d, -PTS[k]!.d])} rowKeys={heap} highlightRows={tint} show={s >= 1} delay={arriving && s < 5 ? 1.7 : 0} stagger={arriving && s >= 5 ? 0.85 : 0.05} />
      <Label key={`n${s}`} x={HX + 100} y={HY - 22} anchor="start" size="sm" weight={650} tone={note[1]} show={s >= 1} delay={arriving ? 2.1 : 0.5}>{note[0]}</Label>
      {arriving && <Travel key={`v${s}`} path={[at(p), [HX + 60, HY + RH * (heap.indexOf(cur) + 1.5)]]} label={name(p)} tone="accent" delay={0.8} duration={1} absorb />}
    </>
  );
}

export default defineChapter({
  title: 'Find the K points closest to the origin',
  steps: [
    { caption: 'Five points. Which **two** are closest to the origin, the point (0, 0)?' },
    { caption: 'Take (3, 3). Its distance is the square root of x² + y². The root never changes which of two distances is larger, so we skip it and use **18**.' },
    { caption: '(1, 2) gives 5. We keep both points in a **heap**, a structure that finds its smallest item quickly. Now it holds two, which is all we need.', duration: 8000 },
    { caption: '(5, 1) gives 26 and goes in as well. That makes three points, one too many.', duration: 6500 },
    {
      caption: 'The heap can only pop its **smallest** item. We stored −d, so the farthest point has the smallest number, −26, and out it goes.',
      checkpoint: {
        prompt: 'The heap holds −26, −18 and −5. Which one does heappop remove?',
        options: ['−5', '−18', '−26'],
        answer: 2,
        explanation: 'heappop removes the smallest number. −26 is the smallest, and it belongs to the farthest point.',
      },
    },
    { caption: '(−2, 0) gives 4 and goes in. The farthest of the three is now (3, 3), so it leaves.', duration: 7500 },
    { caption: '(0, −1) gives 1. In it goes, and (1, 2) with 5 has to leave.', duration: 7000 },
    { caption: 'No more points. What is left in the heap is the answer: **(−2, 0) and (0, −1)**.', duration: 6000 },
    { caption: 'In the interview: a heap of size k with the distance **negated**, so the farthest point is always the one to go. Without the minus sign you would keep the farthest points instead.' },
  ],
  Scene,
});
