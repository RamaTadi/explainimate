'use client';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   open cell plain · wall muted (solid) · start info · goal warning
 *   explored cell info (soft) · the heuristic's pull accent · final path success
 */

type Cell = [number, number];
const R = 6;
const C = 8;
const SIZE = 44;
const LX = 60; // left grid: Dijkstra
const RX = 580; // right grid: A*
const GY = 240;
const START: Cell = [3, 1];
const GOAL: Cell = [2, 7];
const isWall = (r: number, c: number) => c === 4 && r >= 1 && r <= 4;
const h = (r: number, c: number) => Math.abs(r - GOAL[0]) + Math.abs(c - GOAL[1]);

/* expansion order and paths, computed by running both searches (see explanation) */
const DIJ_ORDER: Cell[] = [[3, 1], [2, 1], [3, 0], [3, 2], [4, 1], [1, 1], [2, 0], [2, 2], [3, 3], [4, 0], [4, 2], [5, 1], [0, 1], [1, 0], [1, 2], [2, 3], [4, 3], [5, 0], [5, 2], [0, 0], [0, 2], [1, 3], [5, 3], [0, 3], [5, 4], [0, 4], [5, 5], [0, 5], [4, 5], [5, 6], [0, 6], [1, 5], [3, 5], [4, 6], [5, 7], [0, 7], [1, 6], [2, 5], [3, 6], [4, 7], [1, 7], [2, 6], [3, 7], [2, 7]];
const AST_ORDER: Cell[] = [[3, 1], [2, 1], [2, 2], [2, 3], [3, 2], [3, 3], [1, 3], [1, 2], [4, 3], [1, 1], [2, 0], [4, 2], [3, 0], [4, 1], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [1, 7], [2, 7]];
const DIJ_PATH: Cell[] = [[3, 1], [2, 1], [1, 1], [0, 1], [0, 2], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [1, 7], [2, 7]];
const AST_PATH: Cell[] = [[3, 1], [2, 1], [2, 2], [2, 3], [1, 3], [0, 3], [0, 4], [0, 5], [0, 6], [0, 7], [1, 7], [2, 7]];

const at = (x0: number, [r, c]: Cell): Point => [x0 + c * SIZE + SIZE / 2, GY + r * SIZE + SIZE / 2];
const W = C * SIZE;

function Explored({ x0, order, n, prev }: { x0: number; order: Cell[]; n: number; prev: number }) {
  return (
    <>
      {order.slice(0, n).map((cell, i) => {
        const [x, y] = at(x0, cell);
        return <Box key={`e${x0}-${cell[0]}-${cell[1]}`} x={x} y={y} w={SIZE - 6} h={SIZE - 6} radius={6} tone="info" fill="soft" delay={i >= prev ? (i - prev) * 0.08 : 0} />;
      })}
    </>
  );
}

function PathCells({ x0, path, delay }: { x0: number; path: Cell[]; delay: number }) {
  return (
    <>
      {path.slice(1, -1).map((cell, i) => {
        const [x, y] = at(x0, cell);
        return <Box key={`p${x0}-${cell[0]}-${cell[1]}`} x={x} y={y} w={SIZE - 10} h={SIZE - 10} radius={6} tone="success" fill="soft" strokeWidth="bold" delay={delay + i * 0.18} />;
      })}
    </>
  );
}

