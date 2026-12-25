'use client';
import { Arrow, Box, CodeBlock, Counter, Highlight, Label, SceneTitle, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   land ink · water faint · the cell being looked at accent
 *   island 1 info · island 2 success · island 3 warning · off-grid moves danger
 */

const GRID = [
  [1, 1, 0, 0, 0],
  [1, 0, 0, 1, 1],
  [1, 0, 1, 0, 0],
];
const ROWS = 3;
const COLS = 5;
const GX = 60;
const GY = 210;
const CELL = 96;
const cx = (c: number) => GX + c * CELL + CELL / 2;
const cy = (r: number) => GY + r * CELL + CELL / 2;
const at = (r: number, c: number): Point => [cx(c), cy(r)];

// flood-fill order of each island (DFS: down, up, right, left)
const ISLANDS: [number, number][][] = [
  [
    [0, 0],
    [1, 0],
    [2, 0],
    [0, 1],
  ],
  [
    [1, 3],
    [1, 4],
  ],
  [[2, 2]],
];
const ISLAND_TONE: Tone[] = ['info', 'success', 'warning'];
const CODE = 'for r in range(rows):\n    for c in range(cols):\n        if grid[r][c] == 1:\n            count += 1\n            sink(r, c)';

interface State {
  painted: number; // islands flooded so far
  scan?: [number, number];
  count: number;
}
const STATES: Record<number, State> = {
  0: { painted: 0, count: 0 },
  1: { painted: 0, count: 0 },
  2: { painted: 0, count: 0 },
  3: { painted: 1, scan: [0, 0], count: 1 },
  4: { painted: 2, scan: [1, 3], count: 2 },
  5: { painted: 3, scan: [2, 2], count: 3 },
  6: { painted: 3, count: 3 },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 7;
  const st = c.pick(STATES);

  const paint = new Map<string, { tone: Tone; order: number; island: number }>();
  ISLANDS.slice(0, st.painted).forEach((cells, k) => cells.forEach(([r, cc], i) => paint.set(`${r},${cc}`, { tone: ISLAND_TONE[k]!, order: i, island: k })));

  const ARMS: [Point, Point, boolean][] =
    s === 1
      ? [
          [at(1, 2), at(0, 2), true],
          [at(1, 2), at(2, 2), true],
          [at(1, 2), at(1, 1), true],
          [at(1, 2), at(1, 3), true],
        ]
      : s === 2
        ? [
            [at(0, 0), at(1, 0), true],
            [at(0, 0), at(0, 1), true],
            [at(0, 0), [cx(0), GY - 70], false],
            [at(0, 0), [GX - 50, cy(0)], false],
          ]
        : [];

  return (
    <>
      <SceneTitle sub="each cell is a vertex with up to four neighbours">Grids as graphs</SceneTitle>

      {!card && (
        <>
          {/* indices */}
          {Array.from({ length: COLS }, (_, i) => (
            <Label key={`c${i}`} x={cx(i)} y={GY - 22} size="xs" mono tone="faint" show={s !== 2}>
              {`c=${i}`}
            </Label>
          ))}
          {Array.from({ length: ROWS }, (_, i) => (
            <Label key={`r${i}`} x={GX - 14} y={cy(i)} anchor="end" size="xs" mono tone="faint" show={s !== 2}>
              {`r=${i}`}
            </Label>
          ))}

          {/* the grid */}
          {GRID.flatMap((row, r) =>
            row.map((v, cc) => {
              const p = paint.get(`${r},${cc}`);
              const fresh = p && p.island === st.painted - 1 && s >= 3 && s <= 5;
              const focus = (s === 1 && r === 1 && cc === 2) || (s === 2 && r === 0 && cc === 0);
              const tone: Tone = focus ? 'accent' : p ? p.tone : v === 1 ? 'ink' : 'faint';
              return (
                <Box key={`${r}-${cc}`} x={cx(cc)} y={cy(r)} w={CELL - 8} h={CELL - 8} radius={8} label={String(v)} mono tone={tone} fill={p || focus ? 'soft' : v === 1 ? 'surface' : 'none'} delay={fresh ? 0.6 + p.order * 0.55 : 0} />
              );
            }),
          )}

          {/* neighbour arms */}
          {ARMS.map(([a, b, ok], k) => (
            <Arrow key={`arm${s}${k}`} from={a} to={b} trim={[26, 30]} tone={ok ? 'accent' : 'danger'} dashed={!ok} width="bold" delay={0.3 + k * 0.25} />
          ))}
          <Label x={GX - 30} y={GY - 70} anchor="start" size="sm" tone="danger" show={s === 2} delay={1.4}>
            off the grid
          </Label>

          {/* the scan position */}
          {st.scan && <Highlight x={cx(st.scan[1])} y={cy(st.scan[0])} w={CELL + 6} h={CELL + 6} tone="accent" />}
          {s === 5 && <Arrow from={at(2, 2)} to={at(1, 3)} trim={[30, 30]} tone="warning" dashed delay={1.6} />}

          <Counter x={790} y={250} value={st.count} size="xl" tone="accent" label="islands" show={s >= 3} />
          <CodeBlock x={575} y={340} w={415} lineH={30} size="xs" code={CODE} highlight={st.scan ? [3, 4, 5] : []} focus={!!st.scan} show={s >= 3 && s <= 5} />

          <Label x={60} y={560} anchor="start" size="sm" tone="muted" wrap={880} show={s === 0} delay={0.6}>
            1 = land, 0 = water · island = land joined up, down, left or right
          </Label>
          <Label x={60} y={560} anchor="start" size="sm" tone="accent" wrap={880} show={s === 1} delay={1.2}>
            {'neighbours of (r, c): (r ± 1, c) and (r, c ± 1)'}
          </Label>
          <Label x={60} y={610} anchor="start" size="sm" tone="muted" wrap={880} show={s === 1} delay={1.8}>
            computed on the fly: no adjacency list needed
          </Label>
          <Label x={60} y={560} anchor="start" size="sm" mono tone="danger" wrap={880} show={s === 2} delay={1}>
            check 0 &lt;= r &lt; rows and 0 &lt;= c &lt; cols first
          </Label>
          <Label x={60} y={560} anchor="start" size="sm" tone="info" wrap={880} show={s === 3} delay={0.4}>
            flood fill from (0, 0) marks the whole island: 4 cells
          </Label>
          <Label x={60} y={560} anchor="start" size="sm" tone="success" wrap={880} show={s === 4} delay={0.4}>
            the scan skips marked cells and water, then finds (1, 3)
          </Label>
          <Label x={60} y={560} anchor="start" size="sm" tone="warning" wrap={880} show={s === 5} delay={1.8}>
            touching only at a corner is not a connection
          </Label>
          <Label x={60} y={560} anchor="start" size="sm" tone="ink" wrap={880} show={s === 6}>
            every cell marked once, four neighbours each: O(rows x cols)
          </Label>
          <Label x={60} y={615} anchor="start" size="sm" tone="muted" wrap={880} show={s === 6} delay={0.8}>
            mark by sinking land to 0, or keep a seen set of (r, c)
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>Grid = graph</Label>
          <Label x={500} y={320} size="sm" tone="accent" wrap={820}>cell = vertex · edges to up, down, left, right</Label>
          <Label x={500} y={380} size="sm" tone="danger" wrap={820}>bounds-check every neighbour</Label>
          <Label x={500} y={440} size="sm" tone="info" wrap={820}>each unvisited land cell starts a new island; flood fill marks the rest</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={820}>O(rows x cols) · BFS avoids deep recursion on huge grids</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Cells are vertices',
  steps: [
    { caption: 'A grid of land (1) and water (0). An **island** is a group of land cells joined up, down, left or right. How many islands are there?', duration: 8500 },
    { caption: 'Treat the grid as a **graph**: each cell is a vertex, and its edges go to the four cells directly up, down, left and right. You never build an adjacency list; you work out the neighbours when you need them.', duration: 11500 },
    { caption: 'Border cells have fewer neighbours. From (0, 0), "up" and "left" fall off the grid, so every move needs a **bounds check** before you look at the cell.', duration: 9500 },
    { caption: 'Scan row by row. (0, 0) is land nobody has visited: islands = 1. Now **flood fill**: a DFS from (0, 0) spreads to every connected land cell and marks it, here 4 cells.', duration: 11500 },
    { caption: 'The scan moves on, skipping marked cells and water, until (1, 3): unvisited land, so islands = 2. Flood fill marks (1, 3) and (1, 4).', duration: 10000 },
    {
      caption: 'The scan reaches (2, 2). It touches island 2 only at a **corner**, and diagonals are not neighbours, so it is a new island: **3**.',
      duration: 10000,
      checkpoint: {
        prompt: 'The scan reaches land at (2, 2). It touches (1, 3) of island 2 only diagonally, at a corner. What happens?',
        options: ['It joins island 2', 'It starts island 3', 'It is skipped as water'],
        answer: 1,
        explanation: 'Only up, down, left and right are edges. No marked island reached (2, 2), so it starts a new one: islands = 3.',
      },
    },
    { caption: 'This is **connected components** on a grid. Each cell is marked once and checks four neighbours: **O(rows x cols)**. Mark by sinking land to 0, or keep a `seen` set of (r, c) pairs.', duration: 11000 },
    { caption: 'Interview answer: treat each cell as a vertex with up to four bounds-checked neighbours. Scan the grid; each unvisited land cell starts a new island and a DFS or BFS flood fill marks the rest. O(rows x cols).', duration: 10500 },
  ],
  Scene,
});
