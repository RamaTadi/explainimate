'use client';
import { Box, Label, Matrix, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const A = [
  [1, 2, 3],
  [4, 5, 6],
];
const B = [
  [1, 0],
  [0, 1],
  [1, 1],
];
const C = [
  [4, 5],
  [10, 11],
];
// Which output cell each step fills (steps 2–5), with its dot product written out.
const CELLS: { r: number; c: number; sum: string }[] = [
  { r: 0, c: 0, sum: '1×1 + 2×0 + 3×1 = 4' },
  { r: 0, c: 1, sum: '1×0 + 2×1 + 3×1 = 5' },
  { r: 1, c: 0, sum: '4×1 + 5×0 + 6×1 = 10' },
  { r: 1, c: 1, sum: '4×0 + 5×1 + 6×1 = 11' },
];

const CELL = 70;
const AX = 90;
const AY = 480;
const BX = AX + 3 * CELL + 70; // 370
const BY = AY - 3 * CELL - 50; // above C
const RX = 610;

const X = [
  [120, 3],
  [80, 2],
  [150, 4],
];
const W = [[2], [10]];
const S = [[270], [180], [340]];

function Scene() {
  const c = useLessonClock();
  const k = c.during(2, 5) ? c.step - 2 : -1;
  const cur = k >= 0 ? CELLS[k] : undefined;
  const filled = c.at(6) ? 4 : Math.max(0, k + 1);
  const cData = C.map((row, r) => row.map((v, col) => (r * 2 + col < filled ? v : '?')));
  const rowHl: Record<number, Tone> = cur ? { [cur.r]: 'accent' } : {};
  const colHl: Record<number, Tone> = cur ? { [cur.c]: 'info' } : {};
  const part1 = c.during(0, 8);
  const ml = c.at(9);
  return (
    <>
      <SceneTitle sub="each output cell is one row · one column">Matrix multiplication</SceneTitle>

      {/* A · B = C, with B above C so rows and columns line up */}
      <Matrix data={A} x={AX} y={AY} cell={CELL} label="A  (2×3)" rowHighlight={rowHl} show={part1} />
      <Matrix data={B} x={BX} y={BY} cell={CELL} label="B  (3×2)" colHighlight={colHl} show={c.during(1, 8)} />
      <Matrix
        data={cData}
        x={BX}
        y={AY}
        cell={CELL}
        label="C = A · B  (2×2)"
        highlight={cur ? [{ r: cur.r, c: cur.c, tone: 'success' }] : []}
        show={c.during(1, 8)}
      />
      <Label x={BX - 35} y={AY + CELL} size="md" tone="muted" show={c.during(1, 8)}>
        ·
      </Label>

      {/* step 0: rows and columns */}
      <Label x={AX + 1.5 * CELL} y={AY + 2 * CELL + 40} size="sm" tone="muted" show={c.during(0, 0)}>
        2 rows × 3 columns
      </Label>

      {/* right panel: the dot product for the current cell */}
      <Label x={RX} y={250} anchor="start" size="sm" tone="muted" wrap={350} show={c.during(2, 5)}>
        {cur ? `row ${cur.r + 1} of A · column ${cur.c + 1} of B` : ''}
      </Label>
      <Box x={RX + 175} y={320} w={350} h={70} label={cur?.sum ?? ''} mono labelSize="sm" tone="success" fill="soft" glow={c.during(5, 5)} show={c.during(2, 5)} />

      {/* the shape rule */}
      <Box x={RX + 175} y={260} w={350} h={90} label="(2×3) · (3×2)" sub="inner sizes 3 and 3 match" mono labelSize="md" tone="success" fill="soft" show={c.during(6, 6)} />
      <Label x={RX + 175} y={360} size="sm" tone="muted" wrap={350} show={c.during(6, 6)}>
        result takes the outer sizes: 2×2
      </Label>
      <Box x={RX + 175} y={260} w={350} h={90} label="(2×3) · (2×3)" sub="inner sizes 3 and 2 differ" mono labelSize="md" tone="danger" fill="soft" show={c.during(7, 8)} />
      <Label x={RX + 175} y={370} size="sm" tone="danger" weight={650} wrap={380} show={c.during(8, 8)}>
        not allowed: a row of 3 cannot pair with a column of 2
      </Label>
      <Label x={RX + 175} y={460} size="sm" tone="muted" wrap={380} show={c.during(8, 8)}>
        order matters too: B · A is 3×3
      </Label>

      {/* ML: a whole dataset scored at once */}
      <Matrix data={X} x={150} y={400} cell={80} label="X  houses × features" rowHighlight={{ 0: 'accent' }} show={ml} />
      <Matrix data={W} x={420} y={180} cell={80} label="w  weights" colHighlight={{ 0: 'info' }} show={ml} />
      <Matrix data={S} x={420} y={400} cell={80} label="X · w" highlight={[{ r: 0, c: 0, tone: 'success' }]} show={ml} />
      <Label x={560} y={440} anchor="start" size="sm" tone="success" mono show={ml}>
        2×120 + 10×3 = 270
      </Label>
      <Label x={560} y={560} anchor="start" size="sm" tone="muted" wrap={400} show={ml}>
        (3×2) · (2×1) = (3×1): one score per house, in one operation
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rows meet columns',
  steps: [
    { caption: 'A **matrix** is a grid of numbers. `A` has 2 rows and 3 columns, so we call it a 2×3 matrix. Each row can hold one example, such as one house.' },
    { caption: 'Here is a second matrix, `B`, with 3 rows and 2 columns. Multiplying `A · B` builds a new grid `C`, one cell at a time.' },
    { caption: 'Cell (1, 1) of `C` takes **row 1 of A** and **column 1 of B** and computes their dot product: 1×1 + 2×0 + 3×1 = 4.', duration: 8000 },
    { caption: 'Move one column right in `B`: row 1 with column 2 gives 1×0 + 2×1 + 3×1 = 5.' },
    { caption: 'Next row of `A`: row 2 with column 1 gives 4×1 + 5×0 + 6×1 = 10.' },
    { caption: 'And row 2 with column 2 gives 11. Every cell of the result is **one row of A dotted with one column of B**.', duration: 8000 },
    { caption: 'That only works if a row of `A` and a column of `B` have the same length. The **inner sizes** must match (3 and 3), and the result takes the **outer sizes**: 2×2.', duration: 9000 },
    {
      caption: 'Now try to multiply `A` by itself: a 2×3 times a 2×3.',
      checkpoint: {
        prompt: 'What happens with (2×3) · (2×3)?',
        options: ['It gives a 2×3 matrix', 'It fails: the inner sizes 3 and 2 differ', 'It gives a 3×3 matrix'],
        answer: 1,
        explanation: 'A row of the first matrix has 3 numbers but a column of the second has only 2, so the dot products cannot be formed.',
      },
    },
    { caption: 'It **fails**: rows of 3 cannot pair with columns of 2. The order also matters: `B · A` is a 3×3 grid, not the same as `A · B`. Shape errors like this are among the most common bugs in model code.' },
    { caption: 'Why ML cares: stack houses as rows of `X` and the weights as a column `w`. `X · w` computes every house\'s score in one operation, 270, 180 and 340, which is how models process whole batches at once.', duration: 9000 },
    { caption: 'The interview line: in `A · B`, cell (i, j) is the dot product of row i of A and column j of B, so the inner sizes must match and an m×n times n×p gives m×p.' },
  ],
  Scene,
});
