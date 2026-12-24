'use client';
import { Box, CodeBlock, Label, Matrix, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: resting cells ink · cells on the diagonal info · cells moving now accent · finished grid success
 */

const CODE = 'def rotate(m):\n    n = len(m)\n    for r in range(n):\n        for c in range(r + 1, n):\n            m[r][c], m[c][r] = m[c][r], m[r][c]\n    for row in m:\n        row.reverse()\n    return m';
const START = [[1, 2, 3], [4, 5, 6], [7, 8, 9]];
/** The grid after each step. */
const GRID: Record<number, number[][]> = {
  0: START,
  2: [[1, 4, 3], [2, 5, 6], [7, 8, 9]],
  3: [[1, 4, 7], [2, 5, 6], [3, 8, 9]],
  4: [[1, 4, 7], [2, 5, 8], [3, 6, 9]],
  6: [[7, 4, 1], [2, 5, 8], [3, 6, 9]],
  7: [[7, 4, 1], [8, 5, 2], [9, 6, 3]],
};
const MOVING: Record<number, number[]> = { 0: [], 2: [2, 4], 3: [3, 7], 4: [6, 8], 5: [], 6: [1, 7], 7: [2, 8, 3, 9], 8: [] };
const NOTE: Record<number, [string, Tone]> = {
  0: ['the top row 1 2 3 must end up on the right side', 'muted'],
  1: ['blue: the diagonal, where r equals c', 'info'],
  2: ['r = 0, c = 1: swap 2 and 4', 'accent'],
  3: ['r = 0, c = 2: swap 3 and 7', 'accent'],
  4: ['r = 1, c = 2: swap 6 and 8', 'accent'],
  5: ['transposed: row 1 2 3 is now the first column', 'info'],
  6: ['reverse the top row: 1 4 7 becomes 7 4 1', 'accent'],
  7: ['reverse the other rows too', 'accent'],
  8: ['old top row = new right column', 'success'],
  9: ['O(n²) time, no second grid', 'success'],
};
const X = 122;
const Y = 482;
const D = 86;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grid = c.pick(GRID);
  const moving = c.pick(MOVING);
  const [note, noteTone] = c.pick(NOTE);
  const cells = grid.flatMap((row, r) => row.map((v, col) => ({ v, r, col })));
  const toneOf = (v: number, r: number, col: number): Tone => {
    if (moving.includes(v)) return 'accent';
    if (s === 5) return col === 0 ? 'info' : 'ink';
    if (s >= 8) return v <= 3 ? 'success' : 'ink';
    return s >= 1 && s <= 4 && r === col ? 'info' : 'ink';
  };
  // stable drawing order, moving cells on top
  cells.sort((a, b) => Number(moving.includes(a.v)) - Number(moving.includes(b.v)) || a.v - b.v);

  return (
    <>
      <SceneTitle sub="a quarter turn clockwise, inside the same grid">Rotate a matrix by 90 degrees</SceneTitle>
      <CodeBlock x={40} y={125} w={810} lineH={32} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3, 4], 2: [5], 5: [], 6: [6, 7], 8: [8], 9: [] })} />

      {cells.map(({ v, r, col }) => {
        const tone = toneOf(v, r, col);
        return <Box key={v} x={X + col * D} y={Y + r * D} w={76} h={76} label={String(v)} mono tone={tone} fill={tone === 'ink' ? 'surface' : 'soft'} delay={moving.length ? 0.4 : 0} />;
      })}
      <Label x={X - 38} y={425} anchor="start" size="sm" mono tone="muted">m</Label>

      <Label key={`n${s}`} x={400} y={570} anchor="start" size="sm" tone={noteTone} wrap={310}>{note}</Label>
      <Matrix data={START} x={765} y={490} cell={56} label="before" rowHighlight={s === 5 || s >= 8 ? { 0: s === 5 ? 'info' : 'success' } : {}} />
    </>
  );
}

export default defineChapter({
  title: 'Rotate a matrix by 90 degrees',
  steps: [
    { caption: 'Turn this grid a quarter turn clockwise, without building a second grid. Moving every number straight to its new place is fiddly. Two simple moves do the same job.' },
    { caption: 'First move: **transpose**. Swap each cell with its mirror image across the diagonal that runs from top-left to bottom-right. `m[r][c]` means row `r`, column `c`, counted from 0.' },
    { caption: 'Row 0, column 1 holds 2. Its mirror image, row 1, column 0, holds 4. Swap them.', duration: 5000 },
    { caption: 'Next pair: 3 and 7 change places.', duration: 4500 },
    { caption: 'Last pair: 6 and 8. The inner loop starts at `r + 1`, so each pair is swapped **once**. Starting at 0 would swap every pair twice and undo the work.' },
    { caption: 'The grid is transposed. The old top row, 1 2 3, now runs down the **first** column. We want it in the **last** column.' },
    {
      caption: 'So reverse the row. 1 4 7 becomes **7 4 1**, and the 1 lands on the right.',
      checkpoint: {
        prompt: 'The column 1 2 3 is on the left and should be on the right. What is the second move?',
        options: ['Transpose again', 'Reverse each row', 'Reverse the order of the rows'],
        answer: 1,
        explanation: 'Reversing a row sends its first item to the last place. Transposing again would only undo the first move.',
      },
    },
    { caption: 'Do the same to the other two rows. 2 and 8 trade places, and so do 3 and 9.', duration: 5500 },
    { caption: 'Compare with the start. The top row 1 2 3 has become the right-hand column: a clockwise quarter turn.' },
    { caption: 'In the interview: transpose, then reverse each row. Each of the n × n cells moves a fixed number of times, so it is **O(n²)** time, with no second grid.' },
  ],
  Scene,
});
