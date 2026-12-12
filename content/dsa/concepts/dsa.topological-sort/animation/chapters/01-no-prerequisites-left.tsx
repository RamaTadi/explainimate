'use client';
import { Cells, Graph, Label, Queue, SceneTitle, Travel, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   waiting task plain · ready (in-degree 0, in the queue) info · placed in the order success
 *   edge being removed accent · stuck in a cycle danger
 */

const POS: Record<string, [number, number]> = { A: [560, 250], C: [720, 250], E: [880, 250], B: [560, 470], D: [720, 470], F: [880, 470] };
const EDGES: [string, string][] = [['A', 'C'], ['A', 'D'], ['B', 'D'], ['C', 'E'], ['D', 'F'], ['F', 'E']];
const BACK: [string, string] = ['E', 'D'];

interface Frame {
  indeg: Record<string, number>;
  queue: string[];
  out: string[];
  gone: string[]; // edges already removed, as "X>Y"
  cut?: string[]; // edges removed in this step
  stuck?: string[];
}
const START = { A: 0, B: 0, C: 1, D: 2, E: 2, F: 1 };
const F: Record<number, Frame> = {
  0: { indeg: START, queue: [], out: [], gone: [] },
  2: { indeg: START, queue: ['A', 'B'], out: [], gone: [] },
  3: { indeg: { ...START, C: 0, D: 1 }, queue: ['B', 'C'], out: ['A'], gone: ['A>C', 'A>D'], cut: ['A>C', 'A>D'] },
  4: { indeg: { ...START, C: 0, D: 0 }, queue: ['C', 'D'], out: ['A', 'B'], gone: ['A>C', 'A>D', 'B>D'], cut: ['B>D'] },
  5: { indeg: { A: 0, B: 0, C: 0, D: 0, E: 1, F: 0 }, queue: ['F'], out: ['A', 'B', 'C', 'D'], gone: ['A>C', 'A>D', 'B>D', 'C>E', 'D>F'], cut: ['C>E', 'D>F'] },
  6: { indeg: { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 }, queue: [], out: ['A', 'B', 'C', 'D', 'F', 'E'], gone: ['A>C', 'A>D', 'B>D', 'C>E', 'D>F', 'F>E'], cut: ['F>E'] },
  7: { indeg: { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 }, queue: [], out: ['A', 'B', 'C', 'D', 'F', 'E'], gone: [] },
  8: { indeg: { A: 0, B: 0, C: 0, D: 1, E: 1, F: 1 }, queue: [], out: ['A', 'B', 'C'], gone: ['A>C', 'A>D', 'B>D', 'C>E'], stuck: ['D', 'E', 'F'] },
  9: { indeg: { A: 0, B: 0, C: 0, D: 0, E: 0, F: 0 }, queue: [], out: ['A', 'B', 'C', 'D', 'F', 'E'], gone: [] },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const f = c.pick(F);
  const cyc = s === 8;
  const all = cyc ? [...EDGES, BACK] : EDGES;
  const nodes: GraphNode[] = Object.entries(POS).map(([id, [x, y]]) => {
    let tone: Tone | undefined;
    if (f.out.includes(id)) tone = 'success';
    else if (f.queue.includes(id)) tone = 'info';
    if (f.stuck?.includes(id)) tone = 'danger';
    return { id, x, y, tone };
  });
  const edges: GraphEdge[] = all.map(([a, b]) => {
    const k = `${a}>${b}`;
    const tone: Tone = f.cut?.includes(k) ? 'accent' : f.gone.includes(k) ? 'faint' : f.stuck?.includes(a) && f.stuck.includes(b) ? 'danger' : 'muted';
    return { from: a, to: b, tone, dashed: f.gone.includes(k) && !f.cut?.includes(k), directed: true };
  });
  const last = f.out[f.out.length - 1];

  return (
    <>
      <SceneTitle sub="an edge X → Y means X must come before Y">Topological sort (Kahn&apos;s algorithm)</SceneTitle>

      <Graph nodes={nodes} edges={edges} r={32} directed />

      {/* in-degree badges */}
      {Object.entries(POS).map(([id, [x, y]]) => (
        <Label key={`in${id}`} x={x} y={y < 400 ? y - 56 : y + 56} size="xs" mono tone={(f.indeg[id] ?? 0) === 0 ? 'info' : 'muted'} show={s >= 1 && s <= 8 && !f.out.includes(id)}>
          {`in ${f.indeg[id] ?? 0}`}
        </Label>
      ))}

      {/* a node leaves the graph and lands in the order */}
      {s >= 3 && s <= 6 && last && (
        <Travel key={`go${s}`} path={[POS[last] ?? [0, 0], [100 + (f.out.length - 1) * 72, 640]]} label={last} tone="success" duration={1} delay={0.2} absorb />
      )}

      <Queue items={f.queue.map((id) => ({ id, label: id, tone: 'info' as Tone }))} x={60} y={470} slot={76} capacity={4} label="ready queue (in-degree 0)" show={s >= 2 && s <= 8} />
      <Cells values={f.out} keys={f.out} x={64} y={640} cell={64} gap={8} label="order" indices={false} show={s >= 2} />

      <Label x={60} y={220} anchor="start" size="sm" tone="muted" wrap={420} show={s === 0} delay={0.4}>
        think of courses: an arrow points from a course to a later course that requires it
      </Label>
      <Label x={60} y={220} anchor="start" size="sm" tone="muted" wrap={420} show={s === 1}>
        in-degree = arrows coming in = prerequisites still waited for
      </Label>
      <Label x={60} y={220} anchor="start" size="sm" tone="info" wrap={420} show={s === 2} delay={0.3}>
        A and B wait for nothing: they can go first
      </Label>
      <Label x={60} y={220} anchor="start" size="sm" tone="accent" wrap={420} show={s >= 3 && s <= 6} delay={0.4}>
        {s === 3 ? 'A is done: C drops to 0, D drops to 1' : s === 4 ? 'B is done: D drops to 0' : s === 5 ? 'C: E drops to 1. D: F drops to 0' : 'F: E drops to 0, then E goes last'}
      </Label>
      <Label x={60} y={220} anchor="start" size="sm" tone="success" wrap={420} show={s === 7}>
        every arrow points forward in the order
      </Label>
      <Label x={60} y={300} anchor="start" size="sm" tone="muted" wrap={420} show={s === 7} delay={0.5}>
        other orders work too, e.g. B before A
      </Label>
      <Label x={60} y={220} anchor="start" size="sm" tone="danger" wrap={420} show={s === 8} delay={0.4}>
        with E → D: D, E, F wait on each other, never reach 0. Only 3 of 6 come out: a cycle
      </Label>
      <Label x={60} y={220} anchor="start" size="sm" tone="ink" wrap={420} show={s === 9}>
        DFS version: reverse the order in which nodes finish
      </Label>
      <Label x={60} y={330} anchor="start" size="sm" tone="ink" wrap={420} show={s === 9} delay={0.5}>
        each node and edge handled once: O(V + E)
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'No prerequisites left',
  steps: [
    { caption: 'Six tasks with dependencies: an arrow X → Y means X must be done before Y. A **topological order** lists them so that **every arrow points forward**.', duration: 8500 },
    { caption: 'Count each node\'s **in-degree**: the number of arrows coming in, that is, how many prerequisites it is still waiting for. D and E each wait for two.', duration: 9000 },
    { caption: '**Kahn\'s algorithm** starts with every node whose in-degree is 0. A and B depend on nothing, so they go into a queue of ready tasks.', duration: 8500 },
    { caption: 'Pop A and append it to the order. A is done, so remove its arrows: C\'s count drops to 0 and C becomes ready; D still waits for one.', duration: 9500 },
    { caption: 'Pop B. Removing B → D drops D to 0, so D joins the queue. A node enters the queue only when **everything pointing at it** is already in the order.', duration: 10000 },
    { caption: 'Pop C (E drops to 1) and D (F drops to 0, F joins).', duration: 7000 },
    { caption: 'Pop F: E drops to 0, joins, and is popped last. The order is A, B, C, D, F, E.', duration: 7500 },
    { caption: 'Check: every arrow goes from earlier to later in the order. There can be several valid orders; B before A works just as well.', duration: 8000 },
    {
      caption: 'Add the arrow E → D. Now D waits for E, E waits for F, F waits for D: none of them ever reaches 0. The queue empties after A, B, C. A short output **proves a cycle**, so no valid order exists.',
      duration: 12500,
      checkpoint: {
        prompt: 'With the extra arrow E → D, Kahn\'s algorithm outputs A, B, C and then the queue is empty. What does that tell you?',
        options: ['The order is A, B, C', 'There is a cycle: D, E and F wait on each other', 'D, E and F can go in any order'],
        answer: 1,
        explanation: 'A node joins the queue only at in-degree 0. Nodes in a cycle always wait for each other, so fewer than all nodes come out.',
      },
    },
    { caption: 'Depth-first search also works: list nodes as they **finish** and reverse the list. Interview answer: count in-degrees, queue the zeros, pop and decrement neighbours; fewer than V nodes out means a cycle. O(V + E).', duration: 12000 },
  ],
  Scene,
});
