'use client';
import { Box, Cells, Graph, Label, SceneTitle, Travel, defineChapter, useLessonClock, type GraphNode, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   unvisited vertices ink · the current vertex accent · vertices on the current path (call stack) info
 *   finished vertices success · a dead end warning · the walker in flight accent
 */

const POS: Record<string, Point> = {
  A: [130, 280],
  B: [310, 380],
  C: [420, 200],
  D: [170, 520],
  E: [480, 500],
  F: [630, 340],
};
const P = (id: string): Point => POS[id] ?? [0, 0];
const EDGES: [string, string][] = [
  ['A', 'B'],
  ['A', 'C'],
  ['B', 'D'],
  ['B', 'E'],
  ['C', 'F'],
  ['E', 'F'],
];
const IDS = ['A', 'B', 'C', 'D', 'E', 'F'];
const TREE = new Set(['A-B', 'B-D', 'B-E', 'E-F', 'C-F']);

interface State {
  stack: string[]; // call stack, bottom first; last = current
  done: string[];
  order: string[];
  walk?: [string, string]; // walker moves along this edge this step
  back?: string[]; // backtrack route this step
  dead?: string;
}
const STATES: Record<number, State> = {
  0: { stack: [], done: [], order: [] },
  1: { stack: ['A'], done: [], order: ['A'] },
  2: { stack: ['A', 'B'], done: [], order: ['A', 'B'], walk: ['A', 'B'] },
  3: { stack: ['A', 'B', 'D'], done: [], order: ['A', 'B', 'D'], walk: ['B', 'D'], dead: 'D' },
  4: { stack: ['A', 'B', 'E'], done: ['D'], order: ['A', 'B', 'D', 'E'], back: ['D', 'B', 'E'] },
  5: { stack: ['A', 'B', 'E', 'F'], done: ['D'], order: ['A', 'B', 'D', 'E', 'F'], walk: ['E', 'F'] },
  6: { stack: ['A', 'B', 'E', 'F', 'C'], done: ['D'], order: ['A', 'B', 'D', 'E', 'F', 'C'], walk: ['F', 'C'], dead: 'C' },
  7: { stack: [], done: IDS, order: ['A', 'B', 'D', 'E', 'F', 'C'], back: ['C', 'F', 'E', 'B', 'A'] },
};

const SX = 850; // call stack column
const SBASE = 560;
const SROW = 62;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 9;
  const st = c.pick(STATES);
  const cur = st.stack[st.stack.length - 1];
  const treeView = s >= 7;

  const tone = (id: string): Tone | undefined => {
    if (st.dead === id) return 'warning';
    if (id === cur) return 'accent';
    if (st.stack.includes(id)) return 'info';
    if (st.done.includes(id)) return 'success';
    return undefined;
  };
  const nodes: GraphNode[] = IDS.map((id) => ({ id, x: P(id)[0], y: P(id)[1], tone: tone(id) }));
  const onPath = (a: string, b: string) => {
    const i = st.stack.indexOf(a);
    const j = st.stack.indexOf(b);
    return i >= 0 && j >= 0 && Math.abs(i - j) === 1;
  };
  const edges = EDGES.map(([a, b]) => {
    const key = `${a}-${b}`;
    if (treeView) return { from: a, to: b, tone: (TREE.has(key) ? 'success' : 'muted') as Tone, dashed: !TREE.has(key) };
    return { from: a, to: b, tone: (onPath(a, b) ? 'info' : 'muted') as Tone };
  });

  return (
    <>
      <SceneTitle sub="follow one path to the end, then step back">Depth-first search (DFS)</SceneTitle>

      {!card && (
        <>
          <Graph nodes={nodes} edges={edges} r={32} />

          {/* the walker */}
          {st.walk && <Travel key={`w${s}`} path={[P(st.walk[0]), P(st.walk[1])]} label="●" tone="accent" w={30} h={30} duration={1} delay={0.2} absorb />}
          {st.back && <Travel key={`b${s}`} path={st.back.map(P)} label="●" tone="muted" w={30} h={30} duration={0.8 * st.back.length} delay={0.2} absorb />}

          {/* the call stack */}
          <Label x={SX} y={SBASE + 64} size="sm" tone="muted" show={s >= 1 && s <= 7}>
            call stack
          </Label>
          {st.stack.map((id, k) => (
            <Box key={`f${id}`} x={SX} y={SBASE - k * SROW} w={190} h={52} label={`dfs(${id})`} labelSize="sm" mono tone={st.dead === id ? 'warning' : id === cur ? 'accent' : 'info'} fill="soft" from="down" delay={k === st.stack.length - 1 ? 0.9 : 0} />
          ))}
          <Label x={SX} y={SBASE - 5 * SROW + 10} size="sm" tone="success" wrap={200} show={s === 7} delay={0.8 * 5}>
            all calls returned
          </Label>

          {/* visit order */}
          <Label x={40} y={640} anchor="start" size="sm" tone="muted" show={s >= 1 && s <= 8}>
            order
          </Label>
          <Cells values={st.order} keys={st.order} x={130} y={640} cell={56} indices={false} highlight={cur && !treeView ? { [st.order.indexOf(cur)]: 'accent' } : {}} show={s >= 1 && s <= 8} />

          <Label x={40} y={705} anchor="start" size="sm" tone="warning" wrap={760} show={s === 3} delay={1.4}>
            D&apos;s only neighbour B is seen: dead end
          </Label>
          <Label x={40} y={705} anchor="start" size="sm" tone="info" wrap={760} show={s === 4} delay={0.6}>
            return = backtrack to B, then try B&apos;s next neighbour
          </Label>
          <Label x={40} y={705} anchor="start" size="sm" tone="warning" wrap={760} show={s === 6} delay={1.4}>
            C&apos;s neighbours A and F are seen: dead end
          </Label>
          <Label x={40} y={705} anchor="start" size="sm" tone="success" wrap={760} show={s === 7} delay={2}>
            green: edges DFS walked · grey A-C: never needed
          </Label>
          <Label x={40} y={705} anchor="start" size="sm" tone="ink" wrap={760} show={s === 8}>
            BFS: rings, shortest paths · DFS: deep paths
          </Label>
          <Label x={560} y={640} anchor="start" size="sm" tone="muted" wrap={260} show={s === 8} delay={0.8}>
            both O(V + E)
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>DFS = go deep, then backtrack</Label>
          <Label x={500} y={320} size="sm" tone="info" wrap={820}>the call stack holds the current path</Label>
          <Label x={500} y={380} size="sm" tone="warning" wrap={820}>dead end: the call returns, which is the backtrack</Label>
          <Label x={500} y={440} size="sm" tone="success" wrap={820}>a seen set stops cycles · O(V + E)</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={820}>use BFS, not DFS, for shortest paths</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Deep, then back',
  steps: [
    { caption: '**Depth-first search** (DFS) explores a graph like a maze: keep walking along one path until you hit a dead end, then step back to the last junction with an untried way.', duration: 9000 },
    { caption: 'Call `dfs(A)`: mark A as seen and record it. Its call sits on the **call stack**, the pile of function calls that have not finished yet.', duration: 9000 },
    { caption: 'A\'s first unseen neighbour is B, so call `dfs(B)` straight away. A\'s call waits, unfinished, underneath.', duration: 8500 },
    { caption: 'B\'s first neighbour A is seen, so go on to D: `dfs(D)`. D\'s only neighbour is B, already seen. **Dead end.**', duration: 9500 },
    { caption: '`dfs(D)` returns, and we are back inside B: that return is the **backtrack**. B\'s next neighbour E is unseen, so dive again: `dfs(E)`.', duration: 10000 },
    { caption: 'From E, go to its unseen neighbour F. The call stack now holds the whole current path: A, B, E, F.', duration: 8500 },
    {
      caption: 'F\'s first neighbour C is unseen, so `dfs(C)`. C\'s neighbours A and F are both seen: another dead end, five calls deep.',
      duration: 9500,
      checkpoint: {
        prompt: 'DFS is at F. F\'s neighbours are C (unseen) and E (seen, it came from there). Where does DFS go next?',
        options: ['Back to E', 'To C', 'Back to A'],
        answer: 1,
        explanation: 'DFS always goes deeper when it can: C is unseen, so it calls dfs(C) before backtracking.',
      },
    },
    { caption: 'Nothing new is left, so the calls return one by one: C, F, E, B. Back in A, its other neighbour C is already seen, so A returns too. Order: **A B D E F C**.', duration: 11500 },
    { caption: 'Both DFS and BFS visit every vertex once, **O(V + E)**. BFS spreads in rings, so it finds shortest paths. DFS dives along paths: its first route to C was five edges long, though C is next to A.', duration: 12000 },
    { caption: 'Interview answer: DFS goes as deep as possible, then backtracks to the last vertex with an unvisited neighbour. The call stack holds the current path and a seen set stops cycles. O(V + E); use BFS instead for shortest paths.', duration: 11000 },
  ],
  Scene,
});
