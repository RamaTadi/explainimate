'use client';
import { CodeBlock, Counter, Graph, Label, Queue, SceneTitle, Travel, defineChapter, useLessonClock, type GraphNode, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   vertices ink · the vertex being popped accent · items waiting in the queue info
 *   vertices in the seen set success · a repeat (revisit or duplicate) danger
 */

const POS: Record<string, Point> = { A: [150, 320], B: [360, 220], C: [360, 430] };
const P = (id: string): Point => POS[id] ?? [0, 0];

interface QI {
  id: string;
  label: string;
  repeat?: boolean;
}
interface State {
  queue: QI[];
  cur?: string;
  seen?: string[];
  pushes?: number;
  line: number[];
  fly?: [string, number][]; // [from vertex, queue slot] for items pushed this step
}
const q = (...xs: [string, string, boolean?][]): QI[] => xs.map(([id, label, repeat]) => ({ id, label, repeat }));
const STATES: Record<number, State> = {
  0: { queue: q(['a0', 'A']), pushes: 1, line: [] },
  1: { queue: q(['b0', 'B'], ['c0', 'C']), cur: 'A', pushes: 3, line: [], fly: [['A', 0], ['A', 1]] },
  2: { queue: q(['c0', 'C'], ['a1', 'A', true], ['c1', 'C', true]), cur: 'B', pushes: 5, line: [], fly: [['B', 1], ['B', 2]] },
  3: { queue: q(['c1', 'C', true], ['a2', 'A', true], ['b1', 'B', true], ['b2', 'B', true], ['c2', 'C', true]), cur: 'A', pushes: 9, line: [], fly: [['C', 1], ['C', 2], ['A', 3], ['A', 4]] },
  4: { queue: q(['a0', 'A']), seen: ['A'], line: [1, 2] },
  5: { queue: q(['b0', 'B'], ['c0', 'C']), cur: 'A', seen: ['A', 'B', 'C'], line: [4, 5, 6, 7, 8], fly: [['A', 0], ['A', 1]] },
  6: { queue: [], seen: ['A', 'B', 'C'], line: [6] },
  7: { queue: q(['c0', 'C'], ['c1', 'C', true]), cur: 'B', seen: ['A', 'B'], line: [], fly: [['B', 1]] },
  8: { queue: [], seen: ['A', 'B', 'C'], line: [] },
};

const CODE = 'seen = {start}\nq = deque([start])\nwhile q:\n    u = q.popleft()\n    for v in graph[u]:\n        if v not in seen:\n            seen.add(v)\n            q.append(v)';
const QX = 40;
const QY = 640;
const SLOT = 72;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 9;
  const st = c.pick(STATES);
  const withSeen = s >= 4;

  const tone = (id: string): Tone | undefined => {
    if (id === st.cur) return 'accent';
    if (withSeen && st.seen?.includes(id)) return 'success';
    if (s === 0) return 'danger';
    return undefined;
  };
  const nodes: GraphNode[] = ['A', 'B', 'C'].map((id) => ({ id, x: P(id)[0], y: P(id)[1], tone: tone(id) }));
  const edges = [
    { from: 'A', to: 'B', tone: (s === 0 ? 'danger' : 'muted') as Tone },
    { from: 'B', to: 'C', tone: (s === 0 ? 'danger' : 'muted') as Tone },
    { from: 'A', to: 'C', tone: (s === 0 ? 'danger' : 'muted') as Tone },
  ];

  return (
    <>
      <SceneTitle sub="a cycle sends a forgetful traversal round and round">Why graphs need a visited set</SceneTitle>

      {!card && (
        <>
          <Graph nodes={nodes} edges={edges} r={34} />
          <Label x={255} y={530} size="sm" tone="danger" show={s === 0} delay={0.5}>
            cycle: A → B → C → A
          </Label>

          {/* left half of the story: no memory */}
          <Label x={500} y={200} anchor="start" size="sm" tone="muted" wrap={460} show={s <= 3}>
            tree BFS rule: queue every neighbour
          </Label>
          <Counter x={720} y={330} value={st.pushes ?? 0} size="xl" tone={s === 3 ? 'danger' : 'ink'} label="pushes so far" show={s <= 3} />
          <Label x={720} y={450} size="sm" tone="danger" wrap={440} show={s === 3} delay={1.2}>
            the queue grows by one on every pop: it never empties
          </Label>

          {/* the fix */}
          <CodeBlock x={480} y={150} w={500} lineH={34} code={CODE} highlight={st.line} focus={st.line.length > 0} show={withSeen && s <= 6} />
          <Label x={500} y={480} anchor="start" size="sm" mono tone="success" show={withSeen && s <= 8}>
            {`seen = {${(st.seen ?? []).join(', ')}}`}
          </Label>
          <Label x={500} y={530} anchor="start" size="sm" tone="success" wrap={460} show={s === 6} delay={0.6}>
            B and C find only seen neighbours: 3 pops, done
          </Label>
          <Label x={500} y={230} anchor="start" size="sm" tone="danger" wrap={470} show={s === 7} delay={0.3}>
            mark on pop instead: C is waiting but not yet marked, so B queues it again
          </Label>
          <Label x={500} y={330} anchor="start" size="sm" tone="success" wrap={470} show={s === 7} delay={1.4}>
            mark on queue: every vertex enters exactly once
          </Label>
          <Label x={500} y={230} anchor="start" size="sm" tone="ink" wrap={470} show={s === 8}>
            each vertex once, each edge from both ends: O(V + E)
          </Label>
          <Label x={500} y={330} anchor="start" size="sm" tone="muted" wrap={470} show={s === 8} delay={0.8}>
            depth-first search needs the same set
          </Label>

          {/* pushes travel from the popped vertex into the queue */}
          {(st.fly ?? []).map(([from, k], n) => {
            const it = st.queue[k];
            if (!it) return null;
            return <Travel key={`t${s}${it.id}`} path={[P(from), [QX + 8 + k * SLOT + SLOT / 2, QY]]} label={it.label} tone={it.repeat ? 'danger' : 'info'} duration={0.9} delay={0.3 + n * 0.35} absorb />;
          })}
          <Queue items={st.queue.map((it) => ({ id: it.id, label: it.label, tone: (it.repeat ? 'danger' : 'info') as Tone }))} x={QX} y={QY} slot={SLOT} capacity={6} label="queue" show={s <= 7} />
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>Graphs can loop back</Label>
          <Label x={500} y={320} size="sm" tone="danger" wrap={820}>without memory, a cycle is walked forever</Label>
          <Label x={500} y={380} size="sm" mono tone="success" wrap={820}>if v not in seen: seen.add(v); queue v</Label>
          <Label x={500} y={440} size="sm" tone="accent" wrap={820}>mark when you queue, so each vertex enters once</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={820}>O(V + E) time · O(V) space for the set</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Remember where you have been',
  steps: [
    { caption: 'A tree never leads back up, but a graph can: here A, B and C form a **cycle**. Run tree-style BFS on it, queueing every neighbour, and watch what happens.', duration: 9000 },
    { caption: 'Pop A and queue its neighbours B and C. So far this looks fine.', duration: 7000 },
    { caption: 'Pop B and queue its neighbours: A and C. But A was already handled, and C is already waiting. The traversal has started walking in circles.', duration: 10000 },
    {
      caption: 'Pop C, queue A and B; pop A, queue B and C. Every pop takes one item out and puts two in. The queue **never empties**: the program loops forever.',
      duration: 10500,
      checkpoint: {
        prompt: 'Every pop removes one vertex and queues all of its neighbours (two each on this triangle). Will the loop ever stop?',
        options: ['Yes, after every vertex is visited once', 'Yes, after a few rounds', 'No, the queue keeps growing'],
        answer: 2,
        explanation: 'Nothing remembers what was already handled, so each pop puts back more than it takes out.',
      },
    },
    { caption: 'The fix is memory: a **visited set** called `seen`. A Python set answers "is v in it?" in O(1) on average. Start it with the start vertex.', duration: 9000 },
    { caption: 'Pop A. B and C are not in `seen`, so add each one to `seen` **as it is queued**.', duration: 8500 },
    { caption: 'Pop B: A and C are already in `seen`, so both are skipped. Pop C: same. The queue empties after three pops, one per vertex.', duration: 9500 },
    { caption: 'Mark on **queue**, not on pop. If C were marked only when popped, B would see it unmarked while it is still waiting and queue it a **second** time. Marking on entry means each vertex enters exactly once.', duration: 12000 },
    { caption: 'With the set, each vertex is handled once and each edge checked from both ends: **O(V + E)** time and O(V) space. Depth-first search, which goes deep before wide, needs the same set.', duration: 10000 },
    { caption: 'Interview answer: graphs can have cycles, so a traversal without memory revisits vertices forever. A visited set skips anything already reached; marking when you queue keeps every vertex to one visit, O(V + E).', duration: 11000 },
  ],
  Scene,
});
