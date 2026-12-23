'use client';
import { Arrow, Box, Label, Queue, SceneTitle, Timeline, defineChapter, useLessonClock, type Lane, type Segment } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   job A (long) info · job B warning · job C success · stream of short jobs muted
 *   waiting / problems danger · the better result accent
 * Burst times (8, 2, 1 ms) and past bursts are illustrative. All jobs arrive at time 0.
 */

const A: Segment = { start: 0, end: 8, tone: 'info', label: 'A 8' };
const seg = (j: 'A' | 'B' | 'C', start: number): Segment => {
  const len = { A: 8, B: 2, C: 1 }[j];
  const tone = ({ A: 'info', B: 'warning', C: 'success' } as const)[j];
  return { start, end: start + len, tone, label: j === 'C' ? 'C' : `${j} ${len}` };
};
const FCFS: Lane[] = [{ id: 'f', label: 'FCFS', segments: [A, seg('B', 8), seg('C', 10)] }];
const SJF: Lane[] = [{ id: 's', label: 'SJF', segments: [seg('C', 0), seg('B', 1), seg('A', 3)] }];
const sx = (v: number) => 60 + 120 + (v / 11) * 760;

// the swap argument: a long job L (6) and a short job S (1), illustrative
const LS: Lane[] = [{ id: 'ls', label: 'L first', segments: [{ start: 0, end: 6, tone: 'info', label: 'L 6' }, { start: 6, end: 7, tone: 'success', label: 'S' }] }];
const SL: Lane[] = [{ id: 'sl', label: 'S first', segments: [{ start: 0, end: 1, tone: 'success', label: 'S' }, { start: 1, end: 7, tone: 'info', label: 'L 6' }] }];

