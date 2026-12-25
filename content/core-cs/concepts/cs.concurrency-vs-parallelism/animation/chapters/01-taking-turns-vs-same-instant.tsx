'use client';
import { Box, Label, Meter, SceneTitle, Table, Timeline, defineChapter, useLessonClock, type Lane, type Segment } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   task A info · task B accent · CPU cores ink (lane labels)
 *   waiting = ghost (dashed) segments · "now" cursor accent line
 * Times are illustrative work units: each task needs 4 units.
 */

const TICKS = [0, 2, 4, 6, 8];
const fmt = (v: number) => String(v);

const turns: Segment[] = Array.from({ length: 8 }, (_, i) => ({ start: i, end: i + 1, tone: i % 2 === 0 ? 'info' : 'accent', label: i % 2 === 0 ? 'A' : 'B' }));
const ONE_CORE: Lane[] = [{ id: 'core1', label: 'core 1', segments: turns }];
const TWO_CORES: Lane[] = [
  { id: 'core1', label: 'core 1', segments: [{ start: 0, end: 4, tone: 'info', label: 'A' }] },
  { id: 'core2', label: 'core 2', segments: [{ start: 0, end: 4, tone: 'accent', label: 'B' }] },
];
const WAITING: Lane[] = [
  { id: 'a', label: 'task A', segments: [{ start: 0, end: 1, tone: 'info', label: 'A' }, { start: 1, end: 4, ghost: true, label: 'waits for network' }, { start: 4, end: 5, tone: 'info', label: 'A' }] },
  { id: 'b', label: 'task B', segments: [{ start: 1, end: 4, tone: 'accent', label: 'B runs' }] },
  { id: 'core', label: 'core 1', segments: [{ start: 0, end: 1, tone: 'info', label: 'A' }, { start: 1, end: 4, tone: 'accent', label: 'B' }, { start: 4, end: 5, tone: 'info', label: 'A' }] },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  return (
    <>
      <SceneTitle sub="taking turns, or the same instant?">Concurrency vs parallelism</SceneTitle>

      {/* step 0: the two tasks */}
      <Box x={300} y={380} w={340} h={130} label="task A" sub="needs 4 units of work" tone="info" fill="soft" show={s === 0} />
      <Box x={700} y={380} w={340} h={130} label="task B" sub="needs 4 units of work" tone="accent" fill="soft" show={s === 0} delay={0.3} />
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 0} delay={0.8}>
        a CPU core runs one stream of instructions at a time
      </Label>

      {/* steps 1-2: one core takes turns */}
      <Timeline x={60} y={220} w={880} laneH={96} domain={[0, 8]} ticks={TICKS} tickFormat={fmt} lanes={ONE_CORE} cursor={s === 1 ? 2.5 : undefined} show={s === 1 || s === 2} />
      <Label x={500} y={400} size="sm" tone="accent" show={s === 1} delay={1.4}>
        at this instant only A is running
      </Label>
      <Meter x={160} y={470} w={680} h={22} value={1} tone="info" label="task A in progress" valueLabel="done at 8" duration={3} show={s === 2} />
      <Meter x={160} y={560} w={680} h={22} value={1} tone="accent" label="task B in progress" valueLabel="done at 8" duration={3} show={s === 2} />
      <Label x={500} y={650} size="sm" tone="muted" show={s === 2} delay={3.2}>
        both in progress over the same period: concurrent
      </Label>

      {/* step 3: two cores at the same instant */}
      <Timeline x={60} y={220} w={880} laneH={96} domain={[0, 8]} ticks={TICKS} tickFormat={fmt} lanes={TWO_CORES} cursor={2.5} show={s === 3} />
      <Label x={500} y={500} size="sm" tone="success" show={s === 3} delay={1.4}>
        at this instant A and B both run: parallel
      </Label>
      <Label x={500} y={570} size="md" tone="success" show={s === 3} delay={2}>
        both done at 4, not 8
      </Label>

      {/* step 4: the two definitions */}
      <Box x={265} y={360} w={440} h={200} label="concurrency" sub="in progress over the same period" tone="info" fill="soft" show={s === 4} />
      <Box x={735} y={360} w={440} h={200} label="parallelism" sub="running at the same instant" tone="accent" fill="soft" show={s === 4} delay={0.3} />
      <Label x={265} y={500} size="sm" tone="muted" show={s === 4} delay={0.6}>
        about structure · one core is enough
      </Label>
      <Label x={735} y={500} size="sm" tone="muted" show={s === 4} delay={0.9}>
        about speed · needs 2+ cores
      </Label>

      {/* step 5: why concurrency helps on one core */}
      <Timeline x={60} y={200} w={880} laneH={90} domain={[0, 8]} ticks={TICKS} tickFormat={fmt} lanes={WAITING} show={s === 5} />
      <Label x={500} y={550} size="sm" tone="success" wrap={820} show={s === 5} delay={1.4}>
        while A waits, the one core runs B instead of sitting idle
      </Label>

      {/* step 6: the grid */}
      <Table
        x={100}
        y={200}
        columns={['', 'concurrent?', 'parallel?']}
        colW={[280, 260, 260]}
        rowH={70}
        rows={[
          ['one core', 'yes, by turns', 'no'],
          ['two+ cores', 'yes', 'yes'],
        ]}
        highlightCols={{ 1: 'info', 2: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={470} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.6}>
        Pure computing with no waiting gains nothing from turns on one core: it needs more cores.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Concurrency is dealing with many tasks at once, possibly by taking turns. Parallelism is doing many tasks at once, on several cores.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Taking turns vs the same instant',
  steps: [
    { caption: 'Two tasks, A and B, each need 4 units of work. A **CPU core**, one processing unit, runs one stream of instructions at a time. How can both get done "at once"?', duration: 9500 },
    { caption: 'With **one core**, the operating system switches between them many times a second: A, B, A, B. Freeze any single instant, though, and only one of them is running.', duration: 10500 },
    { caption: 'Zoom out and both make progress over the same period. That is **concurrency**: several tasks in progress together. But the total time does not shrink: both finish at 8.', duration: 10500 },
    {
      caption: 'Now give each task its own core. At the same instant, A runs on core 1 **and** B runs on core 2. That is **parallelism**, and both finish at 4.',
      duration: 10500,
      checkpoint: {
        prompt: 'Run A and B on two cores instead of one. When are both done?',
        options: ['Still at 8', 'At 4', 'At 2'],
        answer: 1,
        explanation: 'Each core does its own task\'s 4 units at the same time, so both finish at 4. On one core the same 8 units of work had to be done one slice at a time.',
      },
    },
    { caption: '**Concurrency** is about structure: tasks organised so they can be in progress together, and one core is enough. **Parallelism** is about execution: really running at the same instant, which needs two or more cores.', duration: 12500 },
    { caption: 'Why concurrency still helps on one core: tasks **wait**. While A waits for the network, the core runs B instead of sitting idle. Both finish sooner than one after the other.', duration: 11000 },
    { caption: 'Putting it together: one core gives concurrency by taking turns but no parallelism; several cores can give both. Pure computing with no waiting only speeds up with more cores.', duration: 10500 },
    { caption: 'The interview answer: concurrency is dealing with many tasks at once, possibly taking turns on one core. Parallelism is doing many at once, on several cores. Concurrency is structure, parallelism is speed.', duration: 10000 },
  ],
  Scene,
});
