'use client';
import { Arrow, Box, Cells, CodeBlock, Graph, Label, Matrix, SceneTitle, defineChapter, useLessonClock, type GraphNode, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   graph and stored data ink/muted · the entry being read accent
 *   cells scanned along the way info · costs: cheap success, expensive danger
 */

const POS: [number, number][] = [
  [110, 230],
  [310, 230],
  [210, 380],
  [410, 380],
];
const EDGES: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 2],
  [2, 3],
];
const ADJ = [[1, 2], [0, 2], [0, 1, 3], [2]];
const MAT = [
  [0, 1, 1, 0],
  [1, 0, 1, 0],
  [1, 1, 0, 1],
  [0, 0, 1, 0],
];
const LX = 560; // adjacency list: key column
const LY = 210;
const ROW = 72;
const MX = 150; // matrix
const MY = 480;
const MC = 52;

const CODE = 'graph = {v: [] for v in range(4)}\nfor a, b in edges:\n    graph[a].append(b)\n    graph[b].append(a)';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 7;

  const nodeTone = (v: number): Tone | undefined => {
    if (s === 1 && (v === 0 || v === 1)) return 'accent';
    if (s === 3 && (v === 1 || v === 3)) return 'accent';
    if (s === 4 && v === 2) return 'accent';
    return undefined;
  };
  const nodes: GraphNode[] = POS.map(([x, y], v) => ({ id: String(v), x, y, tone: nodeTone(v), r: 30 }));
  const edges = EDGES.map(([a, b]) => ({ from: String(a), to: String(b), tone: (s === 1 && a === 0 && b === 1) || (s === 4 && (a === 2 || b === 2)) ? ('accent' as Tone) : ('muted' as Tone) }));

  const listHl = (v: number): Record<number, Tone> => {
    if (s === 1 && v === 0) return { 0: 'accent' };
    if (s === 1 && v === 1) return { 0: 'accent' };
    if (s === 3 && v === 1) return { 0: 'info', 1: 'info' };
    if (s === 4 && v === 2) return { 0: 'accent', 1: 'accent', 2: 'accent' };
    return {};
  };
  const matHl = s === 2 ? [{ r: 0, c: 1 }, { r: 1, c: 0 }] : s === 3 ? [{ r: 1, c: 3 }] : [];

  return (
    <>
      <SceneTitle sub="who is next to whom?">Adjacency list vs matrix</SceneTitle>

      {!card && (
        <>
          <Graph nodes={nodes} edges={edges} r={30} />

          {/* adjacency list */}
          <Label x={LX - 30} y={LY - 60} anchor="start" size="sm" tone="muted" show={s >= 1}>
            adjacency list
          </Label>
          {ADJ.map((nb, v) => (
            <g key={`row${v}`}>
              <Box x={LX} y={LY + v * ROW} w={56} h={56} label={String(v)} mono labelSize="sm" tone={s === 3 && v === 1 ? 'info' : s === 4 && v === 2 ? 'accent' : 'ink'} show={s >= 1} delay={0.3 + v * 0.3} />
              <Arrow from={[LX + 30, LY + v * ROW]} to={[LX + 70, LY + v * ROW]} tone="faint" show={s >= 1} delay={0.4 + v * 0.3} />
              <Cells values={nb} x={LX + 80} y={LY + v * ROW} cell={52} indices={false} highlight={listHl(v)} show={s >= 1} delay={0.5 + v * 0.3} />
            </g>
          ))}

          <CodeBlock x={40} y={480} w={520} lineH={36} code={CODE} highlight={[3, 4]} show={s === 1} delay={1.6} />

          {/* adjacency matrix */}
          <Matrix data={MAT} x={MX} y={MY} cell={MC} highlight={matHl} rowHighlight={s === 4 ? { 2: 'info' } : {}} show={s >= 2} />
          {[0, 1, 2, 3].map((i) => (
            <g key={`ix${i}`}>
              <Label x={MX + i * MC + MC / 2} y={MY - 20} size="xs" mono tone="faint" show={s >= 2}>
                {String(i)}
              </Label>
              <Label x={MX - 22} y={MY + i * MC + MC / 2} size="xs" mono tone="faint" show={s >= 2}>
                {String(i)}
              </Label>
            </g>
          ))}
          <Label x={MX + 2 * MC} y={MY + 4 * MC + 34} size="sm" tone="muted" show={s >= 2}>
            adjacency matrix
          </Label>

          {/* the comparison panel */}
          <Label x={440} y={560} anchor="start" size="sm" tone="muted" wrap={520} show={s === 2} delay={0.6}>
            m[i][j] = 1 when an edge joins i and j; mirror image across the diagonal
          </Label>
          <Label x={440} y={540} anchor="start" size="sm" tone="success" wrap={520} show={s === 3} delay={0.5}>
            matrix: read m[1][3] = 0, one cell: O(1)
          </Label>
          <Label x={440} y={620} anchor="start" size="sm" tone="danger" wrap={520} show={s === 3} delay={1.5}>
            list: scan 1&apos;s neighbours [0, 2]: O(degree)
          </Label>
          <Label x={440} y={540} anchor="start" size="sm" tone="success" wrap={520} show={s === 4} delay={0.5}>
            list: read [0, 1, 3] directly: O(degree)
          </Label>
          <Label x={440} y={620} anchor="start" size="sm" tone="danger" wrap={520} show={s === 4} delay={1.5}>
            matrix: scan all of row 2: O(V)
          </Label>
          <Label x={440} y={540} anchor="start" size="sm" tone="success" wrap={520} show={s >= 5} delay={0.3}>
            list: V + 2E entries, O(V + E)
          </Label>
          <Label x={440} y={600} anchor="start" size="sm" tone="danger" wrap={520} show={s >= 5} delay={1}>
            matrix: V x V cells, O(V²)
          </Label>
          <Label x={440} y={670} anchor="start" size="sm" tone="ink" wrap={520} show={s === 5} delay={2}>
            illustrative: 1,000,000 junctions → 10¹² matrix cells, almost all 0
          </Label>
          <Label x={440} y={670} anchor="start" size="sm" tone="accent" wrap={520} show={s === 6} delay={0.3}>
            sparse (few edges each) → list · dense or tiny → matrix
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>Default: adjacency list</Label>
          <Label x={500} y={320} size="sm" tone="success" wrap={820}>list: O(V + E) space, neighbours in O(degree)</Label>
          <Label x={500} y={380} size="sm" tone="danger" wrap={820}>matrix: O(V²) space, neighbours in O(V)</Label>
          <Label x={500} y={440} size="sm" tone="accent" wrap={820}>matrix wins only for edge checks in O(1), on small or dense graphs</Label>
          <Label x={500} y={520} size="sm" tone="faint" wrap={820}>undirected edges are stored at both ends</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Two ways to store a graph',
  steps: [
    { caption: 'A graph with 4 vertices and 4 edges. To run any algorithm on it, the computer must answer one question fast: **who is next to whom?**', duration: 8000 },
    { caption: 'An **adjacency list** gives each vertex a list of its neighbours: a dictionary from vertex to list. An undirected edge such as 0-1 is stored at **both ends**: 1 in 0\'s list, 0 in 1\'s list.', duration: 11500 },
    { caption: 'An **adjacency matrix** is a V x V grid, V being the number of vertices. Cell `m[i][j]` is 1 when an edge joins i and j. Undirected edges make it a mirror image: `m[0][1]` and `m[1][0]` are both 1.', duration: 11500 },
    { caption: '"Is there an edge between 1 and 3?" The matrix reads one cell, `m[1][3]` = 0: **O(1)**. The list must scan 1\'s neighbours: O(degree), the number of edges at that vertex.', duration: 11000 },
    { caption: '"Visit every neighbour of 2", which nearly every graph algorithm does. The list hands over exactly [0, 1, 3]. The matrix must scan the whole row, **O(V)**, even for a vertex with one neighbour.', duration: 11000 },
    {
      caption: 'Space: the list holds one entry per vertex plus two per edge, **O(V + E)**. The matrix always holds **V²** cells. For a million road junctions that is a trillion cells, almost all 0.',
      duration: 11500,
      checkpoint: {
        prompt: 'Illustrative: a road map with 1,000,000 junctions and about 3 roads at each. Roughly how many cells would its adjacency matrix need?',
        options: ['About 3 million', 'About 1 million', 'About 1 trillion (10¹²)'],
        answer: 2,
        explanation: 'A matrix is V x V whatever the number of edges: 10⁶ x 10⁶ = 10¹² cells, almost all 0. The list needs only a few million entries.',
      },
    },
    { caption: 'Most real graphs are **sparse**: each vertex has few edges compared with V. So the adjacency list is the default. Pick the matrix for small or **dense** graphs, where almost every pair is connected.', duration: 10000 },
    { caption: 'Interview answer: an adjacency list maps each vertex to its neighbours, O(V + E) space and fast neighbour loops, best for sparse graphs. A matrix gives O(1) edge checks but costs O(V²) space and O(V) per neighbour scan.', duration: 11000 },
  ],
  Scene,
});
