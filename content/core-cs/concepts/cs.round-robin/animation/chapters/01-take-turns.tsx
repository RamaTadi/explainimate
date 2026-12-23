'use client';
import { Label, Meter, NetNode, Queue, SceneTitle, Timeline, Travel, defineChapter, useLessonClock, type Lane, type QueueItem, type Segment } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   job A (long) info · job B warning · job C success · the CPU ink
 *   a job travelling to the CPU keeps its own tone · overhead danger · the result accent
 * Bursts (8, 2, 1 ms), the 2 ms quantum and the 0.1 ms switch cost are illustrative.
 */

const TONE = { A: 'info', B: 'warning', C: 'success' } as const;
const item = (j: 'A' | 'B' | 'C', left: number): QueueItem => ({ id: j, label: `${j} ${left}`, tone: TONE[j] });
const QUEUE: Record<number, QueueItem[]> = {
  0: [item('A', 8), item('B', 2), item('C', 1)],
  1: [item('B', 2), item('C', 1), item('A', 6)],
  2: [item('C', 1), item('A', 6)],
  3: [item('A', 6)],
  4: [],
};
const RUNNING: Record<number, 'A' | 'B' | 'C'> = { 1: 'A', 2: 'B', 3: 'C', 4: 'A' };
const NOTE: Record<number, string> = {
  1: 'A runs 2 ms, slice over: back of the line',
  2: 'B runs 2 ms and finishes',
  3: 'C runs 1 ms and finishes',
  4: 'only A is left: it runs its last 6 ms',
};

const seg = (j: 'A' | 'B' | 'C', start: number, end: number): Segment => ({ start, end, tone: TONE[j], label: j });
const RR: Segment[] = [seg('A', 0, 2), seg('B', 2, 4), seg('C', 4, 5), seg('A', 5, 11)];
const UNTIL = [0, 2, 4, 5, 11];
const COMPARE: Lane[] = [
  { id: 'q2', label: 'q = 2', segments: RR },
  { id: 'q10', label: 'q = 10', segments: [seg('A', 0, 8), seg('B', 8, 10), seg('C', 10, 11)] },
];

