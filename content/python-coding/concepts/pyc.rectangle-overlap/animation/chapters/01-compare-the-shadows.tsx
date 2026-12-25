'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: rectangle a info · rectangle b warning · test passes success · test fails danger
 */

const CODE = 'def overlap(a, b):\n    ax1, ay1, ax2, ay2 = a\n    bx1, by1, bx2, by2 = b\n    in_x = ax1 < bx2 and bx1 < ax2\n    in_y = ay1 < by2 and by1 < ay2\n    return in_x and in_y';
type Rect = [number, number, number, number];
const A: Rect = [1, 1, 5, 4];
const U = 41;
const OX = 590;
const OY = 672;
const px = (x: number) => OX + x * U;
const py = (y: number) => OY - y * U;
const RECTS: Record<number, Rect> = { 0: [3, 2, 7, 6], 5: [6, 2, 8, 5], 6: [2, 5, 5, 7], 7: [5, 1, 8, 3], 8: [3, 2, 7, 6] };
const lt = (p: number, q: number) => `${p} < ${q}`;

function RectBox({ r, tone, name, corner }: { r: Rect; tone: Tone; name: string; corner: 1 | -1 }) {
  const [x1, y1, x2, y2] = r;
  return (
    <>
      <Box x={px((x1 + x2) / 2)} y={py((y1 + y2) / 2)} w={(x2 - x1) * U} h={(y2 - y1) * U} radius={3} tone={tone} fill="soft" from="none" />
      <Label x={corner > 0 ? px(x2) - 24 : px(x1) + 24} y={corner > 0 ? py(y2) + 26 : py(y1) - 26} size="md" mono weight={700} tone={tone} from="none">{name}</Label>
    </>
  );
}

