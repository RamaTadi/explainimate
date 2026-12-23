'use client';
import { Label, SceneTitle, Table, Timeline, defineChapter, useLessonClock, type Lane, type Segment } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   P1 info · P2 warning · P3 success
 *   the row or number being computed accent
 * Job table (arrivals 0, 1, 2; bursts 5, 3, 1 ms) is illustrative. SJF is non-preemptive;
 * round robin uses a 2 ms quantum, and a job arriving during a slice queues ahead of the preempted job.
 */

type J = 'P1' | 'P2' | 'P3';
const TONE = { P1: 'info', P2: 'warning', P3: 'success' } as const;
const ARRIVE = { P1: 0, P2: 1, P3: 2 };
const BURST = { P1: 5, P2: 3, P3: 1 };
const seg = (j: J, start: number, end: number): Segment => ({ start, end, tone: TONE[j], label: j });

type Alg = 'FCFS' | 'SJF' | 'RR q=2';
const GANTT: Record<Alg, Segment[]> = {
  FCFS: [seg('P1', 0, 5), seg('P2', 5, 8), seg('P3', 8, 9)],
  SJF: [seg('P1', 0, 5), seg('P3', 5, 6), seg('P2', 6, 9)],
  'RR q=2': [seg('P1', 0, 2), seg('P2', 2, 4), seg('P3', 4, 5), seg('P1', 5, 7), seg('P2', 7, 8), seg('P1', 8, 9)],
};
const TICKS: Record<Alg, number[]> = { FCFS: [0, 5, 8, 9], SJF: [0, 5, 6, 9], 'RR q=2': [0, 2, 4, 5, 7, 8, 9] };
const finish = (alg: Alg, j: J) => Math.max(...GANTT[alg].filter((g) => g.label === j).map((g) => g.end));

const JOBS: J[] = ['P1', 'P2', 'P3'];
const rowsFor = (alg: Alg | null, filled: number) =>
  JOBS.map((j, i) => {
    if (!alg || i >= filled) return [j, ARRIVE[j], BURST[j], '', '', ''];
    const f = finish(alg, j);
    const tat = f - ARRIVE[j];
    return [j, ARRIVE[j], BURST[j], f, `${f} − ${ARRIVE[j]} = ${tat}`, `${tat} − ${BURST[j]} = ${tat - BURST[j]}`];
  });
const avgWait = (alg: Alg) => JOBS.reduce((a, j) => a + finish(alg, j) - ARRIVE[j] - BURST[j], 0) / 3;

