'use client';
import { Box, Graph, Label, SceneTitle, Swimlane, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   thread T1 info · thread T2 accent · locks A and B ink
 *   a condition that holds / the deadlock danger · a condition broken / no deadlock success
 */

const COND = [
  { k: 'me', label: 'mutual exclusion', what: 'a resource has one owner at a time', fix: 'share it (e.g. read-only data)' },
  { k: 'hw', label: 'hold and wait', what: 'keep what you hold while asking for more', fix: 'take all locks at once' },
  { k: 'np', label: 'no preemption', what: 'nothing can be taken away', fix: 'give up and retry on timeout' },
  { k: 'cw', label: 'circular wait', what: 'the waiting forms a cycle', fix: 'one global lock order' },
];

const P = { T1: [120, 290], A: [330, 290], T2: [330, 500], B: [120, 500] } as const;

type E = GraphEdge;
const held = (lock: string, t: string, tone: Tone): E => ({ from: lock, to: t, label: 'held by', tone });
const waits = (t: string, lock: string, tone: Tone): E => ({ from: t, to: lock, label: 'waits', dashed: true, tone });

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;
  const broken = s >= 1 && s <= 4 ? s - 1 : -1;
  const dead = s === 0;

  const edges = c.pick<E[]>({
    0: [held('A', 'T1', 'danger'), held('B', 'T2', 'danger'), waits('T1', 'B', 'danger'), waits('T2', 'A', 'danger')],
    1: [{ from: 'A', to: 'T1', label: 'reads', tone: 'success' }, { from: 'A', to: 'T2', label: 'reads', tone: 'success' }],
    2: [held('A', 'T1', 'info'), held('B', 'T1', 'info'), waits('T2', 'A', 'accent')],
    3: [held('A', 'T1', 'info'), held('B', 'T1', 'info')],
    4: [held('A', 'T1', 'info'), held('B', 'T1', 'info'), waits('T2', 'A', 'accent')],
  });
  const nodes: GraphNode[] = [
    { id: 'T1', label: 'T1', x: P.T1[0], y: P.T1[1], r: 40, tone: dead ? 'danger' : 'info' },
    { id: 'A', label: 'A', x: P.A[0], y: P.A[1], r: 36 },
    { id: 'T2', label: 'T2', x: P.T2[0], y: P.T2[1], r: 40, tone: dead ? 'danger' : 'accent' },
    { id: 'B', label: 'B', x: P.B[0], y: P.B[1], r: 36 },
  ];
  const verdict = c.pick<{ text: string; tone: Tone }>({
    0: { text: 'all four hold: deadlock', tone: 'danger' },
    1: { text: 'no lock needed: nobody waits', tone: 'success' },
    2: { text: 'T2 waits holding nothing', tone: 'success' },
    3: { text: 'T2 let go of B and will retry', tone: 'success' },
    4: { text: 'both take A first: no cycle', tone: 'success' },
  });

  return (
    <>
      <SceneTitle sub="all four must hold; break one and deadlock is impossible">The four deadlock conditions</SceneTitle>

      <Swimlane x={20} y={150} w={430} h={540} title={dead ? 'deadlocked' : 'one condition broken'} tone={dead ? 'danger' : 'success'} active show={main} />
      <Graph nodes={nodes} edges={edges} directed show={main} />
      <Label x={235} y={640} size="sm" tone={verdict.tone} wrap={400} show={main}>
        {verdict.text}
      </Label>

      {COND.map((r, i) => {
        const off = broken === i;
        const tone: Tone = off ? 'success' : 'danger';
        const dim = broken >= 0 && !off;
        return (
          <g key={r.k} opacity={dim ? 0.35 : 1}>
            <Box x={505} y={215 + i * 125} w={60} h={60} label={off ? '✗' : '✓'} labelSize="md" tone={tone} fill="soft" show={main} delay={s === 0 ? 0.2 * i : 0} glow={off} glowTone="success" />
            <Box x={760} y={215 + i * 125} w={420} h={100} label={r.label} sub={off ? `broken: ${r.fix}` : r.what} labelSize="sm" tone={tone} fill={off ? 'soft' : 'surface'} show={main} delay={s === 0 ? 0.2 * i : 0} />
          </g>
        );
      })}

      {/* step 5: summary */}
      {COND.map((r, i) => (
        <Box key={`sum-${r.k}`} x={500} y={210 + i * 110} w={860} h={90} label={r.label} sub={`break it: ${r.fix}`} labelSize="sm" tone={i === 3 ? 'success' : 'ink'} fill={i === 3 ? 'soft' : 'surface'} show={s === 5} delay={0.2 * i} glow={i === 3} glowTone="success" />
      ))}
      <Label x={500} y={660} size="sm" tone="muted" wrap={820} show={s === 5} delay={1}>
        In practice: a lock order is the usual cure; timeouts and retries come second.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        Deadlock needs mutual exclusion, hold and wait, no preemption and circular wait, all at once. Break any one and deadlock cannot happen; a fixed lock order breaks circular wait.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Break one condition',
  steps: [
    { caption: 'The classic deadlock: T1 holds A and waits for B, T2 holds B and waits for A. It needs **four conditions** to hold at the same time, called the Coffman conditions. Here all four are ticked.', duration: 12500 },
    { caption: '**Mutual exclusion**: a resource has one owner at a time. Break it by making the resource shareable, for example data that is only read needs no lock. Often impossible: most locks exist precisely to give one owner.', duration: 14000 },
    { caption: '**Hold and wait**: a thread keeps what it has while asking for more. Break it by taking every lock you need **at once**, or none. Now T2 waits while holding nothing, so it blocks no one.', duration: 13500 },
    { caption: '**No preemption**: nothing can be taken away from its owner. Break it by letting a thread give up: try for the second lock with a timeout, and if it fails, **release** what you hold and retry later.', duration: 13500 },
    {
      caption: '**Circular wait**: the waiting forms a cycle. Break it with one **global lock order**: everyone takes A before B. The thread that waits for A holds nothing, so the arrows can never close into a loop.',
      duration: 14000,
      checkpoint: {
        prompt: 'Which rule breaks circular wait?',
        options: ['Make every lock reentrant', 'Every thread takes locks in the same fixed order', 'Give T1 a higher priority than T2'],
        answer: 1,
        explanation: 'With one global order (A before B), a thread can only wait for a lock that comes later than every lock it holds, so the chain of waiting can never loop back on itself.',
      },
    },
    { caption: 'Each condition has its own cure. In real code a **fixed lock order** is the usual one; timeouts with back-off come second; sharing and all-at-once locking fit only some designs.', duration: 12000 },
    { caption: 'The interview answer: deadlock needs mutual exclusion, hold and wait, no preemption and circular wait at once. Remove any one and it cannot happen; a global lock order removes circular wait.', duration: 10500 },
  ],
  Scene,
});
