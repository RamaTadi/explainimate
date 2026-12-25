'use client';
import { Box, Counter, Graph, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes and edges outside the tree ink/muted · the tree (nodes and edges) success
 *   edges waiting in the heap (leaving the tree) info · the edge just popped accent (travels from the heap)
 *   stale edges skipped danger
 */

const POS: Record<string, Point> = { A: [130, 300], B: [430, 190], C: [250, 520], D: [540, 430], E: [430, 670] };
const EDGES: [string, string, number][] = [
  ['A', 'C', 1],
  ['B', 'C', 2],
  ['A', 'B', 3],
  ['B', 'D', 4],
  ['C', 'D', 5],
  ['D', 'E', 6],
  ['C', 'E', 7],
];
type HeapItem = { w: number; from: string; to: string };
interface State {
  heap: HeapItem[];
  popped?: HeapItem;
  stale?: boolean;
  inTree: string[];
  tree: HeapItem[];
  skipped: HeapItem[];
  total: number;
}
const key = (e: HeapItem) => [e.from, e.to].sort().join('');
const out = (v: string) => EDGES.filter(([a, b]) => a === v || b === v).map(([a, b, w]) => ({ w, from: v, to: a === v ? b : a }));
const sortHeap = (h: HeapItem[]) => [...h].sort((x, y) => x.w - y.w);

// run Prim from A; one state per pop
const STATES: State[] = (() => {
  let st: State = { heap: sortHeap(out('A')), inTree: ['A'], tree: [], skipped: [], total: 0 };
  const res = [st];
  while (st.heap.length && st.inTree.length < 5) {
    const [top, ...rest] = st.heap;
    const p = top!;
    if (st.inTree.includes(p.to)) {
      st = { ...st, heap: rest, popped: p, stale: true, skipped: [...st.skipped, p] };
    } else {
      const add = out(p.to).filter((e) => !st.inTree.includes(e.to) && e.to !== p.to);
      st = { heap: sortHeap([...rest, ...add]), popped: p, stale: false, inTree: [...st.inTree, p.to], tree: [...st.tree, p], skipped: st.skipped, total: st.total + p.w };
    }
    res.push(st);
  }
  return res;
})();
const LAST = STATES.length - 1; // 6 pops

const TX = 640;
const TY = 170;
const RH = 46;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = STATES[Math.min(s, LAST)]!;
  const live = s >= 1 && s <= LAST;

  const treeKeys = new Set(st.tree.map(key));
  const heapKeys = new Set(st.heap.map(key));
  const skipKeys = new Set(st.skipped.map(key));
  const edges: GraphEdge[] = EDGES.map(([u, v, w]) => {
    const k = [u, v].sort().join('');
    let tone: Tone = 'muted';
    if (treeKeys.has(k)) tone = 'success';
    else if (live && st.popped && key(st.popped) === k) tone = 'danger';
    else if (heapKeys.has(k) && s <= LAST) tone = 'info';
    else if (skipKeys.has(k)) tone = 'faint';
    return { from: u, to: v, label: String(w), tone, dashed: !treeKeys.has(k) && heapKeys.has(k) };
  });
  const nodes: GraphNode[] = Object.entries(POS).map(([id, [x, y]]) => ({ id, x, y, tone: st.inTree.includes(id) ? 'success' : undefined }));

  const rows = st.heap.map((e) => [e.w, `${e.from}–${e.to}`]);
  const p = live ? st.popped : undefined;
  const mid: Point | null = p ? [(POS[p.from]![0] + POS[p.to]![0]) / 2, (POS[p.from]![1] + POS[p.to]![1]) / 2] : null;

  return (
    <>
      <SceneTitle sub="add the cheapest edge leaving the tree, again and again">{"Prim's algorithm"}</SceneTitle>

      <Graph nodes={nodes} edges={edges} r={32} />

      <Table x={TX} y={TY} colW={[80, 130]} rowH={RH} columns={['w', 'edge']} rows={rows} rowKeys={st.heap.map(key)} label="min-heap" highlightRows={{ 0: 'info' }} />
      <Label x={TX + 105} y={TY + RH * 6 + 30} size="xs" tone="faint" show={rows.length > 0}>cheapest always on top</Label>

      {p && mid && <Travel key={`pop-${s}`} path={[[TX - 20, TY + RH * 1.5], mid]} duration={1} delay={0.2} label={`${p.w}`} tone="accent" absorb />}
      {p && (
        <Label x={790} y={530} size="sm" tone={st.stale ? 'danger' : 'success'} wrap={300} delay={1.2}>
          {st.stale ? `popped ${p.from}–${p.to}: ${p.to} is already in, skip` : `popped ${p.from}–${p.to}: add ${p.to}`}
        </Label>
      )}

      <Counter x={720} y={640} value={st.total} size="lg" tone="success" label="tree weight" />
      <Label x={880} y={640} size="sm" mono tone={st.inTree.length === 5 ? 'success' : 'muted'}>{`${st.inTree.length} / 5 nodes`}</Label>

      <Box x={800} y={520} w={340} h={90} label="same total as Kruskal: 13" sub="O(E log V) with a heap" labelSize="sm" tone="success" fill="soft" show={s > LAST} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Grow one tree',
  steps: [
    { caption: "**Prim's algorithm** grows one tree from a start node, here A. Every edge leaving the tree goes into a **min-heap**, which always hands back the cheapest edge first. A's edges, A–C and A–B, go in.", duration: 11500 },
    { caption: 'Pop the cheapest, A–C (1). C is new: add it to the tree and push C\'s edges to nodes still outside: C–B, C–D, C–E.', duration: 9500 },
    { caption: 'Pop C–B (2). B is new: add it and push B–D. The heap still holds the old A–B edge.', duration: 8000 },
    {
      caption: 'Pop A–B (3). B is **already in the tree**, so this is a **stale** edge: taking it would close a cycle. Skip it and pop again.',
      duration: 9500,
      checkpoint: { prompt: 'The heap\'s top is now A–B (3), but B is already in the tree. What does Prim do?', options: ['Add it: it is the cheapest', 'Skip it and pop the next edge'], answer: 1, explanation: 'Both ends are already in the tree, so it is ignored. Leaving stale edges in the heap is simpler than deleting them.' },
    },
    { caption: 'Pop B–D (4). D is new: add it and push D–E.', duration: 6500 },
    { caption: 'Pop C–D (5): D is already in. Skip.', duration: 6000 },
    { caption: 'Pop D–E (6): E joins. All **5 nodes** are in, so the tree is done with weight **13**.', duration: 8000 },
    { caption: 'Same total as Kruskal. Each push or pop costs O(log V), so Prim is **O(E log V)**. It grows locally from adjacency lists, which suits **dense** graphs; Kruskal sorts an edge list and suits **sparse** ones.', duration: 12500 },
  ],
  Scene,
});
