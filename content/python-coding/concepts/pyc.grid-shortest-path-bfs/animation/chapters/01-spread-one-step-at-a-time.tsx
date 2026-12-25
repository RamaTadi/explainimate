'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: newest ring accent · reached earlier info · shortest path success · longer route and blocked cells danger · walls muted
 */

const CODE = 'def shortest_path(grid, start, goal):\n    dist = {start: 0}\n    queue = deque([start])\n    while queue:\n        cell = queue.popleft()\n        for nxt in neighbours(grid, cell):\n            if nxt not in dist:\n                dist[nxt] = dist[cell] + 1\n                queue.append(nxt)\n    return dist.get(goal, -1)';
const GRID = ['S....', '.###.', '...#G', '##.#.', '##...'];
type RC = [number, number];
const DIRS: RC[] = [[1, 0], [-1, 0], [0, 1], [0, -1]];
/** The same search as the code; returns cells in the order they were reached. */
function bfs(blocked: string[] = []): [string, number][] {
  const dist = new Map<string, number>([['0,0', 0]]);
  const queue: RC[] = [[0, 0]];
  while (queue.length) {
    const [r, c] = queue.shift()!;
    for (const [dr, dc] of DIRS) {
      const k = `${r + dr},${c + dc}`;
      const ch = GRID[r + dr]?.[c + dc];
      if (!ch || ch === '#' || blocked.includes(k) || dist.has(k)) continue;
      dist.set(k, dist.get(`${r},${c}`)! + 1);
      queue.push([r + dr, c + dc]);
    }
  }
  return [...dist];
}
const EXTRA = ['0,3', '3,2'];
const OPEN = bfs();
const SHUT = bfs(EXTRA);
const SHORT: RC[] = [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4], [1, 4], [2, 4]];
const LONG: RC[] = [[0, 0], [1, 0], [2, 0], [2, 1], [2, 2], [3, 2], [4, 2], [4, 3], [4, 4], [3, 4], [2, 4]];
const U = 54;
const GX = 735;
const GY = 165;
const xy = ([r, c]: RC): [number, number] => [GX + c * U, GY + r * U];
const qx = (i: number) => 135 + i * 125;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const shut = s === 8;
  /** Rings (step counts) reached so far. */
  const ring = c.pick({ 0: -1, 1: 0, 2: 1, 3: 2, 4: 4, 5: 6, 6: 8 });
  const prev = c.pick({ 0: -1, 2: 0, 3: 1, 4: 2, 5: 4, 6: 8 });
  const reached = new Map((shut ? SHUT : OPEN).filter(([, d]) => d <= ring));
  const max = Math.max(...reached.values());
  const queue = s >= 1 && s <= 5 ? [...reached].filter(([, d]) => d === max).map(([k]) => k) : [];
  const route = s === 6 || s >= 9 ? SHORT : s === 7 ? LONG : [];
  const routeTone: Tone = s === 7 ? 'danger' : 'success';
  const onRoute = (r: number, k: number) => route.some(([a, b]) => a === r && b === k);

  return (
    <>
      <SceneTitle sub="up, down, left, right: one cell per step">Fewest steps through a grid</SceneTitle>
      <CodeBlock x={30} y={125} w={668} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2, 3], 2: [5, 6, 7, 8, 9], 6: [10], 7: [], 8: [10], 9: [] })} highlightTone={shut ? 'danger' : 'accent'} />

      {GRID.map((row, r) => row.split('').map((ch, k) => {
        const key = `${r},${k}`;
        const added = shut && EXTRA.includes(key);
        const wall = ch === '#' || added;
        // The longer route is numbered along its own steps, 0 to 10.
        const along = s === 7 ? LONG.findIndex(([a, b]) => a === r && b === k) : -1;
        const d = along >= 0 ? along : reached.get(key);
        const fresh = d !== undefined && c.during(1, 5) && d > prev;
        const tone: Tone = added ? 'danger' : wall ? 'muted' : onRoute(r, k) ? routeTone : fresh ? 'accent' : d !== undefined ? 'info' : 'muted';
        const delay = fresh && s >= 2 ? 0.5 + ((d ?? 0) - prev - 1) * 1.2 : 0;
        const [x, y] = xy([r, k]);
        return (
          <g key={key}>
            <Box x={x} y={y} w={U - 5} h={U - 5} radius={6} tone={wall ? tone : 'faint'} fill={wall ? 'solid' : 'surface'} strokeWidth="hair" />
            <Box x={x} y={y} w={U - 5} h={U - 5} radius={6} tone={tone} fill="soft" label={String(d ?? '')} labelSize="sm" mono show={!wall && d !== undefined} delay={delay} />
            <Label x={x} y={y} size="sm" weight={700} tone={ch === 'G' ? 'success' : 'ink'} show={(ch === 'S' || ch === 'G') && d === undefined}>{ch}</Label>
          </g>
        );
      }))}
      {route.length > 0 && (
        <g key={`route${s}`}>
          {route.slice(1).map((p, i) => <Arrow key={i} from={xy(route[i]!)} to={xy(p)} trim={[17, 17]} tone={routeTone} width="bold" delay={s === 9 ? 0 : 0.3 + i * 0.15} />)}
        </g>
      )}
      <Label x={GX - 25} y={450} anchor="start" size="sm" tone="faint">S = start, G = goal</Label>

      <Label x={72} y={513} anchor="start" size="sm" mono tone="muted" show={c.during(1, 5)}>queue: cells waiting, as (row, column)</Label>
      {queue.map((k, i) => (
        <Box key={k} x={qx(i)} y={565} w={112} h={52} label={`(${k.replace(',', ', ')})`} labelSize="sm" mono tone="accent" fill="soft" delay={s === 1 ? 0.3 : 0.9 + (ring - prev - 1) * 1.2} />
      ))}
      <Label key={`n${s}`} x={72} y={650} anchor="start" size="sm" weight={650} tone={s === 6 || s === 9 ? 'success' : c.during(7, 8) ? 'danger' : 'muted'} wrap={860} show={s >= 1} delay={0.6}>
        {c.pick({ 1: 'the start is 0 steps away', 2: 'one step from the start: two cells', 3: 'the next ring: 1 + 1 = 2', 4: 'two fronts, one at the top and one going down', 5: 'the top front reaches the goal at 6', 6: 'dist[goal] = 6', 7: 'going deep first could return this route: 10 steps', 8: 'the goal is not in dist: return -1', 9: 'first arrival = fewest steps, O(rows × columns)' })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the shortest path through a grid with walls',
  steps: [
    { caption: 'Walk from S to G. Filled cells are walls. There is a way along the top and a way around the bottom. What is the **fewest** number of steps?' },
    { caption: 'Use **breadth-first search**: spread out from the start in all directions at once. `dist` stores the steps to each cell, and the **queue** holds cells still to look at.', duration: 9500 },
    { caption: 'Take the start out of the queue. Its two open neighbours are not in `dist` yet, so they get 0 + 1 = **1** and join the queue.', duration: 8000 },
    { caption: 'Each of them reaches one new cell, at 2 steps. The start is a neighbour too, but it is already in `dist`, so it is skipped.', duration: 8000 },
    { caption: 'A queue is **first in, first out**, so all cells at distance 3 are handled before any cell at distance 4. Both fronts move at the same pace.', duration: 9000 },
    {
      caption: 'At step 6 the top front arrives at the goal. The bottom front is still on its way.',
      duration: 8000,
      checkpoint: {
        prompt: 'The top front reaches the goal after 6 steps. Can the bottom front still find a shorter way?',
        options: ['Yes, we must wait for it', 'No, it has also used 6 steps and is not there yet'],
        answer: 1,
        explanation: 'All fronts advance one step at a time, so whoever arrives first took the fewest steps.',
      },
    },
    { caption: 'Every reachable cell now has its distance. The goal\'s is **6**. You may also stop as soon as the goal is reached.', duration: 7500 },
    { caption: 'A trap is **depth-first search**, which follows one route to its end. It might go around the bottom first and report 10 steps.', duration: 8500 },
    { caption: 'With two more walls, both ways are closed. The search runs out of cells, the goal never enters `dist`, and `get` returns **-1**.', duration: 8500 },
    { caption: 'In the interview: breadth-first search, because every step costs the same. The **first arrival** at a cell uses the fewest steps, and each cell enters the queue once.' },
  ],
  Scene,
});
