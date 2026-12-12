'use client';
import { Arrow, Box, Brace, Cells, Label, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the array a ink · the prefix array P info
 *   the range being asked about accent
 *   the longer total (kept) success · the shorter total (taken away) danger
 */

const A = [3, 1, 4, 1, 5, 9];
const P = A.reduce<number[]>((acc, x) => [...acc, acc[acc.length - 1]! + x], [0]); // [0, 3, 4, 8, 9, 14, 23]

const CELL = 80;
const GAP = 20;
const PX = 150; // P[i] sits on the boundary before a[i]
const AX = PX + (CELL + GAP) / 2;
const AY = 300;
const PY = 530;
const ax = (i: number) => cellX(AX, i, CELL, GAP);
const px = (i: number) => cellX(PX, i, CELL, GAP);

// step -> how many P entries are shown
const SHOWN: Record<number, number> = { 0: 0, 1: 1, 2: 7 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const shown = c.pick(SHOWN);
  const q1 = s >= 3 && s <= 4;
  const q2 = s === 5;
  const pVals = P.map((v, i) => (i < shown ? v : null));
  const aHl: Record<number, Tone> = {};
  const pHl: Record<number, Tone> = {};
  if (q1) {
    [2, 3, 4].forEach((i) => (aHl[i] = 'accent'));
    if (s === 4) {
      pHl[5] = 'success';
      pHl[2] = 'danger';
    }
  }
  if (q2) {
    [0, 1, 2].forEach((i) => (aHl[i] = 'accent'));
    pHl[3] = 'success';
    pHl[0] = 'danger';
  }
  if (s === 1) pHl[0] = 'info';

  return (
    <>
      <SceneTitle sub="running totals turn any range sum into one subtraction">Prefix sums</SceneTitle>

      <Cells values={A} x={AX} y={AY} cell={CELL} gap={GAP} highlight={aHl} />
      <Label x={AX - 40} y={AY} size="sm" mono tone="muted" anchor="end">a</Label>
      <Cells values={pVals} x={PX} y={PY} cell={CELL} gap={GAP} highlight={pHl} stagger={0.25} />
      <Label x={PX - 20} y={PY} size="sm" mono tone="info" anchor="end">P</Label>

      {/* build: each P entry = previous P + the a item between them */}
      {A.map((_, i) => (
        <Arrow key={`b${i}`} from={[ax(i), AY + 76]} to={[px(i + 1), PY - 48]} tone="faint" show={s === 2} delay={0.25 * (i + 1)} draw />
      ))}
      <Label x={500} y={650} size="sm" mono tone="info" show={s === 1}>P[0] = 0: the sum of nothing</Label>
      <Label x={500} y={650} size="sm" mono tone="info" show={s === 2}>P[i+1] = P[i] + a[i]   ·   one pass, O(n)</Label>

      {/* query 1: a[2..4] */}
      <Brace x1={ax(0) - 40} x2={ax(4) + 40} y={AY - 52} flip label="P[5] = 14: a[0..4]" tone="success" show={s === 4} />
      <Brace x1={ax(0) - 40} x2={ax(1) + 40} y={AY + 76} label="P[2] = 4: a[0..1]" tone="danger" show={s === 4} delay={0.6} />
      <Label x={500} y={650} size="md" mono tone="accent" show={s === 3}>sum(a[2..4]) = 4 + 1 + 5 = ?</Label>
      <Box x={500} y={655} w={520} h={70} mono label="P[5] − P[2] = 14 − 4 = 10" labelSize="md" tone="accent" fill="soft" show={s === 4} delay={1.2} glow />

      {/* query 2: a[0..2] */}
      <Box x={500} y={655} w={520} h={70} mono label="P[3] − P[0] = 8 − 0 = 8" labelSize="md" tone="accent" fill="soft" show={q2} />

      <Label x={500} y={650} size="sm" tone="success" weight={620} show={s === 6}>build once O(n) · every query O(1) · q queries: O(n + q)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Any range in one subtraction',
  steps: [
    { caption: 'You will be asked many times: "what is the sum of `a[l..r]`?" Looping over the range each time costs O(n) per question. Instead, build one helper array first.', duration: 9000 },
    { caption: 'The **prefix sum** array `P` holds running totals. `P[i]` is the sum of the first i items, so `P[0]` is 0: the sum of nothing. Each `P` entry sits on the boundary before an item of `a`.', duration: 10500 },
    { caption: 'Fill it in one pass: each entry is the previous one plus the item between them. 0, 3, 4, 8, 9, 14, 23. The last entry is the total of the whole array.', duration: 10000 },
    { caption: 'Now a question: the sum of `a[2..4]`, that is 4 + 1 + 5. Which entries of `P` can answer it without adding the items again?', duration: 8500 },
    {
      caption: '`P[5] = 14` is the sum of `a[0..4]`. `P[2] = 4` is the sum of `a[0..1]`. Take the shorter total away and only `a[2..4]` is left: **14 − 4 = 10**. One subtraction.',
      duration: 12000,
      checkpoint: { prompt: 'P = [0, 3, 4, 8, 9, 14, 23]. Which subtraction gives sum(a[2..4])?', options: ['P[4] − P[2]', 'P[5] − P[2]', 'P[5] − P[1]'], answer: 1, explanation: 'P[5] covers a[0..4] and P[2] covers a[0..1]. Their difference is exactly a[2..4]: sum(a[l..r]) = P[r+1] − P[l].' },
    },
    { caption: 'A range starting at index 0 uses the same rule: `sum(a[0..2]) = P[3] − P[0] = 8`. That is why `P` starts with a 0: no special case.', duration: 9000 },
    { caption: 'The cost: building `P` is one O(n) pass, then every question is O(1). With q questions that is **O(n + q)** instead of O(n · q). The catch: if `a` changes, every later `P` entry must be rebuilt.', duration: 11000 },
    { caption: 'Interview answer: a prefix array stores running totals with `P[0] = 0`. Build it once in O(n); then any range sum is `P[r+1] − P[l]`, O(1) per query.', duration: 9000 },
  ],
  Scene,
});