// starvation: short jobs keep arriving, the long job never gets a turn
const STARVE: Lane[] = [
  { id: 'cpu', label: 'CPU', segments: Array.from({ length: 12 }, (_, i) => ({ start: i, end: i + 1, tone: 'muted' as const, label: 's' })) },
  { id: 'long', label: 'job A', segments: [{ start: 0, end: 12, ghost: true, label: 'still waiting' }] },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const gantt = s >= 1 && s <= 3;

  return (
    <>
      <SceneTitle sub="first come, first served vs shortest job first">FCFS and SJF</SceneTitle>

      <Queue x={170} y={380} items={[{ id: 'A', label: 'A 8', tone: 'info' }, { id: 'B', label: 'B 2', tone: 'warning' }, { id: 'C', label: 'C 1', tone: 'success' }]} capacity={3} slot={110} label="arrived in this order" show={s === 0} />
      <Label x={720} y={380} size="sm" tone="muted" wrap={380} show={s === 0} delay={0.6}>
        Each job runs to the end once it starts.
      </Label>

      {/* FCFS */}
      <Timeline lanes={FCFS} x={60} y={190} w={880} laneH={90} domain={[0, 11]} ticks={[0, 8, 10, 11]} show={gantt} />
      <Label x={500} y={345} size="sm" tone={s === 2 ? 'danger' : 'muted'} show={gantt} delay={s === 1 ? 1.2 : 0}>
        waits: A 0 · B 8 · C 10 → average 6 ms
      </Label>
      <Arrow from={[sx(0), 165]} to={[sx(8), 165]} head="both" tone="danger" label="B and C wait through all 8 ms of A" show={s === 2} />

      {/* SJF */}
      <Timeline lanes={SJF} x={60} y={420} w={880} laneH={90} domain={[0, 11]} ticks={[0, 1, 3, 11]} show={s === 3} />
      <Label x={500} y={575} size="sm" tone="accent" show={s === 3} delay={1.2}>
        waits: C 0 · B 1 · A 3 → average 1.33 ms
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={820} show={s === 3} delay={1.8}>
        same 11 ms of work, far less waiting
      </Label>

      {/* the swap argument */}
      <Timeline lanes={LS} x={100} y={200} w={720} laneH={90} domain={[0, 7]} ticks={[0, 1, 6, 7]} show={s === 4} />
      <Label x={880} y={245} size="sm" tone="danger" show={s === 4} delay={0.6}>
        S waits 6
      </Label>
      <Timeline lanes={SL} x={100} y={400} w={720} laneH={90} domain={[0, 7]} ticks={[0, 1, 6, 7]} show={s === 4} delay={0.9} />
      <Label x={880} y={445} size="sm" tone="accent" show={s === 4} delay={1.5}>
        L waits 1
      </Label>
      <Label x={500} y={600} size="sm" tone="ink" wrap={820} show={s === 4} delay={2.1}>
        Short before long always cuts the total wait. Keep swapping and you reach shortest-first.
      </Label>

      {/* catch 1: unknown bursts */}
      {(['A', 'B', 'C'] as const).map((j, i) => (
        <Box key={j} x={250 + i * 250} y={300} w={190} h={110} label={`job ${j}`} sub="next burst: ?" tone={(['info', 'warning', 'success'] as const)[i]} fill="soft" show={s === 5} delay={i * 0.2} />
      ))}
      <Label x={500} y={450} size="sm" tone="muted" wrap={820} show={s === 5} delay={0.8}>
        The OS sees only the past: A's last bursts were 9, 7, 8 ms.
      </Label>
      <Label x={500} y={510} size="sm" tone="accent" wrap={820} show={s === 5} delay={1.4}>
        guess the next one ≈ 8 ms, and hope
      </Label>

      {/* catch 2: starvation */}
      <Timeline lanes={STARVE} x={60} y={260} w={880} laneH={90} domain={[0, 12]} until={12} show={s === 6} />
      <Label x={500} y={500} size="sm" tone="danger" wrap={820} show={s === 6} delay={1.2}>
        a shorter job is always ready, so A is postponed forever: starvation
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        FCFS: arrival order, simple, but the convoy effect. SJF: shortest next, lowest average wait, but needs burst guesses and can starve long jobs.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Same jobs, two orders',
  steps: [
    { caption: 'Three jobs arrive together in the order A, B, C. Their **bursts**, the CPU time each needs, are 8, 2 and 1 ms. Here a job that starts keeps the CPU until it finishes (**non-preemptive**).', duration: 11000 },
    { caption: '**FCFS**, first come first served: run them in arrival order. This bar is a **Gantt chart**: one strip of time showing which job holds the CPU when. B waits 8 ms, C waits 10.', duration: 11500 },
    { caption: 'The two short jobs spent most of their time waiting behind the long one. Many short jobs stuck behind one long job is the **convoy effect**, like cars behind a slow truck on a one-lane road.', duration: 11000 },
    {
      caption: '**SJF**, shortest job first: always run the shortest ready job next. C, then B, then A. The same 11 ms of work, but the average wait falls from 6 ms to about 1.33 ms.',
      duration: 12500,
      checkpoint: {
        prompt: 'Which order of A (8 ms), B (2 ms) and C (1 ms) gives the lowest average waiting time?',
        options: ['A, B, C (arrival order)', 'C, B, A (shortest first)', 'Every order gives the same average'],
        answer: 1,
        explanation: 'A job waits for everything that runs before it. Putting the short jobs first means only short jobs are ever waited on: waits 0, 1 and 3 ms.',
      },
    },
    { caption: 'Why shortest-first is the best possible average: take a long job L just before a short job S. Run S first instead. S now waits 6 ms less, L waits only 1 ms more, so the total wait drops. Keep swapping and you reach shortest-first.', duration: 14000 },
    { caption: 'The first catch: the OS does not know a burst before the job runs. It can only **estimate** from the job\'s past bursts. If the guess is wrong, the order is wrong and the benefit is lost.', duration: 11500 },
    { caption: 'The second catch: if short jobs keep arriving, a shorter job is always ready, so the long job A is pushed back forever. That is **starvation**. A preemptive version, shortest remaining time first, has the same risk.', duration: 12500 },
    { caption: 'The interview answer: FCFS runs jobs in arrival order; it is simple but suffers the convoy effect. SJF runs the shortest job next and minimises average waiting time, but needs burst estimates and can starve long jobs.', duration: 11000 },
  ],
  Scene,
});
