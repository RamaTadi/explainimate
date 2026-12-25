'use client';
import { Graph, Label, SceneTitle, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   vertices and edges ink/muted · the vertex or path being discussed accent
 *   neighbours info · a cycle warning · a separate piece success
 */

const POS: Record<string, [number, number]> = {
  A: [170, 330],
  B: [370, 230],
  C: [370, 450],
  D: [570, 340],
  E: [770, 340],
  F: [700, 540],
  G: [860, 540],
};
const EDGES: [string, string, number][] = [
  ['A', 'B', 4],
  ['A', 'C', 1],
  ['B', 'D', 2],
  ['C', 'D', 2],
  ['D', 'E', 3],
];
const PATH = new Set(['A-B', 'B-D', 'D-E']);
const CYCLE = new Set(['A-B', 'B-D', 'C-D', 'A-C']);
const CHEAP = new Set(['A-C', 'C-D']);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;

  const nodeTone = (id: string): Tone | undefined => {
    if (s === 2 && id === 'D') return 'accent';
    if (s === 2 && ['B', 'C', 'E'].includes(id)) return 'info';
    if (s === 3 && ['A', 'B', 'D', 'E'].includes(id)) return 'accent';
    if (s === 4 && ['A', 'B', 'C', 'D'].includes(id)) return 'warning';
    if (s === 4 && ['F', 'G'].includes(id)) return 'success';
    if (s === 6 && (id === 'A' || id === 'E')) return 'accent';
    if (s === 7 && ['A', 'C', 'D'].includes(id)) return 'accent';
    return undefined;
  };
  const ids = s === 4 ? ['A', 'B', 'C', 'D', 'E', 'F', 'G'] : ['A', 'B', 'C', 'D', 'E'];
  const nodes: GraphNode[] = ids.map((id) => ({ id, x: POS[id]![0], y: POS[id]![1], tone: nodeTone(id) }));

  const edgeTone = (key: string): Tone => {
    if (s === 2 && key.includes('D')) return 'info';
    if (s === 3 && PATH.has(key)) return 'accent';
    if (s === 4 && CYCLE.has(key)) return 'warning';
    if (s === 7 && CHEAP.has(key)) return 'accent';
    return 'muted';
  };
  const edges: GraphEdge[] = s >= 1 ? EDGES.map(([a, b, w]) => ({ from: a, to: b, tone: edgeTone(`${a}-${b}`), directed: s === 6, label: s === 7 ? String(w) : undefined })) : [];
  if (s === 4) edges.push({ from: 'F', to: 'G', tone: 'success' });

  return (
    <>
      <SceneTitle sub="vertices joined by edges">What is a graph?</SceneTitle>

      {!card && (
        <>
          <Graph nodes={nodes} edges={edges} r={34} />

          <Label x={170} y={260} size="sm" tone="accent" show={s === 0} delay={0.6}>
            vertex
          </Label>
          <Label x={270} y={250} size="sm" tone="accent" show={s === 1} delay={0.6}>
            edge
          </Label>

          <Label x={60} y={640} anchor="start" size="sm" tone="muted" wrap={880} show={s === 0} delay={1}>
            vertices (also called nodes) are the things: towns, people, web pages
          </Label>
          <Label x={60} y={640} anchor="start" size="sm" tone="muted" wrap={880} show={s === 1} delay={0.8}>
            edges are the connections: roads, friendships, links
          </Label>
          <Label x={60} y={640} anchor="start" size="sm" tone="info" wrap={880} show={s === 2} delay={0.5}>
            neighbours of D: B, C, E · degree of D = 3 edges
          </Label>
          <Label x={60} y={640} anchor="start" size="sm" tone="accent" wrap={880} show={s === 3} delay={0.5}>
            a path: A → B → D → E, walking along edges
          </Label>
          <Label x={60} y={620} anchor="start" size="sm" tone="warning" wrap={560} show={s === 4} delay={0.4}>
            cycle: A → B → D → C → back to A
          </Label>
          <Label x={60} y={680} anchor="start" size="sm" tone="success" wrap={560} show={s === 4} delay={1.4}>
            F and G: a separate piece
          </Label>
          <Label x={60} y={640} anchor="start" size="sm" tone="muted" wrap={880} show={s === 5} delay={0.4}>
            undirected: every edge works both ways, like a friendship
          </Label>
          <Label x={60} y={640} anchor="start" size="sm" tone="accent" wrap={880} show={s === 6} delay={0.8}>
            directed: arrows go one way. A reaches E, but E cannot get back to A
          </Label>
          <Label x={60} y={640} anchor="start" size="sm" tone="accent" wrap={880} show={s === 7} delay={0.8}>
            weighted: A → B → D costs 4 + 2 = 6, A → C → D costs 1 + 2 = 3
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>Graph = vertices + edges</Label>
          <Label x={500} y={320} size="sm" tone="muted" wrap={820}>undirected: both ways · directed: one way (arrows)</Label>
          <Label x={500} y={380} size="sm" tone="accent" wrap={820}>weighted: each edge carries a cost; shortest = smallest total</Label>
          <Label x={500} y={440} size="sm" tone="warning" wrap={820}>unlike a tree: no root, cycles allowed, separate pieces allowed</Label>
          <Label x={500} y={520} size="sm" tone="faint" wrap={820}>cycles are why graph walks must remember where they have been</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Vertices and edges',
  steps: [
    { caption: 'A **graph** is a set of points called **vertices** (or nodes). Here are five: A, B, C, D, E.', duration: 7000 },
    { caption: 'Lines called **edges** join pairs of vertices. On a road map, towns are vertices and roads are edges.', duration: 8000 },
    { caption: 'The **neighbours** of a vertex are the vertices one edge away. D\'s neighbours are B, C and E. Its **degree**, the number of edges touching it, is 3.', duration: 9500 },
    { caption: 'A **path** is a walk along edges from vertex to vertex: A, B, D, E.', duration: 7500 },
    { caption: 'Unlike a tree, a graph may have a **cycle**: A, B, D, C leads back to A. It has no root, and it may fall into **separate pieces**: F and G cannot reach the rest.', duration: 11000 },
    { caption: 'So far every edge is **undirected**: it works both ways. If A is friends with B, B is friends with A.', duration: 8000 },
    {
      caption: 'In a **directed** graph each edge is a one-way arrow, like following someone online. A can reach E along the arrows, but nothing leads from E back to A.',
      duration: 10000,
      checkpoint: {
        prompt: 'Now the edges become one-way arrows: A→B, A→C, B→D, C→D, D→E. Can you get from E back to A?',
        options: ['Yes, along the same edges', 'No, no arrow leaves E', 'Only through C'],
        answer: 1,
        explanation: 'Every arrow points away from A and towards E. E has no outgoing arrow, so it cannot reach anyone.',
      },
    },
    { caption: 'A **weighted** graph puts a number on each edge: a distance, a price, a time. Both routes from A to D use two edges, but A, C, D costs 3 and A, B, D costs 6.', duration: 10500 },
    { caption: 'Interview answer: a graph is vertices joined by edges, undirected or directed, optionally weighted. A tree is a connected graph with no cycles and a root; a general graph can have cycles and separate pieces.', duration: 10500 },
  ],
  Scene,
});