function Check({ y, name, l, r, show, delay }: { y: number; name: string; l: [number, number]; r: [number, number]; show: boolean; delay: number }) {
  const ok = l[0] < l[1] && r[0] < r[1];
  return (
    <>
      <Label x={55} y={y} anchor="start" size="sm" mono weight={650} show={show}>{name}</Label>
      <Label x={150} y={y} anchor="start" size="sm" mono tone={l[0] < l[1] ? 'success' : 'danger'} show={show} delay={delay}>{lt(...l)}</Label>
      <Label x={245} y={y} anchor="start" size="sm" tone="muted" show={show} delay={delay}>and</Label>
      <Label x={305} y={y} anchor="start" size="sm" mono tone={r[0] < r[1] ? 'success' : 'danger'} show={show} delay={delay + 0.4}>{lt(...r)}</Label>
      <Label x={410} y={y} anchor="start" size="sm" mono weight={700} tone={ok ? 'success' : 'danger'} show={show} delay={delay + 0.9}>{ok ? 'True' : 'False'}</Label>
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const b = c.pick(RECTS);
  const later = c.during(5, 7);
  const base = later ? 0.9 : 0.5;
  const xOn = s >= 2;
  const yOn = s >= 3;
  const ok = A[0] < b[2] && b[0] < A[2] && A[1] < b[3] && b[1] < A[3];

  return (
    <>
      <SceneTitle sub="do they share any area?">Do two rectangles overlap?</SceneTitle>
      <CodeBlock x={40} y={125} w={558} lineH={34} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 2: [4], 3: [5], 4: [6], 5: [4, 6], 6: [5, 6], 7: [4, 6], 8: [] })} />
      <Label x={625} y={170} anchor="start" size="sm" mono tone="info" weight={650}>{`a = (${A.join(', ')})`}</Label>
      <Label key={`b${b.join()}`} x={625} y={210} anchor="start" size="sm" mono tone="warning" weight={650}>{`b = (${b.join(', ')})`}</Label>
      <Label x={625} y={260} anchor="start" size="sm" tone="faint" show={s === 1}>(x1, y1, x2, y2)</Label>

      <Arrow from={[OX, OY]} to={[px(8.8), OY]} tone="muted" width="hair" />
      <Arrow from={[OX, OY]} to={[OX, py(7.4)]} tone="muted" width="hair" />
      <RectBox r={A} tone="info" name="a" corner={-1} />
      <RectBox r={b} tone="warning" name="b" corner={1} />

      {s === 1 && ([[A, 'info'], [b, 'warning']] as [Rect, Tone][]).map(([r, t]) => (
        <g key={t}>
          <Box x={px(r[0])} y={py(r[1])} w={16} h={16} radius={8} tone={t} fill="solid" delay={0.4} />
          <Box x={px(r[2])} y={py(r[3])} w={16} h={16} radius={8} tone={t} fill="solid" delay={0.8} />
        </g>
      ))}

      <Box x={px((A[0] + A[2]) / 2)} y={OY + 16} w={(A[2] - A[0]) * U} h={12} radius={4} tone="info" fill="solid" show={xOn} from="up" />
      <Box x={px((b[0] + b[2]) / 2)} y={OY + 34} w={(b[2] - b[0]) * U} h={12} radius={4} tone="warning" fill="solid" show={xOn} from="up" />
      <Box x={OX - 16} y={py((A[1] + A[3]) / 2)} w={12} h={(A[3] - A[1]) * U} radius={4} tone="info" fill="solid" show={yOn} from="left" />
      <Box x={OX - 34} y={py((b[1] + b[3]) / 2)} w={12} h={(b[3] - b[1]) * U} radius={4} tone="warning" fill="solid" show={yOn} from="left" />
      <Label x={px(4)} y={OY + 60} size="xs" tone="muted" show={xOn}>shadows on the x-axis</Label>

      <g key={later ? `k${s}` : 'first'}>
        <Check y={420} name="in_x" l={[A[0], b[2]]} r={[b[0], A[2]]} show={xOn} delay={s === 2 || later ? base : 0} />
        <Check y={475} name="in_y" l={[A[1], b[3]]} r={[b[1], A[3]]} show={yOn} delay={s === 3 || later ? base : 0} />
        <Label x={55} y={545} anchor="start" size="md" weight={700} tone={ok ? 'success' : 'danger'} show={s >= 4} delay={later ? 2.2 : 0.3}>{ok ? 'overlap: True' : 'overlap: False'}</Label>
      </g>
      <Label key={`n${s}`} x={55} y={635} anchor="start" size="sm" tone="muted" wrap={450} show={s >= 2} delay={later ? 2.4 : 0.6}>
        {c.pick({ 2: 'each shadow starts before the other ends', 3: 'the same test, on the y-axis', 4: 'both tests must pass', 5: 'b starts at 6, after a has ended at 5', 6: 'same stretch in x, but b floats above a', 7: '5 < 5 is False: touching shares no area', 8: 'four comparisons, O(1)' })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Check whether two rectangles overlap',
  steps: [
    { caption: 'Two upright rectangles, `a` and `b`. We can see that they overlap. How does a program find out from the numbers alone?' },
    { caption: 'Each rectangle is four numbers: its **bottom-left** corner (x1, y1) and its **top-right** corner (x2, y2).', duration: 7000 },
    { caption: 'Let each one cast a shadow on the x-axis. Two shadows overlap when **each starts before the other ends**: 1 < 7 and 3 < 5. True.', duration: 9000 },
    { caption: 'Do the same on the y-axis: 1 < 6 and 2 < 4. True again.', duration: 6000 },
    { caption: 'The shadows overlap on **both** axes, so the rectangles share area. The answer is `True`.', duration: 6000 },
    { caption: 'Move `b` to the right. It now starts at x = 6, but `a` ended at 5. The x test fails, and one failed test is enough: `False`.', duration: 8500 },
    {
      caption: 'Now `b` sits above `a`. The x shadows overlap, but the y shadows do not. This is why testing only **one axis** is a mistake.',
      duration: 9000,
      checkpoint: {
        prompt: 'b moves to (2, 5, 5, 7), directly above a. What are the two tests?',
        options: ['in_x True, in_y False', 'in_x False, in_y True', 'both True'],
        answer: 0,
        explanation: 'In x they cover the same stretch. In y, b starts at 5 and a has already ended at 4.',
      },
    },
    { caption: 'And if they only **touch** along an edge? With `<` the answer is `False`. If touching should count, use `<=`. Ask the interviewer.', duration: 8500 },
    { caption: 'In the interview: overlap means overlapping on **both axes**. Per axis, each range must start before the other ends. Four comparisons, constant time.' },
  ],
  Scene,
});
