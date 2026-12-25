'use client';
import { Box, CodeBlock, Graph, Label, SceneTitle, Travel, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Tone } from '@/lesson';

/*
 * Role tones: unseen place ink · place popped now accent · final distance success · waiting pair info · skipped pair danger
 */

const CODE = 'def dijkstra(graph, start):\n    dist, heap = {}, [(0, start)]\n    while heap:\n        d, u = heappop(heap)\n        if u in dist:\n            continue\n        dist[u] = d\n        for v, w in graph[u]:\n            heappush(heap, (d + w, v))\n    return dist';
const POS: Record<string, [number, number]> = { A: [700, 280], B: [825, 165], C: [825, 395], D: [950, 280] };
const EDGES: [string, string, number][] = [['A', 'B', 5], ['A', 'C', 2], ['C', 'B', 1], ['B', 'D', 4], ['C', 'D', 8]];
const FINAL: [string, number][] = [['A', 0], ['C', 2], ['B', 3], ['D', 7]];
const hx = (i: number) => 115 + i * 130;
const HY = 545;
const DY = 680;

interface Frame {
  /** Waiting pairs after the step, smallest first. */
  heap: string[];
  /** How many places have a final distance. */
  done: number;
  pop?: string;
  node?: string;
  skip?: boolean;
  /** Pairs pushed in this step: [place, pair]. */
  push?: [string, string][];
  note: string;
}
const F: Record<number, Frame> = {
  0: { heap: [], done: 0, note: '' },
  1: { heap: ['0, A'], done: 0, note: 'start: distance 0, at A' },
  2: { heap: ['2, C', '5, B'], done: 1, pop: '0, A', node: 'A', push: [['B', '5, B'], ['C', '2, C']], note: 'A is final: 0' },
  3: { heap: ['3, B', '5, B', '10, D'], done: 2, pop: '2, C', node: 'C', push: [['B', '3, B'], ['D', '10, D']], note: '2 + 1 = 3 and 2 + 8 = 10' },
  4: { heap: ['5, B', '7, D', '10, D'], done: 3, pop: '3, B', node: 'B', push: [['D', '7, D']], note: '3 + 4 = 7' },
  5: { heap: ['7, D', '10, D'], done: 3, pop: '5, B', node: 'B', skip: true, note: 'B already has 3: skip' },
  6: { heap: ['10, D'], done: 4, pop: '7, D', node: 'D', note: 'D is final: 7' },
  7: { heap: [], done: 4, pop: '10, D', node: 'D', skip: true, note: 'D already has 7: skip' },
  8: { heap: [], done: 4, note: 'O(E log E) for E roads' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const f = c.pick(F);
  const isDone = (id: string) => FINAL.findIndex(([n]) => n === id) < f.done;
  const nodes: GraphNode[] = Object.entries(POS).map(([id, [x, y]]) => ({ id, x, y, tone: f.node === id ? (f.skip ? 'danger' : 'accent') : isDone(id) ? 'success' : undefined }));
  const best = ['AC', 'CB', 'BD'];
  const edges: GraphEdge[] = EDGES.map(([a, b, w]) => {
    const on = f.node === a && !!f.push?.some(([v]) => v === b);
    const tone: Tone = on ? 'accent' : s >= 8 && best.includes(a + b) ? 'success' : 'muted';
    return { from: a, to: b, label: String(w), directed: true, tone };
  });

  return (
    <>
      <SceneTitle sub="shortest distance from A to every place">Dijkstra: nearest place first</SceneTitle>
      <CodeBlock x={40} y={125} w={618} lineH={30} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [4, 7, 8, 9], 5: [4, 5, 6], 6: [4, 7], 7: [4, 5, 6], 8: [10] })} />
      <Graph nodes={nodes} edges={edges} r={28} directed />

      <Label x={55} y={493} anchor="start" size="sm" mono tone="muted" show={s >= 1}>heap: (distance, place), smallest first</Label>
      {f.heap.map((p, i) => {
        const fresh = f.push?.some(([, q]) => q === p);
        return <Box key={p} x={hx(i)} y={HY} w={118} h={50} label={`(${p})`} labelSize="sm" mono tone="info" fill={i === 0 ? 'soft' : 'surface'} delay={fresh ? 2.5 : f.pop ? 1 : 0} />;
      })}
      <Label x={55} y={HY} anchor="start" size="sm" tone="faint" show={s >= 7} delay={s === 7 ? 1.2 : 0}>empty</Label>

      <Label x={55} y={628} anchor="start" size="sm" mono tone="muted" show={s >= 1}>dist: final distances</Label>
      {FINAL.map(([id, d], i) => (
        <Box key={id} x={hx(i)} y={DY} w={118} h={50} label={`${id}: ${d}`} labelSize="sm" mono tone="success" fill="soft" show={i < f.done} delay={i === f.done - 1 && f.pop && !f.skip ? 1.1 : 0} />
      ))}

      {f.pop && !f.skip && <Travel key={`p${s}`} path={[[hx(0), HY], [hx(f.done - 1), DY]]} label={`(${f.pop})`} tone="success" w={118} h={50} delay={0.3} duration={0.8} absorb />}
      {f.pop && f.skip && <Travel key={`p${s}`} path={[[hx(0), HY], [-90, HY]]} label={`(${f.pop})`} tone="danger" w={118} h={50} delay={0.5} duration={0.9} absorb />}
      {f.push?.map(([v, p], i) => (
        <Travel key={`q${s}${p}`} path={[POS[f.node ?? 'A'] ?? [0, 0], POS[v] ?? [0, 0], [hx(f.heap.indexOf(p)), HY]]} label={`(${p})`} tone="info" delay={1.2 + i * 0.25} duration={1.2} absorb />
      ))}

      <Label key={`n${s}`} x={620} y={640} anchor="start" size="sm" tone={f.skip ? 'danger' : s === 8 ? 'success' : 'ink'} wrap={350} show={!!f.note}>{f.note}</Label>
    </>
  );
}

