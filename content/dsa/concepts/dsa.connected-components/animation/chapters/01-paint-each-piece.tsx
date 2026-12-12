'use client';
import { Cells, CodeBlock, Counter, Graph, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock, type GraphNode, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   unvisited vertices ink · component 1 info · component 2 success · component 3 warning
 *   the outer loop's current vertex accent
 */

const POS: Point[] = [
  [130, 250],
  [300, 220],
  [320, 400],
  [140, 420],
  [470, 250],
  [520, 420],
  [645, 280],
];
const EDGES: [number, number][] = [
  [0, 1],
  [1, 2],
  [0, 3],
  [4, 5],
];
const COMP = [0, 0, 0, 0, 1, 1, 2];
const COMP_TONE: Tone[] = ['info', 'success', 'warning'];
const CODE = 'count = 0\nfor v in range(n):\n    if v not in seen:\n        count += 1\n        dfs(v)';

interface State {
  loop: number; // outer loop index, -1 = not started
  painted: number; // components painted so far
  count: number;
  line: number[];
  skip?: number[]; // loop positions skipped this step
}
const STATES: Record<number, State> = {
  0: { loop: -1, painted: 0, count: 0, line: [] },
  1: { loop: 0, painted: 1, count: 1, line: [3, 4, 5] },
  2: { loop: 3, painted: 1, count: 1, line: [2, 3], skip: [1, 2, 3] },
  3: { loop: 4, painted: 2, count: 2, line: [3, 4, 5] },
  4: { loop: 6, painted: 3, count: 3, line: [3, 4, 5], skip: [5] },
  5: { loop: -1, painted: 3, count: 3, line: [] },
  6: { loop: -1, painted: 3, count: 3, line: [] },
};

const CX = 60; // outer-loop strip
const CY = 615;
const CELL = 64;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 7;
  const st = c.pick(STATES);

  const nodes: GraphNode[] = POS.map(([x, y], v) => {
    const comp = COMP[v] ?? 0;
    return { id: String(v), x, y, tone: comp < st.painted ? COMP_TONE[comp] : undefined };
  });
  const edges = EDGES.map(([a, b]) => {
    const comp = COMP[a] ?? 0;
    return { from: String(a), to: String(b), tone: (comp < st.painted ? COMP_TONE[comp] : 'muted') as Tone };
  });
  const strip: Record<number, Tone> = {};
  for (let v = 0; v < 7; v++) {
    const comp = COMP[v] ?? 0;
    if (comp < st.painted) strip[v] = COMP_TONE[comp]!;
  }
  if (st.loop >= 0) strip[st.loop] = 'accent';

  return (
    <>
      <SceneTitle sub="one DFS per separate piece">Connected components</SceneTitle>

      {!card && (
        <>
          <Graph nodes={nodes} edges={edges} r={32} />

          <Label x={235} y={510} size="sm" tone="info" show={st.painted >= 1} delay={s === 1 ? 1.2 : 0}>
            component 1
          </Label>
          <Label x={495} y={510} size="sm" tone="success" show={st.painted >= 2} delay={s === 3 ? 1 : 0}>
            component 2
          </Label>
          <Label x={640} y={375} size="sm" tone="warning" show={st.painted >= 3} delay={s === 4 ? 1 : 0}>
            component 3
          </Label>

          <CodeBlock x={690} y={160} w={300} lineH={34} size="xs" code={CODE} highlight={st.line} focus={st.line.length > 0} show={s >= 1 && s <= 5} />
          <Counter x={850} y={440} value={st.count} size="xl" tone="accent" label="count" show={s >= 1} />

          {/* the outer loop walks every vertex */}
          <Label x={CX} y={CY - 58} anchor="start" size="sm" tone="muted" show={s >= 1 && s <= 6}>
            for v in range(n)
          </Label>
          <Cells values={[0, 1, 2, 3, 4, 5, 6]} x={CX} y={CY} cell={CELL} indices={false} highlight={strip} dim={st.skip ?? []} show={s >= 1 && s <= 6} />
          <Pointer x={cellX(CX, Math.max(0, st.loop), CELL)} y={CY + CELL / 2 + 4} dir="up" label="v" show={st.loop >= 0} />

          <Label x={620} y={CY} anchor="start" size="sm" tone="muted" wrap={360} show={s === 2} delay={0.6}>
            1, 2, 3 are already seen: skip
          </Label>
          <Label x={620} y={CY} anchor="start" size="sm" tone="warning" wrap={360} show={s === 4} delay={1.4}>
            no edges, still its own piece
          </Label>
          <Label x={620} y={CY} anchor="start" size="sm" tone="ink" wrap={360} show={s === 5} delay={0.4}>
            each vertex marked once: O(V + E)
          </Label>
          <Label x={620} y={CY} anchor="start" size="sm" tone="accent" wrap={360} show={s === 6} delay={0.4}>
            same colour = connected
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>Count components</Label>
          <Label x={500} y={320} size="sm" mono tone="accent" wrap={820}>for every vertex: if unseen, count += 1 and DFS from it</Label>
          <Label x={500} y={380} size="sm" tone="info" wrap={820}>one DFS marks exactly one component</Label>
          <Label x={500} y={440} size="sm" tone="success" wrap={820}>the shared seen set stops double counting</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={820}>O(V + E) · BFS works just as well inside</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Paint each piece',
  steps: [
    { caption: 'This graph is in separate pieces. Each piece is a **connected component**: vertices that can all reach each other, with no edge leading outside. How many are there?', duration: 9500 },
    { caption: 'One DFS only reaches its own piece, so loop over **every** vertex. Vertex 0 is unseen: count becomes 1, and DFS from 0 marks its whole component: 0, 1, 2, 3.', duration: 11000 },
    { caption: 'The loop moves on to 1, 2 and 3. They are already in `seen`, so they are skipped: their component was counted once already.', duration: 9000 },
    { caption: 'Vertex 4 is unseen, so no earlier DFS reached it: it must start a **new** component. Count 2, and DFS marks 4 and 5.', duration: 9500 },
    {
      caption: '5 is seen, skip. Vertex 6 is unseen: count **3**, and its DFS marks only itself. A vertex with no edges is a component on its own.',
      duration: 10000,
      checkpoint: {
        prompt: 'The loop reaches vertex 6, which has no edges at all and has not been seen. What happens to the count?',
        options: ['Nothing: it has no edges', 'It becomes 3', 'It goes back to 1'],
        answer: 1,
        explanation: 'Every unseen vertex starts a new component, even an isolated one. The count becomes 3.',
      },
    },
    { caption: 'The loop ends: **3** components. One `seen` set is shared by every search, so each vertex is marked once and each edge checked from both ends: **O(V + E)**.', duration: 9500 },
    { caption: 'Store the component number as you mark each vertex, and "are u and v connected?" becomes one comparison: same number, same piece. BFS works just as well as DFS inside the loop.', duration: 10000 },
    { caption: 'Interview answer: a connected component is a separate piece of the graph. Loop over all vertices; each unseen one starts a new component and a DFS from it marks the whole piece. Shared seen set, O(V + E).', duration: 10500 },
  ],
  Scene,
});