function Grid({ x0, hvals }: { x0: number; hvals: boolean }) {
  const cells: Cell[] = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) cells.push([r, c]);
  return (
    <>
      {cells.map(([r, c]) => {
        const [x, y] = at(x0, [r, c]);
        const wall = isWall(r, c);
        return <Box key={`g${x0}-${r}-${c}`} x={x} y={y} w={SIZE - 4} h={SIZE - 4} radius={6} tone={wall ? 'muted' : 'faint'} fill={wall ? 'solid' : 'none'} />;
      })}
      {hvals &&
        cells
          .filter(([r, c]) => !isWall(r, c) && !(r === GOAL[0] && c === GOAL[1]) && !(r === START[0] && c === START[1]))
          .map(([r, c]) => {
            const [x, y] = at(x0, [r, c]);
            return <Label key={`h${r}-${c}`} x={x} y={y} size="xs" mono tone="muted" delay={(r + c) * 0.04}>{String(h(r, c))}</Label>;
          })}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dN = c.pick<number>({ 0: 0, 1: 16, 2: 44 });
  const dPrev = c.pick<number>({ 0: 0, 2: 16, 3: 44 });
  const aN = c.pick<number>({ 0: 0, 4: 9, 5: 21 });
  const aPrev = c.pick<number>({ 0: 0, 5: 9, 6: 21 });
  const ends = (x0: number) => (
    <>
      <Box x={at(x0, START)[0]} y={at(x0, START)[1]} w={SIZE - 6} h={SIZE - 6} radius={6} tone="info" fill="solid" label="S" labelSize="sm" />
      <Box x={at(x0, GOAL)[0]} y={at(x0, GOAL)[1]} w={SIZE - 6} h={SIZE - 6} radius={6} tone="warning" fill="solid" label="G" labelSize="sm" />
    </>
  );
  const pathTone: Tone = 'success';

  return (
    <>
      <SceneTitle sub="Dijkstra spreads everywhere; A* leans toward the goal">A* search</SceneTitle>

      <Label x={LX + W / 2} y={200} size="sm" weight={650} tone={s === 7 ? 'accent' : 'ink'}>
        {s >= 7 ? 'A* with h = 0 is Dijkstra' : 'Dijkstra: smallest g first'}
      </Label>
      <Label x={RX + W / 2} y={200} size="sm" weight={650}>{s >= 3 ? 'A*: smallest f = g + h first' : 'A*'}</Label>

      <Grid x0={LX} hvals={false} />
      <Grid x0={RX} hvals={s >= 3 && s <= 4} />
      <Explored x0={LX} order={DIJ_ORDER} n={dN} prev={dPrev} />
      {s >= 5 && <Explored x0={RX} order={AST_ORDER} n={aN} prev={aPrev} />}
      {s === 4 && <Explored x0={RX} order={AST_ORDER} n={aN} prev={aPrev} />}
      {ends(LX)}
      {ends(RX)}

      {/* the heuristic's pull toward the goal */}
      <Arrow from={at(RX, START)} to={at(RX, GOAL)} tone="accent" width="bold" dashed show={s >= 3 && s <= 4} delay={0.6} trim={[26, 26]} />

      {/* the shortest path found by each */}
      {s >= 2 && <PathCells x0={LX} path={DIJ_PATH} delay={s === 2 ? 2.6 : 0} />}
      {s >= 5 && <PathCells x0={RX} path={AST_PATH} delay={s === 5 ? 1.6 : 0} />}
      {s === 2 && <Travel key="dp" path={DIJ_PATH.map((p) => at(LX, p))} tone={pathTone} w={18} h={18} duration={2} delay={2.6} absorb />}
      {s === 5 && <Travel key="ap" path={AST_PATH.map((p) => at(RX, p))} tone={pathTone} w={18} h={18} duration={2} delay={1.6} absorb />}

      <Label x={LX + W / 2} y={540} size="sm" tone="info" show={s >= 1}>{`explored: ${dN} cells`}</Label>
      <Label x={LX + W / 2} y={580} size="sm" tone="success" show={s >= 2} delay={s === 2 ? 2.6 : 0}>path length 11</Label>
      <Label x={RX + W / 2} y={540} size="sm" tone="info" show={s >= 4}>{`explored: ${aN} cells`}</Label>
      <Label x={RX + W / 2} y={580} size="sm" tone="success" show={s >= 5} delay={s === 5 ? 1.6 : 0}>path length 11</Label>

      <Label x={500} y={660} size="sm" tone="accent" wrap={880} show={s === 3} delay={0.3}>
        h = Manhattan distance to G: rows apart + columns apart, ignoring walls
      </Label>
      <Label x={500} y={660} size="sm" tone="muted" wrap={880} show={s === 4} delay={0.3}>
        cells with small g + h go first: the search leans right, hits the wall, slides around it
      </Label>
      <Label x={500} y={660} size="sm" tone="ink" wrap={880} show={s === 6}>
        admissible: h never guesses more than the real distance left, so the shortest path is never skipped
      </Label>
      <Label x={500} y={660} size="sm" tone="ink" wrap={880} show={s === 8}>
        f = g + h · admissible h keeps it shortest · h = 0 gives Dijkstra
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pulled toward the goal',
  steps: [
    { caption: 'Find a shortest path from S to G on a grid. Each move up, down, left or right costs 1, and the filled cells are a wall. Left: Dijkstra. Right: **A-star**, written `A*`.', duration: 9000 },
    { caption: 'Dijkstra always expands the cell with the smallest **g**, the distance from the start so far. It grows a ring around S in every direction, even away from G.', duration: 9000 },
    { caption: 'By the time it reaches G it has explored **all 44** open cells. The path has length 11.', duration: 8500 },
    { caption: 'A-star adds a **heuristic** h: a cheap guess of the distance still left. Here h is the **Manhattan distance**, rows apart plus columns apart, ignoring walls. Each number is that guess.', duration: 10500 },
    { caption: 'A-star orders its heap by **f = g + h**: steps taken plus the guessed steps left. Cells that look closer to G go first, so the search leans toward it, meets the wall, and slides around.', duration: 11000 },
    { caption: 'A-star reaches G after exploring only **21** cells, and its path also has length 11: the same shortest length for half the work.', duration: 9500 },
    { caption: 'Why is it still shortest? The guess never **overestimates**: walls can only make the real trip longer. Such an h is called **admissible**. A guess that is too high could make A-star skip the true best route.', duration: 11000 },
    {
      caption: 'Set h = 0 for every cell: then f = g, and A-star expands exactly what Dijkstra expands. **Dijkstra is A-star with no guess.** A better admissible guess focuses the search more.',
      duration: 10000,
      checkpoint: {
        prompt: 'Suppose the heuristic returns h = 0 for every cell. What does A-star do?',
        options: ['It explores exactly like Dijkstra', 'It finds a longer path', 'It goes straight to G without exploring'],
        answer: 0,
        explanation: 'With h = 0, f = g + 0 = g, so the heap order is Dijkstra\'s order.',
      },
    },
    { caption: 'Interview answer: A-star is Dijkstra ordered by f = g + h, where h estimates the distance to the goal. If h never overestimates, the path is still shortest and far fewer nodes are explored; with h = 0 it is plain Dijkstra.', duration: 11500 },
  ],
  Scene,
});