const CPU = { x: 150, y: 250 };
const Q = { x: 290, y: 250 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const live = s <= 4;
  const run = RUNNING[s];

  return (
    <>
      <SceneTitle sub="every ready job gets a fixed slice, in turn">Round robin</SceneTitle>

      <NetNode kind="cpu" x={CPU.x} y={CPU.y} label={run ? `running ${run}` : 'CPU'} tone={run ? TONE[run] : 'ink'} glow={!!run} show={live} />
      <Queue x={Q.x} y={Q.y} items={QUEUE[Math.min(s, 4)] ?? []} capacity={4} slot={100} label="ready queue (ms left)" show={live} />
      {run && <Travel key={`go${s}`} path={[[Q.x + 60, Q.y], [CPU.x + 60, Q.y]]} label={run} tone={TONE[run]} absorb duration={0.7} delay={0.2} />}
      <Label x={830} y={Q.y} size="sm" tone="muted" wrap={240} show={live} delay={s >= 1 ? 1 : 0.4}>
        {s === 0 ? 'quantum = 2 ms per turn' : (NOTE[s] ?? '')}
      </Label>

      <Timeline lanes={[{ id: 'cpu', label: 'CPU', segments: RR }]} x={60} y={420} w={880} laneH={90} domain={[0, 11]} until={UNTIL[Math.min(s, 4)]} ticks={[0, 2, 4, 5, 11]} show={live} delay={s === 0 ? 0.6 : 0} />
      <Label x={500} y={600} size="sm" tone="accent" show={s === 4} delay={1.4}>
        first run: A 0 · B 2 · C 4 ms
      </Label>
      <Label x={500} y={650} size="sm" tone="muted" show={s === 4} delay={1.8}>
        in plain arrival order it was A 0 · B 8 · C 10 ms
      </Label>

      {/* quantum too large */}
      <Timeline lanes={COMPARE} x={60} y={230} w={880} laneH={90} domain={[0, 11]} ticks={[0, 2, 4, 5, 8, 10, 11]} show={s === 5} />
      <Label x={500} y={520} size="sm" tone="danger" wrap={820} show={s === 5} delay={0.8}>
        q = 10 is longer than every job: each finishes in one slice, exactly first come, first served
      </Label>

      {/* quantum too small: switching overhead */}
      {[
        { q: '0.1 ms', v: 0.5, pct: '50% switching' },
        { q: '2 ms', v: 0.048, pct: '≈ 5% switching' },
        { q: '10 ms', v: 0.01, pct: '≈ 1% switching' },
      ].map((m, i) => (
        <Meter key={m.q} x={200} y={250 + i * 110} w={600} h={26} value={s === 6 ? m.v : 0} tone="danger" label={`quantum ${m.q}`} valueLabel={m.pct} duration={1.2} delay={0.3 + i * 0.3} show={s === 6} />
      ))}
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 6} delay={1.4}>
        each switch costs 0.1 ms (illustrative): the smaller the slice, the bigger the share lost
      </Label>

      <Label x={500} y={330} size="md" tone="ink" wrap={820} show={s === 7}>
        too small: CPU lost to switching
      </Label>
      <Label x={500} y={400} size="md" tone="ink" wrap={820} show={s === 7} delay={0.3}>
        too large: back to first come, first served
      </Label>
      <Label x={500} y={490} size="sm" tone="accent" wrap={820} show={s === 7} delay={0.7}>
        aim: most short bursts finish within one slice
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        Round robin: each ready job gets one quantum, then goes to the back of the queue. Good response and fairness; the quantum sets the trade-off.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Take turns',
  steps: [
    { caption: 'Three jobs wait in a first-in-first-out **ready queue**: A needs 8 ms, B 2 ms, C 1 ms. **Round robin** gives each one a fixed slice of CPU time, the **time quantum**, here 2 ms.', duration: 11000 },
    { caption: 'A goes first. After 2 ms its slice is over: a timer interrupt takes the CPU away, which is called **preemption**. A goes to the back of the queue with 6 ms still to do.', duration: 11500 },
    { caption: 'B gets its turn and finishes inside its slice. It never waited behind the whole of A.', duration: 8000 },
    { caption: 'C runs for 1 ms and finishes. A job that finishes early simply hands the CPU on; it does not use up the rest of the slice.', duration: 9000 },
    { caption: 'Only A is left, so it keeps getting turns until it is done. Every job got the CPU within 4 ms. **Response time**, arrival to first run, is far better than running them in arrival order.', duration: 12000 },
    {
      caption: 'Now make the quantum 10 ms, longer than any job. Each job finishes inside its first slice, nobody is ever preempted, and the schedule is exactly **first come, first served**, short jobs stuck behind A again.',
      duration: 13000,
      checkpoint: {
        prompt: 'Same jobs, but the quantum is 10 ms, longer than every job. What does round robin turn into?',
        options: ['Shortest job first', 'First come, first served', 'It stays the same as with 2 ms'],
        answer: 1,
        explanation: 'If no job ever uses up its slice, no job is ever sent to the back. They simply run in queue order to completion: that is first come, first served.',
      },
    },
    { caption: 'Too small is the other failure. Every slice ends with a **context switch**: saving one job\'s state and loading the next. That is pure overhead. If a switch costs 0.1 ms, a 0.1 ms quantum spends half the CPU switching.', duration: 13500 },
    { caption: 'So the quantum is the trade-off. Pick it long enough that most short interactive bursts finish in one slice, and short enough that waiting jobs get their turn quickly.', duration: 10500 },
    { caption: 'The interview answer: round robin gives each ready job one time quantum, then preempts it and sends it to the back of the queue. Too large a quantum becomes FCFS; too small wastes the CPU on context switches.', duration: 11000 },
  ],
  Scene,
});
