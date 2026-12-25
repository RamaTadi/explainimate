'use client';
import { Box, Cells, Graph, Label, SceneTitle, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   new node: plain · on the current DFS path info · finished success
 *   edge being checked accent · the edge that closes a cycle danger
 */

type St = 'new' | 'path' | 'done';
const TONE: Record<St, Tone | undefined> = { new: undefined, path: 'info', done: 'success' };

/* directed example: a diamond A→B→D, A→C→D, then a loop C→E→F→C */
const DPOS: Record<string, [number, number]> = { A: [680, 210], B: [570, 350], C: [800, 350], D: [680, 490], E: [930, 470], F: [820, 610] };
const DEDGES: [string, string][] = [['A', 'B'], ['A', 'C'], ['B', 'D'], ['C', 'D'], ['C', 'E'], ['E', 'F'], ['F', 'C']];

/* undirected example: a triangle 1-2-3 with a tail 3-4 */
const UPOS: Record<string, [number, number]> = { '1': [680, 230], '2': [570, 420], '3': [800, 420], '4': [930, 570] };
const UEDGES: [string, string][] = [['1', '2'], ['2', '3'], ['3', '1'], ['3', '4']];

interface Frame {
  st: Record<string, St>;
  path: string[];
  check?: [string, string];
  cycle?: [string, string][];
}
const D: Record<number, Frame> = {
  0: { st: {}, path: [] },
  1: { st: { A: 'path' }, path: ['A'] },
  2: { st: { A: 'path', B: 'path', D: 'path' }, path: ['A', 'B', 'D'], check: ['B', 'D'] },
  3: { st: { A: 'path', B: 'done', D: 'done' }, path: ['A'] },
  4: { st: { A: 'path', B: 'done', D: 'done', C: 'path' }, path: ['A', 'C'], check: ['C', 'D'] },
  5: { st: { A: 'path', B: 'done', D: 'done', C: 'path', E: 'path', F: 'path' }, path: ['A', 'C', 'E', 'F'], check: ['E', 'F'] },
  6: { st: { A: 'path', B: 'done', D: 'done', C: 'path', E: 'path', F: 'path' }, path: ['A', 'C', 'E', 'F'], cycle: [['C', 'E'], ['E', 'F'], ['F', 'C']] },
};
const U: Record<number, Frame> = {
  8: { st: { '1': 'path', '2': 'path' }, path: ['1', '2'], check: ['1', '2'] },
  9: { st: { '1': 'path', '2': 'path', '3': 'path' }, path: ['1', '2', '3'], cycle: [['1', '2'], ['2', '3'], ['3', '1']] },
};

const has = (list: [string, string][] | undefined, a: string, b: string) => !!list?.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const directed = s <= 7;
  const f = directed ? c.pick(D) : c.pick(U);
  const pos = directed ? DPOS : UPOS;
  const nodes: GraphNode[] = Object.entries(pos).map(([id, [x, y]]) => ({ id, x, y, tone: TONE[f.st[id] ?? 'new'] }));
  const edges: GraphEdge[] = (directed ? DEDGES : UEDGES).map(([a, b]) => {
    const tone: Tone = has(f.cycle, a, b) ? 'danger' : f.check && f.check[0] === a && f.check[1] === b ? 'accent' : 'muted';
    return { from: a, to: b, tone };
  });

  return (
    <>
      <SceneTitle sub="a cycle is a path that comes back to where it started">Cycle detection with DFS</SceneTitle>

      {/* legend */}
      {(['new', 'path', 'done'] as St[]).map((k, i) => (
        <g key={k}>
          <Box x={80} y={180 + i * 52} w={36} h={36} radius={18} tone={TONE[k] ?? 'ink'} fill={k === 'new' ? 'surface' : 'soft'} show={s >= 1 && directed} delay={i * 0.2} />
          <Label x={112} y={180 + i * 52} anchor="start" size="sm" tone="muted" show={s >= 1 && directed} delay={i * 0.2}>
            {k === 'new' ? 'new: not seen yet' : k === 'path' ? 'on the current path' : 'finished: fully explored'}
          </Label>
        </g>
      ))}
      <Label x={62} y={200} anchor="start" size="sm" tone="muted" wrap={380} show={s === 8 || s === 9}>
        each node remembers its parent: the node DFS came from
      </Label>

      <Cells values={f.path} keys={f.path} x={62} y={420} cell={64} label={directed ? 'current path (call stack)' : 'current path'} indices={false} show={s >= 1 && s <= 9} />

      <Graph key={directed ? 'dir' : 'und'} nodes={nodes} edges={edges} directed={directed} r={32} />

      {/* the step's message */}
      <Label x={62} y={540} anchor="start" size="sm" tone="success" wrap={400} show={s === 3}>
        D has no way out: finished. B is finished too.
      </Label>
      <Label x={62} y={540} anchor="start" size="sm" tone="success" wrap={400} show={s === 4} delay={0.6}>
        D is finished, not on the path: two routes just meet. No cycle.
      </Label>
      <Label x={62} y={540} anchor="start" size="sm" tone="danger" wrap={400} show={s === 6} delay={0.6}>
        F → C, and C is on the current path: a cycle C → E → F → C
      </Label>
      <Label x={62} y={530} anchor="start" size="sm" tone="danger" wrap={400} show={s === 7}>
        edge to a node on the path: cycle
      </Label>
      <Label x={62} y={590} anchor="start" size="sm" tone="success" wrap={400} show={s === 7} delay={0.5}>
        edge to a finished node: safe
      </Label>
      <Label x={62} y={540} anchor="start" size="sm" tone="accent" wrap={400} show={s === 8} delay={0.4}>
        from 2, edge 2–1 leads back to the parent: the same edge, skip it
      </Label>
      <Label x={62} y={540} anchor="start" size="sm" tone="danger" wrap={400} show={s === 9} delay={0.6}>
        3 sees 1: visited and not its parent, so a cycle 1 – 2 – 3
      </Label>
      <Label x={62} y={300} anchor="start" size="sm" tone="info" wrap={400} show={s === 10}>
        directed: three states, cycle = edge to a node on the path
      </Label>
      <Label x={62} y={400} anchor="start" size="sm" tone="info" wrap={400} show={s === 10} delay={0.4}>
        undirected: visited neighbour that is not the parent
      </Label>
      <Label x={62} y={500} anchor="start" size="sm" tone="ink" wrap={400} show={s === 10} delay={0.8}>
        each node and edge looked at once: O(V + E)
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'An edge back to the path',
  steps: [
    { caption: 'A **cycle** is a path that leads back to where it started. In a graph of course prerequisites, a cycle means some courses can never be taken. Here is a **directed** graph: every edge has a one-way arrow.', duration: 9500 },
    { caption: 'Run depth-first search (DFS) from A and give every node one of three states: **new**, **on the current path**, or **finished**. A joins the path.', duration: 8500 },
    { caption: 'DFS goes deep: A → B → D. The current path is the chain of calls still running, like the recursion stack.', duration: 7500 },
    { caption: 'D has no outgoing edges, so it is **finished** and leaves the path. Back in B, nothing else is left: B is finished too. We are back at A.', duration: 9000 },
    {
      caption: 'A → C joins the path. C has an edge to D, which we have already seen. But D is **finished**, not on the current path: the two routes A → B → D and A → C → D simply meet. **No cycle.**',
      duration: 12000,
      checkpoint: {
        prompt: 'DFS finished D earlier (via A → B → D). Now it is at C and sees the edge C → D. D was already visited. Is this a cycle?',
        options: ['Yes: D was visited before', 'No: D is finished, not on the current path', 'Only if D has more edges'],
        answer: 1,
        explanation: 'Following C → D can never lead back to C, because D and everything after it are fully explored. "Seen before" is not enough in a directed graph.',
      },
    },
    { caption: 'C → E → F: both join the path. The path is now A, C, E, F.', duration: 7000 },
    { caption: 'F has an edge to C, and C is **still on the current path**. That edge leads back into the chain we are walking, so C → E → F → C is a **cycle**. This is called a back edge.', duration: 11500 },
    { caption: 'The directed rule: an edge to a node **on the current path** means a cycle; an edge to a **finished** node is safe. That is why one visited flag is not enough: you need the three states.', duration: 10000 },
    { caption: 'In an **undirected** graph every edge works both ways. DFS goes 1 → 2, and from 2 the edge back to 1 is just the edge we arrived on. So each node remembers its **parent** and skips it.', duration: 11000 },
    { caption: 'DFS reaches 3. Its neighbour 2 is the parent: skip. Its neighbour 1 is visited and **not** the parent, so there is a second way back to 1: the cycle 1 – 2 – 3.', duration: 10500 },
    { caption: 'Interview answer: in a directed graph, DFS with three states finds a cycle when an edge reaches a node still on the current path; in an undirected graph, when it reaches a visited node that is not the parent. Both are O(V + E).', duration: 11500 },
  ],
  Scene,
});
