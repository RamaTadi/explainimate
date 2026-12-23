'use client';
import { Box, CodeBlock, Graph, Label, SceneTitle, Swimlane, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   thread T1 info · thread T2 accent · locks A and B ink
 *   "holds" edges in the holder's tone · "waits for" edges dashed · the cycle danger · the fix success
 */

const CODE = `lock_a = Lock()
lock_b = Lock()

def t1():
    with lock_a:
        with lock_b:
            transfer()

def t2():
    with lock_b:
        with lock_a:
            transfer()`;

const FIX = `def t2():               # same order
    with lock_a:
        with lock_b:
            transfer()`;

const P = { T1: [640, 290], A: [880, 290], T2: [880, 540], B: [640, 540] } as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5;
  const cycle = s >= 4 && s <= 5;
  const hl = c.pick<number[]>({ 0: [5, 10], 1: [5], 2: [10], 3: [6], 4: [11], 5: [6, 11] });

  const nodes: GraphNode[] = [
    { id: 'T1', label: 'T1', x: P.T1[0], y: P.T1[1], r: 44, tone: cycle ? 'danger' : 'info' },
    { id: 'A', label: 'A', x: P.A[0], y: P.A[1], r: 40, tone: s >= 1 ? 'ink' : undefined },
    { id: 'T2', label: 'T2', x: P.T2[0], y: P.T2[1], r: 44, tone: cycle ? 'danger' : 'accent' },
    { id: 'B', label: 'B', x: P.B[0], y: P.B[1], r: 40, tone: s >= 2 ? 'ink' : undefined },
  ];
  const edgeTone = (base: Tone): Tone => (cycle ? 'danger' : base);
  const edges: GraphEdge[] = [
    ...(s >= 1 ? [{ from: 'A', to: 'T1', label: 'held by', tone: edgeTone('info') }] : []),
    ...(s >= 2 ? [{ from: 'B', to: 'T2', label: 'held by', tone: edgeTone('accent') }] : []),
    ...(s >= 3 ? [{ from: 'T1', to: 'B', label: 'waits for', dashed: true, tone: edgeTone('info') }] : []),
    ...(s >= 4 ? [{ from: 'T2', to: 'A', label: 'waits for', dashed: true, tone: edgeTone('accent') }] : []),
  ];

  return (
    <>
      <SceneTitle sub="each thread holds what the other needs">Deadlock</SceneTitle>

      <CodeBlock x={15} y={140} w={505} lineH={38} code={CODE} highlight={hl} highlightTone={cycle ? 'danger' : 'accent'} focus show={main} />
      <Swimlane x={540} y={140} w={440} h={560} title="who holds and who waits" tone={cycle ? 'danger' : 'ink'} active={cycle} show={main} />
      <Graph nodes={nodes} edges={edges} directed show={main} />
      <Label x={760} y={650} size="sm" tone="danger" wrap={400} show={cycle} delay={s === 4 ? 1 : 0}>
        a cycle: nobody can ever move
      </Label>

      {/* step 6: the four conditions */}
      {[
        { k: 'me', label: 'mutual exclusion', sub: 'a lock has one owner at a time' },
        { k: 'hw', label: 'hold and wait', sub: 'T1 keeps A while it waits for B' },
        { k: 'np', label: 'no preemption', sub: 'nobody can take A away from T1' },
        { k: 'cw', label: 'circular wait', sub: 'T1 → B → T2 → A → T1' },
      ].map((r, i) => (
        <Box key={r.k} x={i % 2 ? 735 : 265} y={i < 2 ? 270 : 420} w={430} h={110} label={r.label} sub={r.sub} labelSize="sm" tone="danger" fill="soft" show={s === 6} delay={0.25 * i} />
      ))}
      <Label x={500} y={550} size="sm" tone="muted" wrap={820} show={s === 6} delay={1.2}>
        All four must hold at once. Break any one and deadlock cannot happen.
      </Label>

      {/* step 7: the fix: one global lock order */}
      <CodeBlock x={150} y={170} w={700} lineH={44} code={FIX} highlight={[2, 3]} highlightTone="success" show={s === 7} />
      <Label x={500} y={430} size="sm" tone="success" wrap={780} show={s === 7} delay={0.6}>
        Both threads take lock_a first. Whoever gets it also gets lock_b; the other waits holding nothing. No cycle can form.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        Deadlock: threads wait for each other in a cycle, each holding a lock another needs, so none can continue. Prevent it by always taking locks in the same order.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Waiting in a circle',
  steps: [
    { caption: 'Two threads move money between accounts A and B, each protected by its own lock. T1 locks A then B; T2 locks B then A. Each function is correct on its own.', duration: 11000 },
    { caption: 'T1 starts and takes `lock_a`. The arrow from A to T1 means "A is held by T1".', duration: 8000 },
    { caption: 'Before T1 goes further, the operating system switches to T2, which takes `lock_b`.', duration: 8000 },
    { caption: 'T1 continues and asks for `lock_b`. T2 holds it, so T1 **waits**, still holding `lock_a`.', duration: 9000 },
    {
      caption: 'T2 now asks for `lock_a`, which T1 holds, so T2 waits too. Follow the arrows: T1 waits for T2, and T2 waits for T1. That cycle is a **deadlock**.',
      duration: 13000,
      checkpoint: {
        prompt: 'T1 holds lock_a and waits for lock_b. T2 holds lock_b. What happens when T2 asks for lock_a?',
        options: ['T2 gets it after a short wait', 'Both wait forever: neither can release what the other needs', 'Python detects it and raises an error'],
        answer: 1,
        explanation: 'T2 waits for T1, which waits for T2. Neither can reach the code that releases its lock, so both wait forever. Plain locks do not detect this.',
      },
    },
    { caption: 'Nothing crashes and no error appears: the program just **hangs**, using no CPU. That makes deadlocks hard to spot; often it only happens when the timing is unlucky.', duration: 11000 },
    { caption: 'A deadlock needs four conditions at once: **mutual exclusion**, **hold and wait**, **no preemption** (a lock cannot be taken away) and **circular wait**. Remove any one and it cannot happen.', duration: 13500 },
    { caption: 'The simplest cure breaks the circle: every thread takes locks in the **same global order**, here `lock_a` before `lock_b`. The thread that waits for A holds nothing, so no cycle can form.', duration: 13000 },
    { caption: 'The interview answer: a deadlock is a cycle of threads, each holding a resource the next one needs, so none can continue. Always acquiring locks in one fixed order prevents it.', duration: 10000 },
  ],
  Scene,
});
