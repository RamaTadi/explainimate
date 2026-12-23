'use client';
import { Box, Graph, Label, SceneTitle, Travel, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   threads ink · waiting arrows muted · the detector's scan warning
 *   the cycle danger · the victim accent · threads that finish success
 * Arrow A → B means "A waits for a lock that B holds". Lock names are illustrative.
 */

const POS = { T1: [330, 270], T2: [600, 270], T3: [465, 480], T4: [150, 480] } satisfies Record<string, Point>;
const EDGES: { from: string; to: string; label: string; cycle: boolean }[] = [
  { from: 'T1', to: 'T2', label: 'L2', cycle: true },
  { from: 'T2', to: 'T3', label: 'L3', cycle: true },
  { from: 'T3', to: 'T1', label: 'L1', cycle: true },
  { from: 'T4', to: 'T1', label: 'L1', cycle: false },
];
// threads gone from the graph, by step
const GONE: Record<number, string[]> = { 0: [], 4: ['T3'], 5: ['T3', 'T2'], 6: ['T3', 'T2', 'T1', 'T4'], 7: [] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const graph = s <= 5;
  const cycleShown = s === 3;
  const gone = c.pick(GONE);

  const toneOf = (id: string): Tone | undefined => {
    if (s === 4 && id === 'T2') return 'success';
    if (s === 5 && (id === 'T1' || id === 'T4')) return 'success';
    if (s === 4 && id === 'T3') return 'accent';
    if (cycleShown) return id === 'T4' ? 'warning' : 'danger';
    return undefined;
  };
  const nodes: GraphNode[] = (Object.entries(POS) as [string, Point][])
    .filter(([id]) => !gone.includes(id))
    .map(([id, [x, y]]) => ({ id, x, y, r: 48, tone: toneOf(id) }));
  const edges: GraphEdge[] = EDGES.filter((e) => !gone.includes(e.to) && !gone.includes(e.from) && !(s === 5 && e.to === 'T1')).map((e) => ({
    from: e.from,
    to: e.to,
    label: s <= 1 ? e.label : undefined,
    directed: true,
    tone: cycleShown && e.cycle ? 'danger' : 'muted',
  }));

  const scanPath: Point[] = [POS.T4, POS.T1, POS.T2, POS.T3, POS.T1];

  return (
    <>
      <SceneTitle sub="let it happen, notice it, break it">Deadlock detection</SceneTitle>

      <Graph nodes={nodes} edges={edges} r={48} show={graph} />
      <Label x={380} y={630} size="xs" tone="faint" show={graph}>
        A → B: A waits for a lock that B holds
      </Label>

      {/* the detector's walk */}
      {s === 2 && <Travel key="scan" path={scanPath} label="scan" tone="warning" size="xs" delay={0.6} duration={4.5} glow />}

      {/* side panel */}
      <Label x={830} y={250} size="sm" tone="muted" wrap={270} show={s === 0} delay={0.6}>
        one node per thread
      </Label>
      <Label x={830} y={340} size="sm" tone="muted" wrap={270} show={s === 1} delay={0.3}>
        T1 waits for L2, held by T2. T2 waits for T3. T3 waits for T1.
      </Label>
      <Label x={830} y={300} size="sm" tone="warning" wrap={270} show={s === 2} delay={0.3}>
        follow arrows: T4 → T1 → T2 → T3 → T1
      </Label>
      <Label x={830} y={420} size="sm" tone="warning" wrap={270} show={s === 2} delay={4.8}>
        T1 again: already on the path. A cycle!
      </Label>
      <Label x={830} y={300} size="md" tone="danger" wrap={270} show={s === 3} delay={0.4}>
        deadlocked: T1, T2, T3
      </Label>
      <Label x={830} y={420} size="sm" tone="warning" wrap={270} show={s === 3} delay={0.8}>
        T4 is stuck too, but only waits on the cycle
      </Label>
      <Label x={830} y={300} size="sm" tone="accent" wrap={270} show={s === 4} delay={0.2}>
        victim T3: aborted, its lock L3 released
      </Label>
      <Label x={830} y={420} size="sm" tone="success" wrap={270} show={s === 4} delay={1}>
        T2 gets L3 and finishes
      </Label>
      <Label x={830} y={340} size="sm" tone="success" wrap={270} show={s === 5} delay={0.3}>
        then T1, then T4. T3 is restarted later.
      </Label>

      {/* recovery options */}
      <Box x={290} y={330} w={440} h={210} tag="recovery" label="kill / abort the victim" sub="it starts again from scratch" labelSize="md" tone="accent" fill="soft" show={s === 6} />
      <Box x={750} y={330} w={400} h={210} label="roll back the victim" sub="to an earlier saved point" labelSize="md" tone="accent" fill="surface" show={s === 6} delay={0.4} />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.9}>
        Pick the cheapest to redo: least work done, fewest locks held. Do not always pick the same one, or it starves.
      </Label>
      <Label x={500} y={640} size="sm" tone="ink" wrap={860} show={s === 6} delay={1.5}>
        A database returns a deadlock error to the victim: your code should retry.
      </Label>

      {/* the ostrich */}
      <Box x={270} y={360} w={420} h={260} tone="danger" fill="surface" show={s === 7} />
      <Label x={270} y={290} size="md" show={s === 7}>detect + recover</Label>
      <Label x={270} y={390} size="sm" tone="muted" wrap={360} show={s === 7} delay={0.3}>
        Databases: deadlocks are common and aborting one transaction is cheap.
      </Label>
      <Box x={730} y={360} w={420} h={260} tone="muted" fill="surface" show={s === 7} delay={0.5} />
      <Label x={730} y={290} size="md" show={s === 7} delay={0.5}>ignore it: the ostrich</Label>
      <Label x={730} y={390} size="sm" tone="muted" wrap={360} show={s === 7} delay={0.8}>
        Locks inside your programs on a general OS: rare, and a restart fixes it.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Build a wait-for graph and search it for a cycle. Kill or roll back a victim in the cycle so its locks free the rest.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find the cycle, break it',
  steps: [
    { caption: '**Detection** takes a different bet from prevention: let deadlocks happen, then find them. The system draws a **wait-for graph** with one node per thread.', duration: 9500 },
    { caption: 'An arrow A → B means **A waits for a lock that B holds**. T1 waits for lock L2, which T2 holds. T2 waits for T3, T3 waits for T1, and T4 waits for T1.', duration: 11500 },
    { caption: 'Every so often, or when a wait lasts too long, a detector follows the arrows: a depth-first search. From T4 it goes to T1, T2, T3, and then back to **T1**, a node already on its path.', duration: 12000 },
    {
      caption: 'Coming back to a node on the current path means a **cycle**, and a cycle in the wait-for graph is exactly a deadlock. **T1, T2 and T3** wait for each other forever. T4 is stuck too, but it only waits on the cycle.',
      duration: 13000,
      checkpoint: {
        prompt: 'T1 → T2 → T3 → T1, and T4 → T1. Which threads are part of the deadlock cycle?',
        options: ['All four', 'T1, T2 and T3', 'Only T4'],
        answer: 1,
        explanation: 'The cycle is T1, T2, T3. T4 waits on the cycle but nobody waits on T4; it is freed when the cycle is broken.',
      },
    },
    { caption: '**Recovery** breaks the cycle. Pick a **victim** in it, here T3, and abort it. Its lock L3 is released, so T2 gets L3 and finishes.', duration: 11000 },
    { caption: 'With T2 done, T1 gets L2 and finishes, then T4 gets L1. Everyone else ran; T3 is restarted later.', duration: 9000 },
    { caption: 'Two ways to treat the victim: **kill** it and start over, or **roll it back** to an earlier saved point. Choose the one cheapest to redo. Databases abort a transaction with a deadlock error, so application code should **retry**.', duration: 13000 },
    { caption: 'The **ostrich algorithm** ignores deadlocks entirely: they are rare, and checking costs more than an occasional restart. General-purpose operating systems do this for your program\'s locks; databases detect and recover.', duration: 12500 },
    { caption: 'The interview answer: detection builds a **wait-for graph** and searches it for a cycle. Recovery kills or rolls back a victim in the cycle, which frees its locks for the rest. The ostrich algorithm just ignores rare deadlocks.', duration: 12000 },
  ],
  Scene,
});
