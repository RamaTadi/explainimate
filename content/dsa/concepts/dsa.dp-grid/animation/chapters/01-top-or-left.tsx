'use client';
import { Arrow, Highlight, Label, Matrix, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the cell being filled accent · the two neighbours it reads (top, left) warning
 *   base edges (first row and column) info · the cheapest path success
 */

const G = [
  [1, 3, 1],
  [1, 5, 1],
  [4, 2, 1],
];
const R = 3;
const C = 3;
const DP: number[][] = Array.from({ length: R }, () => Array(C).fill(0));
for (let r = 0; r < R; r++)
  for (let c = 0; c < C; c++) {
    const g = G[r]![c]!;
    if (r === 0 && c === 0) DP[r]![c] = g;
    else if (r === 0) DP[r]![c] = DP[r]![c - 1]! + g;
    else if (c === 0) DP[r]![c] = DP[r - 1]![c]! + g;
    else DP[r]![c] = g + Math.min(DP[r - 1]![c]!, DP[r]![c - 1]!);
  }
// trace back from the bottom-right to the smaller neighbour
const PATH: [number, number][] = [[R - 1, C - 1]];
{
  let r = R - 1;
  let c = C - 1;
  while (r > 0 || c > 0) {
    if (r === 0) c--;
    else if (c === 0) r--;
    else if (DP[r - 1]![c]! <= DP[r]![c - 1]!) r--;
    else c--;
    PATH.push([r, c]);
  }
}
const PATHS: number[][] = Array.from({ length: R }, () => Array(C).fill(1));
for (let r = 1; r < R; r++) for (let c = 1; c < C; c++) PATHS[r]![c] = PATHS[r - 1]![c]! + PATHS[r]![c - 1]!;

const CELL = 100;
const GX = 70;
const DX = 580;
const Y = 250;
const ctr = (x0: number, r: number, c: number): [number, number] => [x0 + c * CELL + CELL / 2, Y + r * CELL + CELL / 2];

// step -> dp cells filled so far ("r,c")
const EDGES = ['0,0', '0,1', '0,2', '1,0', '2,0'];
const FILLED: Record<number, string[]> = { 0: [], 2: ['0,0'], 3: EDGES, 4: [...EDGES, '1,1', '1,2'], 5: [...EDGES, '1,1', '1,2', '2,1', '2,2'] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const filled = c.pick(FILLED);
  const counting = s === 7;
  const dpShown = DP.map((row, r) => row.map((v, cc) => (filled.includes(`${r},${cc}`) ? v : '·')));
  const shownData = counting ? PATHS : dpShown;

  const hl: { r: number; c: number; tone: Tone }[] = [];
  if (s === 2) hl.push({ r: 0, c: 0, tone: 'info' });
  if (s === 3) [[0, 1], [0, 2], [1, 0], [2, 0]].forEach(([r, cc]) => hl.push({ r: r!, c: cc!, tone: 'info' }));
  if (s === 4) hl.push({ r: 0, c: 1, tone: 'warning' }, { r: 1, c: 0, tone: 'warning' }, { r: 1, c: 1, tone: 'accent' });
  if (s === 5) hl.push({ r: 1, c: 2, tone: 'warning' }, { r: 2, c: 1, tone: 'warning' }, { r: 2, c: 2, tone: 'accent' });
  if (s === 6) PATH.forEach(([r, cc]) => hl.push({ r, c: cc, tone: 'success' }));
  if (counting) hl.push({ r: 2, c: 2, tone: 'success' });

  const gridHl: { r: number; c: number; tone: Tone }[] = [];
  if (s === 1) gridHl.push({ r: 0, c: 1, tone: 'warning' }, { r: 1, c: 0, tone: 'warning' }, { r: 1, c: 1, tone: 'accent' });
  if (s === 6) PATH.forEach(([r, cc]) => gridHl.push({ r, c: cc, tone: 'success' }));

  const arrows = (tr: number, tc: number, show: boolean, x0: number) => (
    <>
      <Arrow from={ctr(x0, tr - 1, tc)} to={ctr(x0, tr, tc)} trim={34} tone="warning" show={show} draw />
      <Arrow from={ctr(x0, tr, tc - 1)} to={ctr(x0, tr, tc)} trim={34} tone="warning" show={show} draw delay={0.3} />
    </>
  );

  return (
    <>
      <SceneTitle sub="the last move came from above or from the left">Grid DP</SceneTitle>

      <Matrix data={G} x={GX} y={Y} cell={CELL} label="cost of each cell" brackets={false} highlight={gridHl} />
      <Label x={GX + 150} y={Y + 330} size="sm" tone="muted" show={s === 0}>one route: right, right, down, down</Label>
      <Arrow from={[GX + 50, Y + 75]} to={[GX + 250, Y + 75]} tone="accent" dashed head="none" show={s === 0} draw />
      <Arrow from={[GX + 250, Y + 75]} to={[GX + 250, Y + 282]} tone="accent" dashed show={s === 0} draw delay={0.6} />
      {arrows(1, 1, s === 1, GX)}

      <Matrix data={shownData} x={DX} y={Y} cell={CELL} label={counting ? 'paths[r][c] = number of routes' : 'dp[r][c] = cheapest cost to reach'} brackets={false} highlight={hl} show={s >= 1} />
      {arrows(1, 1, s === 4, DX)}
      {arrows(2, 2, s === 5, DX)}

      <Label x={500} y={630} size="sm" mono tone="accent" show={s === 1}>dp[r][c] = cost + min(top, left)</Label>
      <Label x={500} y={630} size="sm" tone="info" show={s === 2}>dp[0][0] = 1: the start costs its own cell</Label>
      <Label x={500} y={630} size="sm" tone="info" show={s === 3}>first row: only from the left · first column: only from above</Label>
      <Label x={500} y={630} size="sm" mono tone="accent" show={s === 4} delay={0.6}>5 + min(4, 2) = 7 · then 1 + min(5, 7) = 6</Label>
      <Label x={500} y={630} size="sm" mono tone="accent" show={s === 5} delay={0.6}>2 + min(7, 6) = 8 · 1 + min(6, 8) = 7</Label>
      <Label x={500} y={630} size="sm" tone="success" weight={620} show={s === 6}>walk back to the smaller neighbour: 1 → 3 → 1 → 1 → 1 = 7</Label>
      <Label x={500} y={630} size="sm" mono tone="success" show={counting}>paths = top + left · first row and column are 1 · 6 routes</Label>
      <Label x={500} y={630} size="sm" tone="success" weight={620} show={s === 8}>each cell from top and left, row by row: O(rows × cols)</Label>
      <Highlight x={DX + 250} y={Y + 250} w={92} h={92} tone="success" show={s === 5} delay={1.2} />
    </>
  );
}

export default defineChapter({
  title: 'From the top or the left',
  steps: [
    { caption: 'A grid of costs. Walk from the top-left to the bottom-right, moving only **right or down**, and pay every cell you step on. What is the cheapest total?', duration: 9500 },
    { caption: 'Because moves go only right or down, the last move into any cell came from the cell **above** or the cell to the **left**. So `dp[r][c]` = this cell\'s cost + the cheaper of those two.', duration: 12000 },
    { caption: 'Make a second grid, `dp`, the same size. The start costs just its own cell: `dp[0][0] = 1`.', duration: 8000 },
    { caption: 'The edges are **base cases**: the first row can only be reached from the left (1, 4, 5), the first column only from above (1, 2, 6).', duration: 10000 },
    { caption: 'Now the inside, row by row. Cell (1, 1): top is 4, left is 2, so 5 + 2 = **7**. Then (1, 2): 1 + min(5, 7) = 6. Filling row by row means top and left are always ready.', duration: 12500 },
    {
      caption: 'Last row: (2, 1) = 2 + min(7, 6) = 8, and (2, 2) = 1 + min(6, 8) = **7**. The cheapest route costs 7.',
      duration: 11000,
      checkpoint: { prompt: 'dp above the corner is 6 and dp to its left is 8. The corner cell costs 1. What is the cheapest total?', options: ['7', '9', '15'], answer: 0, explanation: 'Come from the cheaper neighbour (6) and pay the corner (1): 6 + 1 = 7.' },
    },
    { caption: 'To get the route itself, start at the corner and keep stepping to the smaller neighbour, above or left. It retraces **1 → 3 → 1 → 1 → 1**.', duration: 10000 },
    { caption: 'Same shape, different rule: to **count** routes instead, add top and left rather than taking the minimum. The first row and column are 1 (one straight route), and a 3 × 3 grid has 6 routes.', duration: 11500 },
    { caption: 'Interview answer: moves are only right or down, so a cell\'s last step came from above or the left. `dp[r][c]` = cost + min(top, left), filled row by row: O(rows × cols) time.', duration: 10000 },
  ],
  Scene,
});
