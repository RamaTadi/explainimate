'use client';
import { Box, Highlight, Label, Matrix, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the query rectangle accent · the big corner block (kept) success
 *   strips taken away danger · the corner added back warning
 *   the prefix grid P info
 */

const G = [
  [3, 0, 1, 4],
  [5, 6, 3, 2],
  [1, 2, 0, 1],
  [4, 1, 0, 1],
];
const R = G.length;
const C = G[0]!.length;
const P: number[][] = Array.from({ length: R + 1 }, () => Array(C + 1).fill(0));
for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) P[r + 1]![c + 1] = G[r]![c]! + P[r]![c + 1]! + P[r + 1]![c]! - P[r]![c]!;
// query rows 1..2, cols 1..2
const big = P[3]![3]!; // 21
const top = P[1]![3]!; // 4
const left = P[3]![1]!; // 9
const corner = P[1]![1]!; // 3

const GX = 70;
const GY = 220;
const GC = 80;
const PXX = 560;
const PYY = 200;
const PC = 72;

/** Highlight over grid rows r1..r2, cols c1..c2 (inclusive). */
function Rect({ r1, c1, r2, c2, tone, show, delay = 0, label }: { r1: number; c1: number; r2: number; c2: number; tone: Tone; show: boolean; delay?: number; label?: string }) {
  return <Highlight x={GX + ((c1 + c2 + 1) * GC) / 2} y={GY + ((r1 + r2 + 1) * GC) / 2} w={(c2 - c1 + 1) * GC - 8} h={(r2 - r1 + 1) * GC - 8} tone={tone} show={show} delay={delay} radius={10} label={label} />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pHl: { r: number; c: number; tone: Tone }[] = [];
  if (s === 1) pHl.push({ r: 2, c: 2, tone: 'info' });
  if (s === 2) pHl.push({ r: 2, c: 2, tone: 'info' }, { r: 1, c: 2, tone: 'success' }, { r: 2, c: 1, tone: 'success' }, { r: 1, c: 1, tone: 'danger' });
  if (s >= 4 && s <= 6) pHl.push({ r: 3, c: 3, tone: 'success' });
  if (s >= 5 && s <= 6) pHl.push({ r: 1, c: 3, tone: 'danger' }, { r: 3, c: 1, tone: 'danger' });
  if (s === 6) pHl.push({ r: 1, c: 1, tone: 'warning' });
  const formula = s === 4 ? `${big}` : s === 5 ? `${big} − ${top} − ${left} = ${big - top - left}` : `${big} − ${top} − ${left} + ${corner} = ${big - top - left + corner}`;

  return (
    <>
      <SceneTitle sub="any sub-rectangle sum from four entries">2D prefix sums</SceneTitle>

      <Matrix data={G} x={GX} y={GY} cell={GC} label="grid" brackets={false} />
      {G.map((_, i) => (
        <Label key={`r${i}`} x={GX - 16} y={GY + i * GC + GC / 2} size="xs" mono tone="faint" anchor="end">{`r${i}`}</Label>
      ))}
      {G[0]!.map((_, i) => (
        <Label key={`c${i}`} x={GX + i * GC + GC / 2} y={GY + R * GC + 22} size="xs" mono tone="faint">{`c${i}`}</Label>
      ))}
      <Matrix data={P} x={PXX} y={PYY} cell={PC} label="P: sum above and left" highlight={pHl} brackets={false} />
      <Label x={PXX + PC / 2} y={PYY + (R + 1) * PC + 26} size="xs" tone="faint" anchor="start">extra row and column of zeros</Label>

      {/* what one P entry means */}
      <Rect r1={0} c1={0} r2={1} c2={1} tone="info" show={s === 1} />
      {/* build rule */}
      <Rect r1={0} c1={0} r2={0} c2={1} tone="success" show={s === 2} />
      <Rect r1={0} c1={0} r2={1} c2={0} tone="success" show={s === 2} delay={0.3} />
      <Rect r1={1} c1={1} r2={1} c2={1} tone="accent" show={s === 2} delay={0.6} />

      {/* the query */}
      <Rect r1={1} c1={1} r2={2} c2={2} tone="accent" show={s === 3 || s === 7} />
      <Rect r1={0} c1={0} r2={2} c2={2} tone="success" show={s >= 4 && s <= 6} />
      <Rect r1={0} c1={0} r2={0} c2={2} tone="danger" show={s >= 5 && s <= 6} delay={0.3} />
      <Rect r1={0} c1={0} r2={2} c2={0} tone="danger" show={s >= 5 && s <= 6} delay={0.7} />
      <Rect r1={0} c1={0} r2={0} c2={0} tone="warning" show={s === 6} delay={0.3} />

      <Label x={500} y={640} size="sm" mono tone="info" show={s === 1}>P[2][2] = 3 + 0 + 5 + 6 = 14</Label>
      <Label x={500} y={640} size="sm" mono tone="info" show={s === 2}>P[2][2] = cell 6 + above 3 + left 8 − overlap 3 = 14</Label>
      <Label x={500} y={640} size="md" mono tone="accent" show={s === 3}>6 + 3 + 2 + 0 = ?</Label>
      <Box x={500} y={650} w={560} h={70} mono label={formula} labelSize="md" tone={s === 6 ? 'accent' : 'muted'} fill="soft" show={s >= 4 && s <= 6} glow={s === 6} />
      <Label x={500} y={640} size="sm" tone="success" weight={620} show={s === 7}>build once O(rows × cols) · each rectangle: 4 lookups, O(1)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Four lookups',
  steps: [
    { caption: 'A grid of numbers, and many questions like "what is the sum of this sub-rectangle?" Looping over its cells each time costs rows × cols per question. Prefix sums work in 2D too.', duration: 9500 },
    { caption: 'Build a grid `P` with an extra row and column of zeros. `P[r][c]` holds the sum of every cell **above and to the left**: `P[2][2]` covers the top-left 2 × 2 block, 3 + 0 + 5 + 6 = 14.', duration: 11000 },
    { caption: 'Fill `P` in one pass: the cell itself, plus the block above, plus the block to the left. Those two blocks share a corner that was counted twice, so subtract it once: 6 + 3 + 8 − 3 = 14.', duration: 11500 },
    { caption: 'Now a question: the sum of rows 1 to 2, columns 1 to 2. The answer is 6 + 3 + 2 + 0 = 11, but we want it without touching those cells.', duration: 9000 },
    { caption: 'Start big: `P[3][3] = 21` is everything from the top-left corner down to the query\'s bottom-right corner. It is too much: it includes a strip above and a strip to the left.', duration: 10000 },
    { caption: 'Take away the strip above, `P[1][3] = 4`, and the strip to the left, `P[3][1] = 9`. That leaves 21 − 4 − 9 = 8. But the true answer is 11.', duration: 10000 },
    {
      caption: 'The two strips **overlap** in the top-left corner block, so it was subtracted twice. Add it back once, `P[1][1] = 3`: 21 − 4 − 9 + 3 = **11**. Four lookups.',
      duration: 12000,
      checkpoint: { prompt: 'Big block 21, minus strip above 4, minus strip left 9 gives 8, not 11. What went wrong?', options: ['The corner where the strips overlap was subtracted twice', 'P[3][3] should be P[2][2]', 'The strips should be added, not subtracted'], answer: 0, explanation: 'Both strips contain the top-left corner block, so it was removed twice. Adding it back once (P[1][1] = 3) gives 21 − 4 − 9 + 3 = 11.' },
    },
    { caption: 'Building `P` is one pass over the grid, O(rows × cols). After that, every rectangle is four lookups, **O(1)**, however big it is.', duration: 8500 },
    { caption: 'Interview answer: `P[r][c]` is the sum above and left. A rectangle sum is the big corner block minus the strip above, minus the strip to the left, plus the corner removed twice: four lookups, O(1).', duration: 10500 },
  ],
  Scene,
});