export default defineChapter({
  title: 'Shortest paths in a weighted graph (Dijkstra)',
  steps: [
    { caption: 'Four places joined by one-way roads, each with a length. How far is every place from A? The direct road is not always the shortest way.' },
    { caption: 'Keep a **heap**: a waiting list that always hands out its **smallest** item. Each item is a pair, (total distance, place). It starts with A at distance 0.' },
    { caption: 'Take out the smallest pair, (0, A). A is new, so 0 is its final distance. Then add the places one road away: B at 5 and C at 2.', duration: 9000 },
    { caption: 'The smallest is now (2, C). C is final at 2. From C, B costs 2 + 1 = **3** and D costs 2 + 8 = 10. Both go into the heap.', duration: 9000 },
    {
      caption: '(3, B) comes out before (5, B), so B is final at **3**. From B, D costs 3 + 4 = 7.',
      duration: 8500,
      checkpoint: {
        prompt: 'The heap holds (3, B), (5, B) and (10, D). What distance does B get?',
        options: ['5, the direct road from A', '3, the route through C', 'Both are kept'],
        answer: 1,
        explanation: 'The heap hands out the smallest pair first. The first time a place comes out, that is its shortest distance.',
      },
    },
    { caption: 'Next is the old pair (5, B). B is already in `dist`, so `continue` skips it.', duration: 6000 },
    { caption: '(7, D) is next. D is new, so it is final at **7**. No roads leave D.', duration: 6000 },
    { caption: 'The last pair, (10, D), is skipped too. The heap is empty, so we are done.', duration: 5500 },
    { caption: 'In the interview: the first pop of a place is its shortest distance, because everything still waiting is at least as far and roads only **add** length. A negative length would break that promise.' },
  ],
  Scene,
});
