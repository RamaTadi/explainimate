'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   grid cells ink · the cell or row being addressed info · visit order badges accent
 *   diagonals success · cost line muted
 */

const N = 4;
const CELL = 102;
const GX = 100; // left edge of the grid
const GY = 250; // top edge of the grid
const cx = (c: number) => GX + c * CELL + CELL / 2;
const cy = (r: number) => GY + r * CELL + CELL / 2;
const val = (r: number, c: number) => r * N + c + 1;

type Mode = 'none' | 'rows' | 'cols' | 'diag' | 'anti';
const ORDER: Record<Mode, [number, number][]> = {
  none: [],
  rows: Array.from({ length: N * N }, (_, k) => [Math.floor(k / N), k % N] as [number, number]),
  cols: Array.from({ length: N * N }, (_, k) => [k % N, Math.floor(k / N)] as [number, number]),
  diag: Array.from({ length: N }, (_, i) => [i, i] as [number, number]),
  anti: Array.from({ length: N }, (_, i) => [i, N - 1 - i] as [number, number]),
};

const CODE: Record<Mode, string> = {
  none: 'grid[1]     # [5, 6, 7, 8]\ngrid[1][2]  # 7',
  rows: 'for r in range(rows):\n    for c in range(cols):\n        visit(grid[r][c])',
  cols: 'for c in range(cols):\n    for r in range(rows):\n        visit(grid[r][c])',
  diag: 'for i in range(n):\n    visit(grid[i][i])\n# r == c',
  anti: 'for i in range(n):\n    visit(grid[i][n-1-i])\n# r + c == n - 1',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const mode = c.pick<Mode>({ 0: 'none', 2: 'rows', 3: 'cols', 4: 'diag', 5: 'anti', 6: 'none' });
  const order = ORDER[mode];
  const onPath = new Set(order.map(([r, cc]) => `${r},${cc}`));
  const diagTone: Tone = 'success';

  const cellTone = (r: number, cc: number): Tone | undefined => {
    if (s === 0 && r === 1 && cc === 2) return 'info';
    if (s === 1 && r === 1) return 'info';
    if ((mode === 'diag' || mode === 'anti') && onPath.has(`${r},${cc}`)) return diagTone;
    return undefined;
  };

  return (
    <>
      <SceneTitle sub="grid[r][c]: row first, then column">Walking a 2D array</SceneTitle>

      {/* column and row indices */}
      {Array.from({ length: N }, (_, i) => (
        <Label key={`c${i}`} x={cx(i)} y={GY - 26} size="xs" mono tone={s === 0 && i === 2 ? 'info' : 'faint'}>
          {`c=${i}`}
        </Label>
      ))}
      {Array.from({ length: N }, (_, i) => (
        <Label key={`r${i}`} x={GX - 20} y={cy(i)} anchor="end" size="xs" mono tone={(s === 0 || s === 1) && i === 1 ? 'info' : 'faint'}>
          {`r=${i}`}
        </Label>
      ))}

      {/* the grid */}
      {Array.from({ length: N * N }, (_, k) => {
        const r = Math.floor(k / N);
        const cc = k % N;
        const tone = cellTone(r, cc);
        const dim = mode !== 'none' && (mode === 'diag' || mode === 'anti') && !onPath.has(`${r},${cc}`);
        return (
          <Box key={k} x={cx(cc)} y={cy(r)} w={CELL - 8} h={CELL - 8} radius={8} label={String(val(r, cc))} mono tone={tone ?? 'muted'} fill={tone ? 'soft' : 'surface'} opacity={dim ? 0.35 : 1} />
        );
      })}

      {/* visit-order badges, appearing one by one */}
      {order.map(([r, cc], k) => (
        <Box key={`${mode}-${r}-${cc}`} x={cx(cc) + 31} y={cy(r) - 31} w={30} h={30} radius={15} tone="accent" fill="solid" label={String(k + 1)} labelSize="xs" delay={0.4 + k * (order.length > 4 ? 0.22 : 0.5)} from="scale" />
      ))}

      <CodeBlock x={540} y={250} w={430} code={CODE[s === 6 ? 'none' : mode]} show={s <= 5} lineH={46} />

      <Label x={540} y={480} anchor="start" size="sm" tone="info" wrap={420} show={s === 1}>
        a 2D array is a list of rows: grid[1] is a whole row
      </Label>
      <Label x={540} y={480} anchor="start" size="sm" tone="accent" wrap={420} show={s === 2} delay={3.8}>
        rows outside: finish a row, then go down
      </Label>
      <Label x={540} y={480} anchor="start" size="sm" tone="accent" wrap={420} show={s === 3} delay={3.8}>
        columns outside: finish a column, then go right
      </Label>
      <Label x={540} y={470} anchor="start" size="sm" tone="success" wrap={420} show={s === 4 || s === 5} delay={2}>
        one loop, n cells: O(n)
      </Label>

      {s >= 6 && (
        <>
          <Label x={765} y={260} size="md" weight={650}>
            Cost
          </Label>
          <Label x={765} y={330} size="sm" tone="accent" wrap={430}>
            row or column walk: every cell once, O(rows x columns)
          </Label>
          <Label x={765} y={420} size="sm" tone="success" wrap={430}>
            a diagonal: n cells, O(n)
          </Label>
          <Label x={765} y={500} size="sm" tone="danger" wrap={430}>
            bug to avoid: grid[c][r] breaks on grids that are not square
          </Label>
        </>
      )}

      <Label x={GX} y={GY + N * CELL + 50} anchor="start" size="xs" tone="faint" show={s >= 2 && s <= 5}>
        circled numbers = visit order
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Walk the grid',
  steps: [
    { caption: 'A **2D array** is a grid of rows and columns. Every cell has a **row** index `r` and a **column** index `c`, both counted from 0. `grid[1][2]` is row 1, column 2: the value 7.', duration: 9500 },
    { caption: 'In Python a 2D array is a **list of rows**. `grid[1]` is the whole row `[5, 6, 7, 8]`; the second index then picks within that row. So the row index always comes first.', duration: 9500 },
    { caption: '**Row by row**: the outer loop runs over rows, the inner loop over columns. The inner index changes fastest, so a whole row finishes before the next one starts.', duration: 10000 },
    {
      caption: '**Column by column**: swap the loops. Columns are now outside, so the walk goes down column 0 first. We still write `grid[r][c]`; only the order changed.',
      checkpoint: {
        prompt: 'Columns in the outer loop, rows in the inner loop. Which value is visited second?',
        options: ['2', '5', '6'],
        answer: 1,
        explanation: 'The inner loop (rows) changes fastest, so after grid[0][0] = 1 comes grid[1][0] = 5: straight down the first column.',
      },
      duration: 10000,
    },
    { caption: 'The **main diagonal** runs top-left to bottom-right: every cell where `r == c`. One loop is enough: `grid[i][i]` gives 1, 6, 11, 16.', duration: 8500 },
    { caption: 'The **other diagonal** runs top-right to bottom-left: every cell where `r + c == n - 1`, so `grid[i][n - 1 - i]` gives 4, 7, 10, 13.', duration: 8500 },
    { caption: 'A full walk touches every cell once: **O(rows x columns)**. A diagonal touches only n cells: O(n). Watch for `grid[c][r]`: it hides on square grids and crashes on others.', duration: 9500 },
    { caption: 'Interview answer: a 2D array is a list of rows, so `grid[r][c]` picks the row first. The outer loop sets the order, rows outside for row by row, columns outside for column by column. Diagonals are `r == c` and `r + c == n - 1`.', duration: 11000 },
  ],
  Scene,
});
