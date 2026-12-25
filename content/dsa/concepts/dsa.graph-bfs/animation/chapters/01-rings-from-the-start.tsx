'use client';
import { Graph, Highlight, Label, Queue, SceneTitle, Travel, defineChapter, useLessonClock, type GraphNode, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   unreached vertices ink · the vertex being popped accent · reached and waiting in the queue info
 *   finished vertices success · a skipped (already reached) neighbour warning
 */

const POS: Record<string, Point> = {
  S: [110, 370],
  A: [300, 250],
  B: [300, 490],
  C: [490, 250],
  D: [490, 490],
  E: [680, 370],
};
const EDGES: [string, string][] = [
  ['S', 'A'],
  ['S', 'B'],
  ['A', 'C'],
  ['A', 'D'],
  ['B', 'D'],
  ['C', 'E'],
  ['D', 'E'],
];
const P = (id: string): Point => POS[id] ?? [0, 0];
const ORDER = ['S', 'A', 'B', 'C', 'D', 'E'];
const DIST: Record<string, number> = { S: 0, A: 1, B: 1, C: 2, D: 2, E: 3 };
const RING_X = [110, 300, 490, 680];

interface State {
  queue: string[];
  cur?: string;
  reached: string[]; // in order of discovery
  added: string[]; // pushed during this step (they travel to the queue)
  skip?: string;
}
const STATES: Record<number, State> = {
  0: { queue: [], reached: [], added: [] },
  1: { queue: ['S'], reached: ['S'], added: [] },
  2: { queue: ['A', 'B'], cur: 'S', reached: ['S', 'A', 'B'], added: ['A', 'B'] },
  3: { queue: ['B', 'C', 'D'], cur: 'A', reached: ['S', 'A', 'B', 'C', 'D'], added: ['C', 'D'] },
  4: { queue: ['C', 'D'], cur: 'B', reached: ['S', 'A', 'B', 'C', 'D'], added: [], skip: 'D' },
  5: { queue: ['D', 'E'], cur: 'C', reached: ORDER, added: ['E'] },
  6: { queue: [], reached: ORDER, added: [] },
};

const QX = 40;
const QY = 650;
const SLOT = 76;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 9;
  const st = c.pick(STATES);
  const rings = s === 7;

  const tone = (id: string): Tone | undefined => {
    if (rings) return (['accent', 'info', 'success', 'warning'] as Tone[])[DIST[id] ?? 0];
    if (id === st.cur) return 'accent';
    if (id === st.skip) return 'warning';
    if (st.queue.includes(id)) return 'info';
    if (st.reached.includes(id)) return 'success';
    return undefined;
  };
  const nodes: GraphNode[] = ORDER.map((id) => ({ id, x: P(id)[0], y: P(id)[1], tone: tone(id) }));
  const short = s === 8 ? new Set(['S-A', 'A-C', 'C-E']) : new Set<string>();
  const edges = EDGES.map(([a, b]) => ({ from: a, to: b, tone: short.has(`${a}-${b}`) ? ('accent' as Tone) : st.cur && (a === st.cur || b === st.cur) && !rings && s <= 5 ? ('ink' as Tone) : ('muted' as Tone) }));

  return (
    <>
      <SceneTitle sub="a queue explores the graph in rings">Breadth-first search (BFS)</SceneTitle>

      {!card && (
        <>
          {/* distance rings, as columns: every vertex in a column is the same number of edges from S */}
          {RING_X.map((x, d) => (
            <Highlight key={`ring${d}`} x={x} y={370} w={130} h={d === 0 || d === 3 ? 110 : 350} tone={(['accent', 'info', 'success', 'warning'] as Tone[])[d]} label={`${d} edge${d === 1 ? '' : 's'}`} labelPos="bottom" show={rings} delay={d * 0.6} />
          ))}

          <Graph nodes={nodes} edges={edges} r={32} />

          {/* distance badges */}
          {ORDER.map((id) => (
            <Label key={`d${id}`} x={P(id)[0]} y={P(id)[1] + (P(id)[1] > 370 ? 54 : -54)} size="xs" mono tone="muted" show={st.reached.includes(id) && !rings} delay={st.added.includes(id) ? 0.9 : 0}>
              {`d=${DIST[id]}`}
            </Label>
          ))}

          {/* the dist dictionary */}
          <Label x={790} y={180} anchor="start" size="sm" mono tone="muted" show={s >= 1 && s <= 6}>
            dist
          </Label>
          {st.reached.map((id, k) => (
            <Label key={`dl${id}`} x={790} y={225 + k * 40} anchor="start" size="sm" mono tone={st.added.includes(id) ? 'info' : 'ink'} show={s >= 1 && s <= 6} delay={st.added.includes(id) ? 0.9 : 0}>
              {`${id}: ${DIST[id]}`}
            </Label>
          ))}

          {/* newly reached vertices travel into the back of the queue */}
          {st.added.map((id) => {
            const slot = st.queue.indexOf(id);
            return <Travel key={`t${s}${id}`} path={[P(id), [QX + 8 + slot * SLOT + SLOT / 2, QY]]} label={id} tone="info" duration={0.9} delay={0.4 + st.added.indexOf(id) * 0.3} absorb />;
          })}
          <Queue items={st.queue.map((id) => ({ id, label: id, tone: 'info' as Tone }))} x={QX} y={QY} slot={SLOT} capacity={5} label="queue" show={s >= 1 && s <= 6} />

          <Label x={500} y={QY} anchor="start" size="sm" tone="warning" wrap={470} show={s === 4} delay={0.8}>
            D is already in dist: skip it, do not queue it twice
          </Label>
          <Label x={500} y={QY} anchor="start" size="sm" tone="success" wrap={470} show={s === 6} delay={0.4}>
            D and E find only reached neighbours; the queue empties
          </Label>
          <Label x={60} y={660} anchor="start" size="sm" tone="ink" wrap={900} show={s === 7} delay={2.4}>
            ring d leaves the queue before ring d + 1
          </Label>
          <Label x={60} y={640} anchor="start" size="sm" tone="accent" wrap={900} show={s === 8} delay={0.5}>
            first route to reach E: S → A → C → E, 3 edges
          </Label>
          <Label x={60} y={700} anchor="start" size="sm" tone="muted" wrap={900} show={s === 8} delay={1.5}>
            cost: O(V + E)
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>BFS = queue + dist</Label>
          <Label x={500} y={320} size="sm" mono tone="info" wrap={820}>pop from the front, queue each unreached neighbour</Label>
          <Label x={500} y={380} size="sm" tone="warning" wrap={820}>mark a vertex when you queue it, never twice</Label>
          <Label x={500} y={440} size="sm" tone="accent" wrap={820}>rings leave in order, so the first distance is the shortest</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={820}>O(V + E) time · unweighted graphs only</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Rings from the start',
  steps: [
    { caption: 'What is the **fewest number of edges** from S to E? **Breadth-first search** (BFS) answers by exploring in rings: S, then everything 1 edge away, then 2, and so on.', duration: 9000 },
    { caption: 'Start with S in a **queue** (first in, first out) and in a dictionary `dist`, which records the distance of every vertex reached so far: `dist[S] = 0`.', duration: 9000 },
    { caption: 'Pop S from the front. Its neighbours A and B are not in `dist`, so each gets distance 0 + 1 = **1** and joins the back of the queue.', duration: 10000 },
    { caption: 'Pop A. S is already in `dist`, so skip it. C and D are new: distance 1 + 1 = **2**, and they queue up behind B.', duration: 10000 },
    { caption: 'Pop B. Its neighbours S and D are both already in `dist`. D is **skipped**: because we mark a vertex when we queue it, nothing enters the queue twice.', duration: 10500 },
    {
      caption: 'Pop C. Its neighbour E is new, so `dist[E] = dist[C] + 1` = **3**, and E joins the queue.',
      duration: 9000,
      checkpoint: {
        prompt: 'C has distance 2 and is popped. Its neighbour E has not been reached yet. What distance does E get?',
        options: ['2', '3', '4'],
        answer: 1,
        explanation: 'One more than the vertex it was reached from: dist[C] + 1 = 3.',
      },
    },
    { caption: 'Pop D, then E. Every neighbour is already in `dist`, so nothing new is queued. The queue empties and BFS stops: every vertex got exactly one distance.', duration: 9500 },
    { caption: 'Why it works: the queue is first in, first out, so **all** of ring 1 leaves before any of ring 2, and ring 2 before ring 3. BFS spreads out one ring at a time.', duration: 11500 },
    { caption: 'So the **first** time BFS reaches a vertex, it came by the fewest edges: that is its **shortest path** in an unweighted graph. Each vertex is queued once and each edge checked from both ends: **O(V + E)**.', duration: 12000 },
    { caption: 'Interview answer: BFS uses a queue to explore ring by ring and marks vertices when they are queued. In an unweighted graph the first visit to a vertex is by the fewest edges, so it finds shortest paths in O(V + E).', duration: 11000 },
  ],
  Scene,
});
