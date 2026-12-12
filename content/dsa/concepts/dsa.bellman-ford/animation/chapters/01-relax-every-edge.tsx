'use client';
import { Cells, Graph, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   node plain · Dijkstra's "final" node success · distance just lowered accent
 *   the negative edge / wrong answer / negative cycle danger · round results info
 */

const POS: Record<string, [number, number]> = { S: [540, 400], A: [720, 240], B: [720, 560], C: [900, 240] };
const BADGE: Record<string, [number, number]> = { S: [540, 330], A: [720, 170], B: [720, 630], C: [900, 170] };
const EDGES: [string, string, number][] = [['S', 'A', 1], ['S', 'B', 4], ['B', 'A', -4], ['A', 'C', 1]];
const ORDER = ['A→C', 'B→A', 'S→A', 'S→B'];
const ORDER_KEY = ['A>C', 'B>A', 'S>A', 'S>B'];
const I = '∞';

interface Frame {
  dist: Record<string, string>;
  final?: string[];
  hot?: string[]; // edges that lowered a distance this step
  bad?: string[];
  rounds: string[][];
}
const ROUNDS = [
  ['1', '1', '4', I],
  ['2', '0', '4', '2'],
  ['3', '0', '4', '1'],
];
const F: Record<number, Frame> = {
  0: { dist: { S: '0', A: I, B: I, C: I }, rounds: [] },
  1: { dist: { S: '0', A: '1', B: '4', C: '2' }, final: ['S', 'A'], hot: ['S>A', 'S>B', 'A>C'], rounds: [] },
  2: { dist: { S: '0', A: '1', B: '4', C: '2' }, final: ['S', 'A', 'B', 'C'], bad: ['B>A'], rounds: [] },
  3: { dist: { S: '0', A: I, B: I, C: I }, rounds: [] },
  4: { dist: { S: '0', A: '1', B: '4', C: I }, hot: ['S>A', 'S>B'], rounds: ROUNDS.slice(0, 1) },
  5: { dist: { S: '0', A: '0', B: '4', C: '2' }, hot: ['A>C', 'B>A'], rounds: ROUNDS.slice(0, 2) },
  6: { dist: { S: '0', A: '0', B: '4', C: '1' }, hot: ['A>C'], rounds: ROUNDS },
  7: { dist: { S: '0', A: '0', B: '4', C: '1' }, hot: ['S>B', 'B>A', 'A>C'], rounds: ROUNDS },
  8: { dist: { S: '0', A: '0', B: '4', C: '1' }, bad: ['B>A', 'A>B'], rounds: ROUNDS },
  9: { dist: { S: '0', A: '0', B: '4', C: '1' }, rounds: ROUNDS },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const f = c.pick(F);
  const cycle = s === 8;
  const all: [string, string, number][] = cycle ? [...EDGES, ['A', 'B', 2]] : EDGES;
  const nodes: GraphNode[] = Object.entries(POS).map(([id, [x, y]]) => ({ id, x, y, tone: f.final?.includes(id) ? 'success' : undefined }));
  const edges: GraphEdge[] = all.map(([a, b, w]) => {
    const k = `${a}>${b}`;
    const tone: Tone = f.bad?.includes(k) ? 'danger' : f.hot?.includes(k) ? 'accent' : w < 0 && s === 0 ? 'danger' : 'muted';
    const bend = cycle && (k === 'B>A' || k === 'A>B') ? 0.3 : 0;
    return { from: a, to: b, label: String(w).replace('-', '−'), directed: true, tone, bend };
  });
  const changed = (id: string) => f.hot?.some((k) => k.endsWith(`>${id}`));
  const orderTones: Record<number, Tone> = {};
  ORDER_KEY.forEach((k, i) => {
    if (f.hot?.includes(k) && s >= 4 && s <= 6) orderTones[i] = 'accent';
  });

  return (
    <>
      <SceneTitle sub="no node is ever final: relax every edge, round after round">Bellman-Ford and negative edges</SceneTitle>

      <Graph nodes={nodes} edges={edges} r={32} directed />
      {Object.entries(BADGE).map(([id, [x, y]]) => (
        <Label key={`d${id}`} x={x} y={y} size="sm" mono weight={650} tone={f.dist[id] === I ? 'faint' : changed(id) ? 'accent' : f.final?.includes(id) ? 'success' : 'info'} delay={changed(id) ? 0.8 : 0}>
          {`d=${f.dist[id] ?? I}`}
        </Label>
      ))}

      {s === 2 && <Travel key="late" path={[POS.B ?? [0, 0], POS.A ?? [0, 0]]} label="0" tone="danger" duration={1} delay={0.3} absorb />}

      {/* Part 1: Dijkstra's mistake */}
      <Label x={60} y={200} anchor="start" size="sm" tone="danger" wrap={400} show={s === 0} delay={0.3}>
        B → A has weight −4: like a refund that lowers the total
      </Label>
      <Label x={60} y={200} anchor="start" size="sm" tone="success" wrap={400} show={s === 1}>
        Dijkstra: A is nearest (1), so it is declared final; C = 2
      </Label>
      <Label x={60} y={200} anchor="start" size="sm" tone="danger" wrap={400} show={s === 2} delay={0.9}>
        S → B → A = 4 − 4 = 0 &lt; 1, but A is already final. C stays 2; the truth is 1
      </Label>

      {/* Part 2: Bellman-Ford */}
      <Cells values={ORDER} x={60} y={245} cell={96} gap={8} label="edges, relaxed in this order" indices={false} highlight={orderTones} show={s >= 3 && s <= 7} />
      <Table columns={['round', 'A', 'B', 'C']} colW={[110, 80, 80, 80]} rows={f.rounds} x={60} y={345} highlightRows={s >= 4 && s <= 6 ? { [f.rounds.length - 1]: 'accent' } : {}} show={s >= 3} />

      <Label x={60} y={590} anchor="start" size="sm" tone="info" wrap={420} show={s === 7}>
        shortest path S → B → A → C has 3 edges: V − 1 for V = 4 nodes
      </Label>
      <Label x={60} y={690} anchor="start" size="sm" tone="muted" wrap={420} show={s === 7} delay={0.5}>
        a shortest path never repeats a node, so V − 1 rounds always suffice
      </Label>
      <Label x={60} y={590} anchor="start" size="sm" tone="danger" wrap={420} show={s === 8} delay={0.3}>
        add A → B (2): the loop B → A → B sums to −4 + 2 = −2
      </Label>
      <Label x={60} y={690} anchor="start" size="sm" tone="danger" wrap={420} show={s === 8} delay={0.8}>
        an extra round still lowers a distance: report a negative cycle
      </Label>
      <Label x={60} y={590} anchor="start" size="sm" tone="ink" wrap={420} show={s === 9}>
        O(V · E): slower than Dijkstra, but handles negative edges
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Relax every edge, V - 1 times',
  steps: [
    { caption: 'This graph has a **negative edge**: B → A costs −4, like a refund that lowers the total. Shortest distances from S still make sense, but watch what Dijkstra does with it.', duration: 9000 },
    { caption: 'Dijkstra settles S, sets A = 1 and B = 4, then settles the nearest, A, and calls it **final**. From A it sets C = 2.', duration: 9000, notes: 'This is textbook Dijkstra, which never revisits a settled node.' },
    { caption: 'Later it settles B and sees S → B → A = 4 − 4 = **0**, cheaper than 1. But A was already final, so C keeps the wrong value 2. "The nearest node cannot get cheaper" is only true when no edge is negative.', duration: 12000 },
    { caption: '**Bellman-Ford** drops the idea of final nodes. It keeps a plain list of every edge and, each round, **relaxes all of them**: if dist[u] + w < dist[v], lower dist[v]. Start again with S = 0.', duration: 10500 },
    { caption: 'Round 1, in list order: A → C and B → A do nothing yet, since A and B are still infinity. S → A gives A = 1, S → B gives B = 4.', duration: 9500 },
    { caption: 'Round 2: A → C gives C = 2. B → A gives 4 − 4 = **0**, better than 1, so A drops to 0. Nothing is final, so later rounds can still use it.', duration: 10000 },
    {
      caption: 'Round 3: A → C now gives 0 + 1 = **1**, fixing C. Every distance is now correct: A = 0, B = 4, C = 1.',
      duration: 9000,
      checkpoint: {
        prompt: 'After round 2, A = 0 and C = 2. Round 3 relaxes A → C (weight 1) first. What is C now?',
        options: ['2, C already has a distance', '1, because 0 + 1 < 2', '0, the same as A'],
        answer: 1,
        explanation: 'Relaxing only asks whether going through the edge is shorter: 0 + 1 = 1 < 2, so C drops to 1.',
      },
    },
    { caption: 'Why V − 1 rounds? A shortest path never repeats a node, so it has at most V − 1 edges. Each round carries correct distances at least one edge further. Here the longest one, S → B → A → C, has 3 edges and needed 3 rounds.', duration: 12000 },
    { caption: 'Add A → B with weight 2. Now the loop B → A → B sums to −2: a **negative cycle**. Every lap is cheaper, so no shortest path exists. Bellman-Ford spots it with one extra round: if anything still improves, report the cycle.', duration: 12500 },
    { caption: 'Interview answer: Bellman-Ford relaxes every edge V − 1 times, so negative weights are fine; an improvement in an extra round means a negative cycle. It costs O(V · E), slower than Dijkstra\'s O((V + E) log V), so use it only when edges can be negative.', duration: 12500 },
  ],
  Scene,
});
