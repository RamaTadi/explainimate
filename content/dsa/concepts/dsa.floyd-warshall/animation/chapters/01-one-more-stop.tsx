'use client';
import { Graph, Label, Matrix, SceneTitle, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes and matrix plain · the allowed stop k (its row and column) info
 *   entries improved this round accent · finished table success
 */

const N = ['A', 'B', 'C', 'D'];
const POS: Record<string, [number, number]> = { A: [130, 250], B: [400, 250], C: [400, 520], D: [130, 520] };
const EDGES: [string, string, number][] = [['A', 'B', 3], ['B', 'A', 8], ['A', 'D', 7], ['D', 'A', 2], ['B', 'C', 2], ['C', 'D', 1], ['C', 'A', 5]];
const I = '∞';

/* the matrix after each round, computed by running the algorithm (see explanation) */
const T: string[][][] = [
  [['0', '3', I, '7'], ['8', '0', '2', I], ['5', I, '0', '1'], ['2', I, I, '0']],
  [['0', '3', I, '7'], ['8', '0', '2', '15'], ['5', '8', '0', '1'], ['2', '5', I, '0']],
  [['0', '3', '5', '7'], ['8', '0', '2', '15'], ['5', '8', '0', '1'], ['2', '5', '7', '0']],
  [['0', '3', '5', '6'], ['7', '0', '2', '3'], ['5', '8', '0', '1'], ['2', '5', '7', '0']],
  [['0', '3', '5', '6'], ['5', '0', '2', '3'], ['3', '6', '0', '1'], ['2', '5', '7', '0']],
];
/* cells that improved in round k (row, col) */
const CHANGED: [number, number][][] = [[], [[1, 3], [2, 1], [3, 1]], [[0, 2], [3, 2]], [[0, 3], [1, 0], [1, 3]], [[1, 0], [2, 0], [2, 1]]];
/* one worked example per round: the two halves through k */
const EXAMPLE: (string | null)[] = [null, 'D → A → B = 2 + 3 = 5', 'A → B → C = 3 + 2 = 5', 'A → C → D = 5 + 1 = 6', 'C → D → A = 1 + 2 = 3'];
const PATH: [string, string][][] = [[], [['D', 'A'], ['A', 'B']], [['A', 'B'], ['B', 'C']], [['A', 'B'], ['B', 'C'], ['C', 'D']], [['C', 'D'], ['D', 'A']]];

const MX = 590;
const MY = 220;
const CELL = 80;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  // round shown: step 1 = start table, steps 2..5 = after k = A..D, 6+ = final
  const round = c.pick<number>({ 0: 0, 2: 1, 3: 2, 4: 3, 5: 4 });
  const k = s >= 2 && s <= 5 ? round - 1 : -1;
  const kId = k >= 0 ? N[k] : undefined;
  const done = s >= 6;
  const hl = (s >= 2 && s <= 5 ? CHANGED[round] ?? [] : []).map(([r, col]) => ({ r, c: col, tone: 'accent' as Tone }));
  const kTone: Record<number, Tone> = k >= 0 ? { [k]: 'info' } : {};
  const path = s >= 2 && s <= 5 ? PATH[round] ?? [] : [];

  const nodes: GraphNode[] = N.map((id) => ({ id, x: POS[id]![0], y: POS[id]![1], tone: id === kId ? 'info' : done ? 'success' : undefined }));
  const edges: GraphEdge[] = EDGES.map(([a, b, w]) => {
    const on = path.some(([x, y]) => x === a && y === b);
    const twin = EDGES.some(([x, y]) => x === b && y === a);
    return { from: a, to: b, label: String(w), directed: true, tone: on ? 'accent' : 'muted', bend: twin ? 0.4 : 0 };
  });

  return (
    <>
      <SceneTitle sub="for each node k: is going through k shorter?">Floyd-Warshall: all-pairs shortest paths</SceneTitle>

      <Graph nodes={nodes} edges={edges} r={32} directed />

      {/* the distance matrix with row (from) and column (to) names */}
      <Label x={MX + 2 * CELL} y={MY - 52} size="sm" tone="muted" show={s >= 1}>to</Label>
      <Label x={MX - 64} y={MY + 2 * CELL} size="sm" tone="muted" show={s >= 1}>from</Label>
      {N.map((id, i) => (
        <g key={`h${id}`}>
          <Label x={MX + i * CELL + CELL / 2} y={MY - 20} size="sm" mono weight={650} tone={i === k ? 'info' : 'muted'} show={s >= 1}>{id}</Label>
          <Label x={MX - 20} y={MY + i * CELL + CELL / 2} size="sm" mono weight={650} tone={i === k ? 'info' : 'muted'} show={s >= 1}>{id}</Label>
        </g>
      ))}
      <Matrix data={T[round] ?? []} x={MX} y={MY} cell={CELL} highlight={hl} rowHighlight={done ? {} : kTone} colHighlight={done ? {} : kTone} show={s >= 1} />

      <Label x={MX + 2 * CELL} y={MY + 4 * CELL + 50} size="sm" tone="info" show={kId !== undefined}>
        {`k = ${kId ?? ''}: stops at ${N.slice(0, k + 1).join(', ')} allowed`}
      </Label>
      <Label x={MX + 2 * CELL} y={MY + 4 * CELL + 100} size="sm" mono tone="accent" show={!!EXAMPLE[round] && s >= 2 && s <= 5} delay={0.6}>
        {EXAMPLE[round] ?? ''}
      </Label>

      <Label x={500} y={690} size="sm" mono tone="ink" show={s >= 2 && s <= 5}>
        d[i][j] = min(d[i][j], d[i][k] + d[k][j])
      </Label>
      <Label x={MX + 2 * CELL} y={MY + 4 * CELL + 50} size="sm" tone="success" show={done}>
        every entry is now a shortest distance
      </Label>
      <Label x={MX + 2 * CELL} y={MY + 4 * CELL + 110} size="sm" tone="ink" wrap={420} show={s === 7} delay={0.4}>
        three nested loops: O(V³) time, O(V²) space
      </Label>
      <Label x={280} y={660} size="sm" tone="muted" wrap={460} show={s === 0} delay={0.4}>
        we want a table of distances from every node to every node
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Allow one more stop',
  steps: [
    { caption: 'Sometimes you need the shortest distance between **every pair** of nodes, like a table of driving distances between all cities. **Floyd-Warshall** fills that table directly.', duration: 9000 },
    { caption: 'Start with only direct edges: row = from, column = to. The entry is the edge weight, 0 on the diagonal, and **infinity** where there is no direct edge.', duration: 9500 },
    { caption: 'Now allow node **A** as a stop on the way. For every pair i, j ask: is i → A → j shorter than what we have? D → B was infinity; D → A → B costs 2 + 3 = **5**. Three entries improve.', duration: 12000 },
    {
      caption: 'Allow **B** as well. A → C was infinity, and A → B → C = 3 + 2 = **5**. D → C also improves to 7.',
      duration: 10000,
      checkpoint: {
        prompt: 'Now B may be used as a stop. d[A][C] is infinity, d[A][B] = 3 and d[B][C] = 2. What does d[A][C] become?',
        options: ['Still infinity: there is no edge A → C', '5, through B', '2, the edge B → C'],
        answer: 1,
        explanation: 'The rule is d[A][C] = min(d[A][C], d[A][B] + d[B][C]) = min(∞, 3 + 2) = 5.',
      },
    },
    { caption: 'Allow **C**. A → D drops from 7 to 6 by reusing the entry we just made: d[A][C] + d[C][D] = 5 + 1. Each round builds on the whole table from the round before.', duration: 11000 },
    { caption: 'Allow **D**, the last node. C → A becomes 1 + 2 = 3, and B → A becomes 3 + 2 = 5 through B → C → D → A.', duration: 9500 },
    { caption: 'After the last k, every entry is a shortest distance. The order of the loops matters: **k must be the outer loop**, so the two halves i → k and k → j are already solved when a round uses them.', duration: 11500 },
    { caption: 'Interview answer: Floyd-Warshall gives all-pairs shortest paths with d[i][j] = min(d[i][j], d[i][k] + d[k][j]), k outermost. O(V³) time, O(V²) space; negative edges are fine, and a negative number on the diagonal means a negative cycle.', duration: 12500 },
  ],
  Scene,
});
