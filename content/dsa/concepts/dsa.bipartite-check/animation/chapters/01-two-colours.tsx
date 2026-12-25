'use client';
import { Graph, Highlight, Label, Queue, SceneTitle, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   group 0 info · group 1 warning · uncoloured plain
 *   edge being checked accent · edge inside one group (conflict) danger · verdict success / danger
 */

const POS: Record<string, [number, number]> = { '1': [600, 230], '2': [860, 230], '3': [860, 480], '4': [600, 480] };
const SQUARE: [string, string][] = [['1', '2'], ['2', '3'], ['3', '4'], ['4', '1']];
const DIAG: [string, string] = ['1', '3'];
const GROUP: Tone[] = ['info', 'warning'];

interface Frame {
  color: Record<string, 0 | 1>;
  queue: string[];
  cur?: string;
  check?: [string, string][];
  bad?: [string, string][];
}
const F: Record<number, Frame> = {
  0: { color: {}, queue: [] },
  1: { color: { '1': 0 }, queue: ['1'] },
  2: { color: { '1': 0, '2': 1, '4': 1 }, queue: ['2', '4'], cur: '1', check: [['1', '2'], ['4', '1']] },
  3: { color: { '1': 0, '2': 1, '4': 1, '3': 0 }, queue: ['4', '3'], cur: '2', check: [['1', '2'], ['2', '3']] },
  4: { color: { '1': 0, '2': 1, '4': 1, '3': 0 }, queue: [], check: [] },
  5: { color: { '1': 0, '2': 1, '4': 1, '3': 1 }, queue: ['2', '4', '3'], cur: '1', check: [['1', '2'], ['4', '1'], ['1', '3']] },
  6: { color: { '1': 0, '2': 1, '4': 1, '3': 1 }, queue: ['4', '3'], cur: '2', bad: [['2', '3']] },
  7: { color: { '1': 0, '2': 1, '4': 1, '3': 1 }, queue: [], bad: [['1', '2'], ['2', '3'], ['1', '3']] },
  8: { color: { '1': 0, '2': 1, '4': 1, '3': 0 }, queue: [] },
};

const has = (list: [string, string][] | undefined, a: string, b: string) => !!list?.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const f = c.pick(F);
  const withDiag = s >= 5 && s <= 7;
  const nodes: GraphNode[] = Object.entries(POS).map(([id, [x, y]]) => {
    const col = f.color[id];
    return { id, x, y, tone: col === undefined ? undefined : GROUP[col] };
  });
  const edges: GraphEdge[] = [...SQUARE, ...(withDiag ? [DIAG] : [])].map(([a, b]) => ({
    from: a,
    to: b,
    tone: has(f.bad, a, b) ? 'danger' : has(f.check, a, b) ? 'accent' : 'muted',
  }));
  const cur = f.cur ? POS[f.cur] : undefined;

  return (
    <>
      <SceneTitle sub="every edge must join the two groups">Bipartite check: two-colouring</SceneTitle>

      {cur && <Highlight x={cur[0]} y={cur[1]} w={96} h={96} radius={48} tone="accent" />}
      <Graph nodes={nodes} edges={edges} r={34} />

      {/* the two groups */}
      <Label x={60} y={190} anchor="start" size="sm" tone="info" show={s >= 1} delay={0.2}>colour 0 = group A</Label>
      <Label x={60} y={230} anchor="start" size="sm" tone="warning" show={s >= 2} delay={0.4}>colour 1 = group B</Label>
      <Label x={60} y={290} anchor="start" size="sm" tone="muted" wrap={420} show={s >= 2 && s <= 3} delay={0.6}>
        rule: a new neighbour gets the opposite colour
      </Label>

      <Queue items={f.queue.map((id) => ({ id, label: id, tone: GROUP[f.color[id] ?? 0] }))} x={60} y={640} slot={76} capacity={4} label="BFS queue" show={s >= 1 && s <= 6} />

      <Label x={60} y={330} anchor="start" size="sm" tone="success" wrap={420} show={s === 4} delay={0.4}>
        no edge joins equal colours: bipartite
      </Label>
      <Label x={60} y={390} anchor="start" size="sm" mono tone="success" show={s === 4} delay={0.8}>
        A = {'{1, 3}'}   B = {'{2, 4}'}
      </Label>
      <Label x={60} y={330} anchor="start" size="sm" tone="accent" wrap={420} show={s === 5}>
        add the edge 1 – 3 and run again
      </Label>
      <Label x={60} y={330} anchor="start" size="sm" tone="danger" wrap={420} show={s === 6} delay={0.4}>
        2 and 3 are both colour 1 and share an edge: not bipartite
      </Label>
      <Label x={60} y={330} anchor="start" size="sm" tone="danger" wrap={420} show={s === 7}>
        triangle 1 – 2 – 3 has 3 edges: an odd cycle
      </Label>
      <Label x={60} y={420} anchor="start" size="sm" tone="muted" wrap={420} show={s === 7} delay={0.5}>
        going round: 1 gets 0, 2 gets 1, 3 gets 0, then 1 would need 1
      </Label>
      <Label x={60} y={510} anchor="start" size="sm" tone="ink" wrap={420} show={s === 7} delay={1}>
        bipartite exactly when there is no odd cycle
      </Label>
      <Label x={60} y={330} anchor="start" size="sm" tone="ink" wrap={420} show={s === 8}>
        start a BFS from every uncoloured node, so separate pieces are checked too
      </Label>
      <Label x={60} y={440} anchor="start" size="sm" tone="ink" wrap={420} show={s === 8} delay={0.5}>
        each node coloured once, each edge checked: O(V + E)
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two colours, every edge across',
  steps: [
    { caption: 'A graph is **bipartite** if its nodes split into two groups so that **every edge joins the two groups**. Is this square one? Colour each node 0 or 1, one colour per group.', duration: 9000 },
    { caption: 'Start breadth-first search (BFS) at node 1 and give it colour 0, group A. It waits in the queue.', duration: 7000 },
    { caption: 'Pop 1. Its neighbours 2 and 4 must be in the other group, so they get the **opposite colour**, 1, and join the queue.', duration: 8500 },
    { caption: 'Pop 2. Neighbour 1 has colour 0, different from 2: fine. Neighbour 3 has no colour yet, so it gets 0 and joins the queue.', duration: 8500 },
    { caption: 'Pop 4 and 3: every neighbour has the other colour. The queue empties with no conflict, so the square is **bipartite**: groups {1, 3} and {2, 4}.', duration: 9500 },
    { caption: 'Now add the edge 1 – 3 and run again. Pop 1: its neighbours 2, 4 **and 3** all get colour 1.', duration: 8000 },
    {
      caption: 'Pop 2. Its neighbour 3 already has colour 1, the **same** as 2. An edge inside one group: the graph is **not bipartite**.',
      duration: 9500,
      checkpoint: {
        prompt: 'Node 1 has colour 0; nodes 2, 4 and 3 all got colour 1. BFS pops 2 and looks at its neighbour 3. What happens?',
        options: ['3 is recoloured to 0', 'Conflict: 2 and 3 share an edge and a colour, so not bipartite', 'Nothing, 3 is already coloured'],
        answer: 1,
        explanation: 'Colours are forced once the start is fixed, so recolouring cannot help. A same-colour edge proves no split exists.',
      },
    },
    { caption: 'Why: 1, 2, 3 form a triangle, a cycle with **three** edges. Colours must alternate around a cycle, and an odd cycle returns to its start needing the other colour. A graph is bipartite exactly when it has **no odd cycle**.', duration: 11500 },
    { caption: 'A graph may come in separate pieces, so start a new BFS from every node still uncoloured. Interview answer: two-colour with BFS, opposite colour for each new neighbour, a same-colour edge means not bipartite; O(V + E).', duration: 11000 },
  ],
  Scene,
});
