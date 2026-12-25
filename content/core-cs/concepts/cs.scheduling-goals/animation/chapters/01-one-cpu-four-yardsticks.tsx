'use client';
import { Arrow, Box, Brace, Label, NetNode, Queue, SceneTitle, Table, Timeline, defineChapter, useLessonClock, type Lane } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   job A info · job B warning · job C success · the CPU ink
 *   waiting (ready, not running) dashed ghost · the yardstick being explained accent
 * Burst times (8, 2, 1 ms) are illustrative. All jobs arrive at time 0.
 */

const TL = { x: 60, y: 210, w: 880, laneH: 84, labelW: 120 };
const sx = (v: number) => TL.x + TL.labelW + (v / 11) * (TL.w - TL.labelW);
const laneY = (i: number) => TL.y + i * TL.laneH + TL.laneH / 2;

// each lane: [waiting, running] so a reorder animates instead of cutting
const lanesFor = (order: 'arrival' | 'short-first'): Lane[] => {
  const runs = order === 'arrival' ? { A: [0, 8], B: [8, 10], C: [10, 11] } : { A: [3, 11], B: [1, 3], C: [0, 1] };
  const tones = { A: 'info', B: 'warning', C: 'success' } as const;
  return (['A', 'B', 'C'] as const).map((j) => ({
    id: j,
    label: `job ${j}`,
    segments: [
      { start: 0, end: runs[j][0]!, ghost: true, label: runs[j][0]! > 0 ? 'waits' : undefined },
      { start: runs[j][0]!, end: runs[j][1]!, tone: tones[j], label: j },
    ],
  }));
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const timeline = s >= 1 && s <= 7;
  const order = s >= 7 ? 'short-first' : 'arrival';

  return (
    <>
      <SceneTitle sub="who gets the CPU next, and how we judge the choice">Why scheduling</SceneTitle>

      {/* step 0: three ready jobs, one CPU */}
      <Queue x={110} y={380} items={[{ id: 'A', label: 'A 8', tone: 'info' }, { id: 'B', label: 'B 2', tone: 'warning' }, { id: 'C', label: 'C 1', tone: 'success' }]} capacity={3} slot={110} label="ready queue (burst in ms)" show={s === 0} />
      <Arrow from={[470, 380]} to={[690, 380]} tone="muted" label="who goes first?" show={s === 0} delay={0.6} />
      <NetNode kind="cpu" x={790} y={380} label="one CPU" show={s === 0} delay={0.3} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 0} delay={1}>
        The scheduler picks one ready job at a time. The others wait.
      </Label>

      <Timeline lanes={lanesFor(order)} x={TL.x} y={TL.y} w={TL.w} laneH={TL.laneH} labelW={TL.labelW} domain={[0, 11]} ticks={[0, 2, 4, 6, 8, 10, 11]} show={timeline} />
      <Label x={sx(5.5)} y={TL.y - 22} size="xs" tone="faint" show={timeline}>
        {order === 'arrival' ? 'run in arrival order: A, B, C' : 'same jobs, shortest first: C, B, A'}
      </Label>

      {/* step 2: throughput */}
      <Brace x1={sx(0)} x2={sx(11)} y={530} tone="accent" label="3 jobs finished in 11 ms" show={s === 2} />
      <Label x={500} y={640} size="sm" tone="muted" wrap={820} show={s === 2} delay={0.6}>
        throughput: jobs finished per unit of time
      </Label>

      {/* step 3: turnaround of C */}
      <Arrow from={[sx(0), 580]} to={[sx(11), 580]} head="both" tone="accent" label="C: arrives 0, finishes 11" show={s === 3} />
      <Label x={500} y={650} size="sm" tone="muted" wrap={820} show={s === 3} delay={0.6}>
        turnaround = finish − arrival = 11 ms
      </Label>

      {/* step 4: waiting of C */}
      <Box x={(sx(0) + sx(10)) / 2} y={laneY(2)} w={sx(10) - sx(0) + 12} h={TL.laneH - 10} fill="none" tone="danger" dashed show={s === 4} />
      <Arrow from={[sx(0), 580]} to={[sx(10), 580]} head="both" tone="accent" label="C sat ready for 10 ms" show={s === 4} />
      <Label x={500} y={650} size="sm" tone="muted" wrap={820} show={s === 4} delay={0.6}>
        waiting = turnaround − burst = 11 − 1 = 10 ms
      </Label>

      {/* step 5: response */}
      {[1, 2].map((i) => (
        <Label key={i} x={sx(i === 1 ? 8 : 10) - 12} y={laneY(i)} anchor="end" size="xs" tone="accent" show={s === 5} delay={0.3 + i * 0.3}>
          first run →
        </Label>
      ))}
      <Label x={500} y={580} size="sm" tone="ink" show={s === 5} delay={1.2}>
        response: A 0 · B 8 · C 10 ms
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={820} show={s === 5} delay={1.4}>
        response = arrival → first moment on the CPU: the lag a user feels
      </Label>

      {/* step 6-7: average wait, then the reorder */}
      <Label x={500} y={580} size="md" tone="ink" show={s === 6}>
        average wait = (0 + 8 + 10) / 3 = 6 ms
      </Label>
      <Label x={500} y={640} size="sm" tone="danger" wrap={820} show={s === 6} delay={0.5}>
        the two short jobs sat behind the long one
      </Label>
      <Label x={500} y={580} size="md" tone="success" show={s === 7} delay={1}>
        average wait = (3 + 1 + 0) / 3 ≈ 1.3 ms
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={820} show={s === 7} delay={1.4}>
        still 3 jobs in 11 ms: same throughput, far less waiting
      </Label>

      <Table
        x={65}
        y={170}
        columns={['goal', 'means', 'pulls against']}
        colW={[250, 310, 310]}
        rowH={62}
        rows={[
          ['utilisation', 'CPU never idle', '—'],
          ['throughput', 'jobs done / time', 'frequent switching'],
          ['wait, turnaround', 'less time queued', 'long-job fairness'],
          ['response', 'quick first run', 'switching cost'],
          ['fairness', 'nobody waits forever', 'lowest average wait'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 8}
      />
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 8} delay={0.8}>
        Batch systems favour throughput; interactive systems favour response time.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 9} delay={0.2}>
        Scheduling picks which ready process runs next. Judge it by throughput, turnaround, waiting and response time, plus utilisation and fairness.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One CPU, four yardsticks',
  steps: [
    { caption: 'Three jobs are **ready**: each has everything it needs except the CPU. Its **burst** is the CPU time it needs: A needs 8 ms, B 2 ms, C 1 ms. One CPU can run only one at a time, so the **scheduler**, the part of the OS that picks who runs next, must choose.', duration: 13000 },
    { caption: 'Here it runs them in arrival order. Each lane is one job: a solid bar is time on the CPU, a dashed bar is time spent ready but not running. B waits for all of A; C waits for both.', duration: 11500 },
    { caption: 'First yardstick, **throughput**: how many jobs finish per unit of time. Three jobs finished in 11 ms.', duration: 8000 },
    { caption: 'Second, **turnaround time**: for one job, the time from arrival to finish. C arrived at 0 and finished at 11, so its turnaround is 11 ms.', duration: 9500 },
    { caption: 'Third, **waiting time**: the time a job spent ready but not running. It is turnaround minus burst. C waited 10 ms to do 1 ms of work.', duration: 10000 },
    { caption: 'Fourth, **response time**: from arrival to the first moment on the CPU. For an interactive program, this is the lag you feel before anything happens. Here it equals the wait, because each job runs in one go.', duration: 11500 },
    { caption: 'Averaged over the three jobs, the wait is 6 ms. Most of it comes from the two short jobs stuck behind the long one.', duration: 9000 },
    {
      caption: 'Now the same jobs, shortest first: C, B, then A. The CPU still finishes everything at 11 ms, so throughput is unchanged. But the average wait falls from 6 ms to about 1.3 ms. **Order does not change the work; it changes who waits.**',
      duration: 14000,
      checkpoint: {
        prompt: 'Run the same three jobs in the order C, B, A. What happens to throughput (jobs finished per ms)?',
        options: ['It goes up', 'It stays the same', 'It goes down'],
        answer: 1,
        explanation: 'The CPU does the same 11 ms of work either way, so all three jobs still finish by 11 ms. What changes is the waiting: short jobs no longer sit behind the long one.',
      },
    },
    { caption: 'The full list of goals, and why they fight. Short jobs first lowers the average wait but can make a long job wait forever, which is unfair. Switching jobs often improves response time, but every switch costs CPU time. Each system picks the goals its workload needs.', duration: 14000 },
    { caption: 'The interview answer: CPU scheduling picks which ready process gets the CPU next. Measure it by throughput, turnaround, waiting and response time, plus CPU utilisation and fairness.', duration: 9500 },
  ],
  Scene,
});
