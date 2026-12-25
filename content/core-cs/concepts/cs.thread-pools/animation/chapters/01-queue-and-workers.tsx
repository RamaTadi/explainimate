'use client';
import { Box, Cells, Label, SceneTitle, Swimlane, Table, Timeline, Travel, defineChapter, useLessonClock, type Lane, type Segment } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   waiting tasks (queue) ink · worker threads info · a task in flight warning
 *   CPU cores accent · too many threads danger · a good fit success
 * Times and counts are illustrative; 8 tasks x 1 s on 4 workers = 2 s, 4 x (1 + 90/10) = 40.
 */

const WY = [275, 360, 445, 530];
const WX = 800;
const QX = 60;
const QY = 330;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pool = s >= 1 && s <= 4;

  const queue = c.pick<string[]>({ 1: ['t1', 't2', 't3', 't4', 't5', 't6', 't7', 't8'], 2: ['t5', 't6', 't7', 't8'], 3: [], 4: ['t5', 't6', 't7', 't8', 't9', 't10'] });
  const busy = c.pick<string[]>({ 1: ['idle', 'idle', 'idle', 'idle'], 2: ['t1', 't2', 't3', 't4'], 3: ['t5', 't6', 't7', 't8'], 4: ['busy', 'busy', 'busy', 'busy'] });

  // step 6: ten I/O-bound threads share one core; each computes 10 ms then waits 90 ms
  const ioLanes: Lane[] = [0, 1, 2].map((k) => ({
    id: `t${k}`,
    label: `thread ${k + 1}`,
    segments: [{ start: k * 10, end: k * 10 + 10, tone: 'info' }, { start: k * 10 + 10, end: k * 10 + 100, ghost: true, label: k === 0 ? 'waits 90 ms' : undefined }] as Segment[],
  }));
  const coreLane: Lane = { id: 'core', label: 'one core', segments: Array.from({ length: 10 }, (_, k) => ({ start: k * 10, end: k * 10 + 10, tone: k % 2 === 0 ? 'accent' : 'warning', label: String(k + 1) })) };

  return (
    <>
      <SceneTitle sub="reuse a few threads, queue the rest">Thread pools</SceneTitle>

      {/* step 0: one new thread per task */}
      <Cells x={130} y={330} cell={52} gap={8} values={Array.from({ length: 12 }, () => 'T')} indices={false} show={s === 0} stagger={0.08} highlight={Object.fromEntries(Array.from({ length: 12 }, (_, i) => [i, 'danger']))} />
      <Label x={500} y={430} size="sm" tone="danger" wrap={820} show={s === 0} delay={1.2}>
        a spike of 10,000 requests → 10,000 new threads
      </Label>
      <Label x={500} y={490} size="sm" tone="muted" wrap={820} show={s === 0} delay={1.8}>
        each costs time and memory to create; the CPU wastes time switching
      </Label>

      {/* the queue */}
      <Label x={QX} y={QY - 70} size="sm" tone="muted" anchor="start" show={pool}>
        {s === 4 ? 'task queue: +90 more waiting' : 'task queue'}
      </Label>
      <Cells x={QX} y={QY} cell={66} gap={6} values={queue} keys={queue} indices={false} show={pool} />

      {/* the pool of workers */}
      <Swimlane x={660} y={160} w={300} h={440} title="pool: 4 worker threads" sub="created once, reused" tone="info" active={s === 2 || s === 3} show={pool} />
      {WY.map((y, i) => (
        <Box key={`w${i}`} x={WX} y={y} w={220} h={64} label={`W${i + 1} · ${busy[i]}`} mono labelSize="sm" tone={busy[i] === 'idle' ? 'faint' : 'info'} fill="soft" show={pool} delay={s === 2 || s === 3 ? 1.2 : 0} />
      ))}
      {(s === 2 || s === 3) &&
        WY.map((y, i) => <Travel key={`go${s}-${i}`} path={[[QX + 33 + i * 72, QY + 40], [QX + 33 + i * 72, 640], [600, 640], [600, y], [WX - 112, y]]} label={s === 2 ? `t${i + 1}` : `t${i + 5}`} size="xs" tone="warning" absorb delay={0.1 + i * 0.12} duration={1.1} />)}
      <Label x={330} y={460} size="md" tone="success" show={s === 3} delay={1.6}>
        8 tasks in about 2 s
      </Label>
      <Label x={330} y={460} size="sm" tone="success" wrap={520} show={s === 4} delay={0.6}>
        still only 4 running: the pool caps concurrency
      </Label>

      {/* step 5: CPU-bound sizing */}
      {[0, 1, 2, 3].map((k) => (
        <Box key={`core${k}`} x={200 + k * 200} y={300} w={160} h={90} label={`core ${k + 1}`} tone="accent" fill="soft" show={s === 5} delay={k * 0.15} />
      ))}
      <Label x={500} y={380} size="sm" tone="muted" show={s === 5} delay={0.7}>
        each core runs one thread, always busy
      </Label>
      <Label x={500} y={450} size="md" tone="success" show={s === 5} delay={0.9}>
        CPU-bound: about one thread per core
      </Label>
      <Label x={500} y={520} size="sm" tone="danger" wrap={820} show={s === 5} delay={1.5}>
        16 threads on 4 cores: no faster, just more switching
      </Label>

      {/* step 6: I/O-bound sizing */}
      <Timeline x={40} y={190} w={920} laneH={70} domain={[0, 100]} lanes={[...ioLanes, coreLane]} show={s === 6} />
      <Label x={500} y={500} size="sm" tone="muted" show={s === 6} delay={1.2}>
        each thread computes 10 ms, then waits 90 ms: ten threads keep one core busy
      </Label>
      <Label x={500} y={565} size="md" tone="success" show={s === 6} delay={1.8}>
        threads ≈ cores × (1 + wait ÷ compute) = 4 × 10 = 40
      </Label>
      <Label x={500} y={625} size="xs" tone="faint" show={s === 6} delay={1.8}>
        illustrative times; a starting point, then measure
      </Label>

      {/* step 7: summary */}
      <Table
        x={70}
        y={190}
        columns={['', 'CPU-bound', 'I/O-bound']}
        colW={[260, 310, 310]}
        rowH={68}
        rows={[
          ['work', 'computing', 'mostly waiting'],
          ['pool size', '≈ number of cores', 'many more'],
          ['in Python', 'process pool', 'thread pool'],
        ]}
        highlightCols={{ 1: 'accent', 2: 'info' }}
        show={s === 7}
      />
      <Label x={500} y={510} size="sm" tone="muted" wrap={840} show={s === 7} delay={0.6}>
        Standard Python threads cannot run Python code on several cores at once.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        A thread pool reuses a few worker threads that take tasks from a queue. About one per core for CPU-bound work, many more for I/O-bound work.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A queue and a few workers',
  steps: [
    { caption: 'The naive way to handle tasks: start a **new thread for each one**. Creating a thread costs time and memory, and a traffic spike can start thousands, which exhausts memory and makes the CPU waste time switching between them.', duration: 12500 },
    { caption: 'A **thread pool** creates a fixed set of worker threads once, here four, and keeps them. Tasks go into a **queue**. In Python: `ThreadPoolExecutor(max_workers=4)` with eight tasks of one second each.', duration: 12000 },
    { caption: 'Each idle worker takes the next task from the front of the queue. Four tasks run at once; t5 to t8 wait their turn.', duration: 9500 },
    {
      caption: 'When a worker finishes, it does not die. It goes back to the queue and takes the next task. Two rounds of one second: all eight tasks finish in about **2 seconds**, with only four threads ever created.',
      duration: 12500,
      checkpoint: {
        prompt: 'Eight tasks take 1 second each. The pool has 4 workers. About how long until all are done?',
        options: ['1 second', '2 seconds', '8 seconds'],
        answer: 1,
        explanation: 'Four run at once, so it takes two rounds: t1 to t4, then t5 to t8, as workers free up and take the waiting tasks.',
      },
    },
    { caption: 'A spike of 100 tasks? The queue grows, but still only four run at once. The pool **caps concurrency**, so the machine stays healthy and extra work simply waits.', duration: 10000 },
    { caption: 'How big should the pool be? For **CPU-bound** work, which computes the whole time, about **one thread per core**. A core runs one thread at a time, so extra threads add switching, not speed.', duration: 11500 },
    { caption: 'For **I/O-bound** work, threads mostly wait, and a waiting thread uses no CPU. If each computes 10 ms then waits 90 ms, ten threads keep one core busy. Rule of thumb: threads ≈ cores × (1 + wait ÷ compute).', duration: 13500 },
    { caption: 'Summary. CPU-bound: about the number of cores. I/O-bound: many more. In standard Python, threads cannot run Python code on several cores at once, so use a **process pool** (`ProcessPoolExecutor`) for CPU-bound work.', duration: 12500 },
    { caption: 'The interview answer: a thread pool reuses a fixed set of workers that take tasks from a queue, avoiding thread-creation cost and capping concurrency. Size it near the core count for CPU-bound work, larger for I/O-bound, then measure.', duration: 11000 },
  ],
  Scene,
});
