'use client';
import { Cells, Graph, Label, SceneTitle, Travel, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   unseen node plain · tentative distance info · settled (final) success
 *   node being popped / edge being relaxed accent · stale heap entry danger
 */

const POS: Record<string, [number, number]> = { S: [520, 400], A: [690, 240], B: [690, 560], C: [860, 400], D: [940, 610] };
const EDGES: [string, string, number][] = [['S', 'A', 4], ['S', 'B', 1], ['B', 'A', 2], ['A', 'C', 1], ['B', 'C', 5], ['C', 'D', 3]];
const BADGE: Record<string, [number, number]> = { S: [520, 330], A: [690, 170], B: [690, 630], C: [950, 400], D: [940, 680] };
const INF = '∞';

interface Frame {
  dist: Record<string, string>;
  settled: string[];
  cur?: string;
  relax?: [string, string, string][]; // from, to, new distance
  heap: string[];
  stale?: boolean;
  tree?: string[];
}
const F: Record<number, Frame> = {
  0: { dist: { S: '0', A: INF, B: INF, C: INF, D: INF }, settled: [], heap: [] },
  1: { dist: { S: '0', A: INF, B: INF, C: INF, D: INF }, settled: [], heap: ['(0, S)'] },
  2: { dist: { S: '0', A: '4', B: '1', C: INF, D: INF }, settled: ['S'], cur: 'S', relax: [['S', 'A', '4'], ['S', 'B', '1']], heap: ['(1, B)', '(4, A)'] },
  3: { dist: { S: '0', A: '3', B: '1', C: '6', D: INF }, settled: ['S', 'B'], cur: 'B', relax: [['B', 'A', '3'], ['B', 'C', '6']], heap: ['(3, A)', '(4, A)', '(6, C)'] },
  4: { dist: { S: '0', A: '3', B: '1', C: '6', D: INF }, settled: ['S', 'B'], heap: ['(3, A)', '(4, A)', '(6, C)'] },
  5: { dist: { S: '0', A: '3', B: '1', C: '4', D: INF }, settled: ['S', 'B', 'A'], cur: 'A', relax: [['A', 'C', '4']], heap: ['(4, A)', '(4, C)', '(6, C)'] },
  6: { dist: { S: '0', A: '3', B: '1', C: '4', D: INF }, settled: ['S', 'B', 'A'], heap: ['(4, A)', '(4, C)', '(6, C)'], stale: true },
  7: { dist: { S: '0', A: '3', B: '1', C: '4', D: '7' }, settled: ['S', 'B', 'A', 'C', 'D'], cur: 'C', relax: [['C', 'D', '7']], heap: [] },
  8: { dist: { S: '0', A: '3', B: '1', C: '4', D: '7' }, settled: ['S', 'B', 'A', 'C', 'D'], heap: [], tree: ['S>B', 'B>A', 'A>C', 'C>D'] },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const f = c.pick(F);
  const nodes: GraphNode[] = Object.entries(POS).map(([id, [x, y]]) => {
    let tone: Tone | undefined;
    if (f.settled.includes(id)) tone = 'success';
    else if (f.dist[id] !== INF && s >= 1) tone = 'info';
    if (f.cur === id) tone = 'accent';
    return { id, x, y, tone };
  });
  const edges: GraphEdge[] = EDGES.map(([a, b, w]) => {
    const on = f.relax?.some(([x, y]) => x === a && y === b);
    const tree = f.tree?.includes(`${a}>${b}`);
    return { from: a, to: b, label: String(w), directed: true, tone: on ? 'accent' : tree ? 'success' : 'muted' };
  });
  const heapTones: Record<number, Tone> = f.stale ? { 0: 'danger' } : f.heap.length ? { 0: 'accent' } : {};

  return (
    <>
      <SceneTitle sub="always settle the nearest node, then relax its edges">Dijkstra&apos;s shortest path</SceneTitle>

      <Graph nodes={nodes} edges={edges} r={32} directed />

      {/* tentative distance badges */}
      {Object.entries(BADGE).map(([id, [x, y]]) => (
        <Label key={`d${id}`} x={x} y={y} size="sm" mono weight={650} tone={f.settled.includes(id) ? 'success' : f.dist[id] === INF ? 'faint' : 'info'}>
          {`d=${f.dist[id] ?? INF}`}
        </Label>
      ))}

      {/* relaxations travel along the edge, the new distance lands at the far end */}
      {f.relax?.map(([a, b, d], i) => (
        <Travel key={`r${s}${a}${b}`} path={[POS[a] ?? [0, 0], POS[b] ?? [0, 0]]} label={d} tone="accent" duration={0.9} delay={0.3 + i * 0.4} absorb />
      ))}

      <Cells values={f.heap} keys={f.heap} x={60} y={580} cell={124} gap={8} label="min-heap of (distance, node)" indices={false} highlight={heapTones} show={s >= 1 && s <= 7} />

      <Label x={60} y={200} anchor="start" size="sm" tone="muted" wrap={400} show={s === 0} delay={0.3}>
        edges have lengths, so counting edges (BFS) is not enough
      </Label>
      <Label x={60} y={200} anchor="start" size="sm" tone="muted" wrap={400} show={s === 1}>
        the heap always hands out the smallest distance first
      </Label>
      <Label x={60} y={200} anchor="start" size="sm" tone="accent" wrap={400} show={s === 2} delay={0.4}>
        relax: if going through S is shorter, lower the distance and push it
      </Label>
      <Label x={60} y={200} anchor="start" size="sm" tone="accent" wrap={400} show={s === 3} delay={0.4}>
        S → B → A costs 1 + 2 = 3, better than 4
      </Label>
      <Label x={60} y={200} anchor="start" size="sm" tone="success" wrap={400} show={s === 4}>
        B was the smallest: any other route to B passes a node at least 1 away, and edges are never negative
      </Label>
      <Label x={60} y={200} anchor="start" size="sm" tone="accent" wrap={400} show={s === 5} delay={0.4}>
        A settles at 3. A → C costs 4, better than 6
      </Label>
      <Label x={60} y={200} anchor="start" size="sm" tone="danger" wrap={400} show={s === 6}>
        (4, A) is out of date: 4 &gt; d(A) = 3, so skip it
      </Label>
      <Label x={60} y={200} anchor="start" size="sm" tone="success" wrap={400} show={s === 7} delay={0.4}>
        C settles at 4, D gets 7. Stale (6, C) is skipped, then D settles
      </Label>
      <Label x={60} y={200} anchor="start" size="sm" tone="success" wrap={400} show={s === 8}>
        shortest path to D: S → B → A → C → D = 7
      </Label>
      <Label x={60} y={300} anchor="start" size="sm" tone="ink" wrap={400} show={s === 8} delay={0.5}>
        O((V + E) log V) with a binary heap; negative edges break it
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Settle the nearest, relax its edges',
  steps: [
    { caption: 'Each edge has a length. Find the shortest distance from S to every node. Start with distance 0 for S and **infinity** (not reached yet) for everyone else.', duration: 8500 },
    { caption: '**Dijkstra\'s algorithm** keeps a **min-heap**, a priority queue that always hands out its smallest item. It holds (distance, node) pairs, starting with (0, S).', duration: 8500 },
    { caption: 'Pop (0, S): S is **settled**, its distance is final. Now **relax** its edges: going through S reaches A at 4 and B at 1, better than infinity. Both are pushed.', duration: 10000 },
    {
      caption: 'Pop the smallest, (1, B), and settle B. Relax B → A: 1 + 2 = **3**, better than 4, so A improves. B → C gives 6.',
      duration: 10500,
      checkpoint: {
        prompt: 'A\'s distance is 4 (the direct edge). B just settled at 1, and the edge B → A has length 2. What is A\'s distance after relaxing B → A?',
        options: ['4, A already has a distance', '3, because 1 + 2 is shorter', '6, because 4 + 2'],
        answer: 1,
        explanation: 'Relaxing asks: is the route through B shorter? 1 + 2 = 3 < 4, so A drops to 3 and (3, A) is pushed.',
      },
    },
    { caption: 'Why may B be called final? It was the **smallest** in the heap. Any other route to B must pass through a node that is already at least that far, and with no negative edges a route can only grow longer.', duration: 11500 },
    { caption: 'Pop (3, A) and settle A. Relax A → C: 3 + 1 = 4, better than 6, so C drops to 4.', duration: 8500 },
    { caption: 'Next pop is (4, A). A is already settled at 3, and this old pair was never removed from the heap. Its distance is bigger than the recorded one: a **stale entry**, so skip it.', duration: 10500 },
    { caption: 'Pop (4, C): settle C and relax C → D to 7. The stale (6, C) is skipped, and finally D settles at 7.', duration: 9000 },
    { caption: 'Interview answer: a min-heap pops the nearest unsettled node, its distance is final because weights are non-negative, then relax its edges and skip stale entries. O((V + E) log V). A negative edge breaks the "final" promise.', duration: 12000 },
  ],
  Scene,
});