const sx = (v: number) => 60 + 140 + (v / 9) * 740;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const alg = c.pick<Alg | null>({ 0: null, 1: 'FCFS', 4: 'SJF', 5: 'RR q=2' });
  const filled = c.pick<number>({ 0: 0, 1: 1, 2: 2, 3: 3 });
  const until = c.pick<number>({ 0: 0, 1: 5, 2: 8, 3: 9 });
  const work = s <= 5;
  const lanes: Lane[] = [{ id: alg ?? 'none', label: alg ?? 'CPU', segments: alg ? GANTT[alg] : [] }];

  return (
    <>
      <SceneTitle sub="draw the Gantt chart, then fill in the table">Worked scheduling problems</SceneTitle>

      <Timeline lanes={lanes} x={60} y={170} w={880} laneH={80} labelW={140} domain={[0, 9]} until={until} ticks={alg ? TICKS[alg] : [0, 9]} show={work} />
      <Label x={sx(1) + 8} y={150} anchor="end" size="xs" tone="warning" show={work}>
        P2 arrives ↓
      </Label>
      <Label x={sx(2) - 8} y={150} anchor="start" size="xs" tone="success" show={work}>
        ↓ P3 arrives
      </Label>

      <Table
        x={70}
        y={320}
        columns={['job', 'arrives', 'burst', 'finish', 'turnaround', 'waiting']}
        colW={[90, 120, 100, 110, 220, 220]}
        rowH={54}
        rows={rowsFor(alg, filled)}
        highlightRows={s >= 1 && s <= 3 ? { [s - 1]: 'accent' } : {}}
        show={work}
      />
      <Label x={500} y={570} size="sm" tone="muted" show={s === 0} delay={0.6}>
        turnaround = finish − arrival · waiting = turnaround − burst
      </Label>
      <Label x={500} y={590} size="md" tone="accent" show={(s >= 3 && s <= 5) && !!alg} delay={s === 3 ? 0.8 : 1.2}>
        {alg ? `average waiting = ${avgWait(alg).toFixed(2)} ms` : ''}
      </Label>
      <Label x={500} y={650} size="sm" tone="muted" wrap={860} show={s === 4} delay={1.6}>
        at 0 only P1 had arrived, so it ran first; at 5, P3 (1 ms) beat P2 (3 ms)
      </Label>
      <Label x={500} y={650} size="sm" tone="muted" wrap={860} show={s === 5} delay={1.6}>
        first runs at 0, 2, 4: every job starts within 2 ms of arriving
      </Label>

      <Table
        x={110}
        y={200}
        columns={['algorithm', 'avg turnaround', 'avg waiting', 'avg response']}
        colW={[190, 230, 190, 190]}
        rowH={62}
        rows={[
          ['FCFS', '6.33', '3.33', '3.33'],
          ['SJF', '5.67', '2.67', '2.67'],
          ['RR q=2', '6.33', '3.33', '1.00'],
        ]}
        highlightRows={{ 1: 'success', 2: 'info' }}
        show={s === 6}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.8}>
        SJF: lowest average wait · round robin: fastest first response (all in ms)
      </Label>

      <Label x={500} y={300} size="md" tone="ink" wrap={820} show={s === 7}>
        1. Only jobs that have arrived can be picked.
      </Label>
      <Label x={500} y={390} size="md" tone="ink" wrap={820} show={s === 7} delay={0.4}>
        2. CPU never idle? Last finish = sum of bursts: 5 + 3 + 1 = 9.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        Draw the Gantt chart, read the finish times, then turnaround = finish − arrival and waiting = turnaround − burst.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One table, three schedules',
  steps: [
    { caption: 'A typical problem: three jobs with arrival times and **bursts** (the CPU time each needs). Find the average waiting time. Every such problem uses two formulas: **turnaround = finish − arrival**, **waiting = turnaround − burst**.', duration: 13000 },
    { caption: '**FCFS** first. Draw the **Gantt chart**, a strip showing which job holds the CPU when. P1 arrived first and runs 0 to 5. Its finish is 5, turnaround 5 − 0 = 5, waiting 5 − 5 = 0.', duration: 13000 },
    { caption: 'P2 arrived at 1 and runs next, 5 to 8. Turnaround 8 − 1 = 7; it needed only 3 ms, so it waited 4.', duration: 10000 },
    { caption: 'P3 runs 8 to 9. Turnaround 9 − 2 = 7, waiting 7 − 1 = 6. Average waiting: (0 + 4 + 6) / 3 ≈ 3.33 ms.', duration: 11000 },
    {
      caption: 'Non-preemptive **SJF**, shortest job first. At time 0 only P1 has arrived, so it runs to 5 and cannot be interrupted. At 5, P3 (1 ms) beats P2 (3 ms). Waits are 0, 5, 3: average ≈ 2.67 ms.',
      duration: 14000,
      checkpoint: {
        prompt: 'Non-preemptive SJF on the same table. At time 0 only P1 has arrived. When P1 finishes at 5, which job runs next?',
        options: ['P2, because it arrived first', 'P3, because its burst is shortest', 'P1 again'],
        answer: 1,
        explanation: 'Both P2 and P3 are ready at 5. SJF picks the shortest burst among the ready jobs, so P3 (1 ms) runs 5 to 6, then P2 runs 6 to 9.',
      },
    },
    { caption: '**Round robin**, 2 ms quantum. P1 0–2; P2 and P3 have arrived and queue ahead of P1. P2 2–4, P3 4–5, then P1, P2, P1. Waits 4, 4, 2: average ≈ 3.33 ms, but every job got the CPU within 2 ms of arriving.', duration: 15000 },
    { caption: 'Side by side: SJF gives the lowest average wait. Round robin gives the best **response time**, the wait until a job first runs. FCFS is simplest but wins at nothing here.', duration: 11000 },
    { caption: 'Two habits avoid most mistakes. Only pick jobs that have **arrived**. And check the chart: if the CPU never sits idle, the last finish equals the sum of the bursts.', duration: 10500 },
    { caption: 'The method for any scheduling problem: draw the Gantt chart, read off the finish times, then turnaround = finish − arrival, waiting = turnaround − burst, and average.', duration: 9500 },
  ],
  Scene,
});
