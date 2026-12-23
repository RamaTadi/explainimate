'use client';
import { Box, CodeBlock, Label, Meter, SceneTitle, Table, Timeline, Travel, defineChapter, useLessonClock, type Lane, type Segment } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   CPU-bound work accent · I/O-bound work info · waiting = ghost (dashed) segments
 *   wall-clock time muted · CPU time ink · a second and third I/O task warning / success
 * All seconds are illustrative (computed: 4 bursts of 0.5 s with 2 s waits = 8 s).
 */

const CODE = `import time

def cpu_task():            # CPU-bound: pure computing
    return sum(i * i for i in range(5_000_000))

def io_task():             # I/O-bound: mostly waiting
    time.sleep(1)          # stands in for a network call`;

/** An I/O-bound task: 4 CPU bursts of `burst` s with 2 s waits between them, starting at `t0`. */
function ioSegments(t0: number, burst: number, tone: Segment['tone']): Segment[] {
  const out: Segment[] = [];
  let t = t0;
  for (let i = 0; i < 4; i++) {
    out.push({ start: t, end: t + burst, tone });
    t += burst;
    if (i < 3) {
      out.push({ start: t, end: t + 2, ghost: true, label: 'wait' });
      t += 2;
    }
  }
  return out;
}

const TICKS = [0, 2, 4, 6, 8, 10];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const fast = s === 4;

  const lanes: Lane[] = [
    { id: 'cpu', label: 'CPU-bound', segments: [{ start: 0, end: fast ? 4 : 8, tone: 'accent', label: 'computing' }] },
    { id: 'io', label: 'I/O-bound', segments: ioSegments(0, fast ? 0.25 : 0.5, 'info') },
  ];
  const overlap: Lane[] = [
    { id: 'a', label: 'task A', segments: ioSegments(0, 0.5, 'info') },
    { id: 'b', label: 'task B', segments: ioSegments(0.5, 0.5, 'warning') },
    { id: 'c', label: 'task C', segments: ioSegments(1, 0.5, 'success') },
  ];

  return (
    <>
      <SceneTitle sub="is the time spent computing, or waiting?">CPU-bound vs I/O-bound</SceneTitle>

      <CodeBlock x={40} y={160} w={920} lineH={44} code={CODE} highlight={c.pick({ 0: [3, 4, 6, 7] })} focus show={s === 0} />

      {/* steps 1 and 4: the two timelines */}
      <Timeline x={40} y={220} w={920} laneH={100} domain={[0, 10]} ticks={TICKS} tickFormat={(v) => `${v}s`} lanes={lanes} show={s === 1 || fast} />
      <Label x={500} y={490} size="sm" tone="muted" wrap={860} show={s === 1} delay={1.2}>
        solid = CPU busy · dashed = waiting for disk or network
      </Label>
      <Label x={500} y={490} size="md" tone="accent" show={fast} delay={1.2}>
        CPU-bound: 8 s → 4 s
      </Label>
      <Label x={500} y={550} size="md" tone="info" show={fast} delay={1.6}>
        I/O-bound: 8 s → 7 s
      </Label>
      <Label x={500} y={650} size="xs" tone="faint" show={s === 1 || fast}>
        illustrative times
      </Label>

      {/* step 2: wall-clock time vs CPU time */}
      <Meter x={120} y={230} w={760} h={22} value={1} tone="muted" label="cpu_task · wall-clock time" valueLabel="0.23 s" duration={1.2} show={s === 2} />
      <Meter x={120} y={310} w={760} h={22} value={1} tone="accent" label="cpu_task · CPU time" valueLabel="0.23 s" duration={1.2} delay={0.3} show={s === 2} />
      <Meter x={120} y={430} w={760} h={22} value={1} tone="muted" label="io_task · wall-clock time" valueLabel="1.0 s" duration={1.2} delay={0.8} show={s === 2} />
      <Meter x={120} y={510} w={760} h={22} value={0.01} tone="info" label="io_task · CPU time" valueLabel="0.0 s" duration={0.4} delay={1.1} show={s === 2} />
      <Label x={500} y={600} size="xs" tone="faint" show={s === 2} delay={1.6}>
        one real run; numbers vary by machine (bars scaled per task)
      </Label>

      {/* step 3: where each lives in the process states */}
      <Box x={200} y={330} w={220} h={90} label="ready" labelSize="sm" tone="muted" show={s === 3} />
      <Box x={500} y={330} w={220} h={90} label="running" labelSize="sm" tone="ink" show={s === 3} />
      <Box x={800} y={330} w={220} h={90} label="waiting" labelSize="sm" tone="muted" show={s === 3} />
      {s === 3 && <Travel key="cpu-loop" path={[[500, 420], [500, 430], [200, 430]]} label="CPU-bound" size="xs" tone="accent" delay={0.4} duration={1.6} />}
      {s === 3 && <Travel key="io-wait" path={[[500, 240], [500, 230], [800, 230]]} label="I/O-bound" size="xs" tone="info" delay={1.2} duration={1.6} />}
      <Label x={350} y={500} size="sm" tone="accent" show={s === 3} delay={2}>
        uses its whole time slice
      </Label>
      <Label x={800} y={500} size="sm" tone="info" show={s === 3} delay={2.6}>
        runs briefly, then waits
      </Label>

      {/* step 5: overlapping the waits */}
      <Timeline x={40} y={200} w={920} laneH={90} domain={[0, 10]} ticks={TICKS} tickFormat={(v) => `${v}s`} lanes={overlap} show={s === 5} />
      <Label x={500} y={540} size="md" tone="success" show={s === 5} delay={1.4}>
        three tasks in 9 s, instead of 24 s one after another
      </Label>
      <Label x={500} y={600} size="xs" tone="faint" show={s === 5} delay={1.4}>
        illustrative: while one task waits, the CPU runs another
      </Label>

      {/* step 6: what helps */}
      <Table
        x={60}
        y={180}
        columns={['', 'CPU-bound', 'I/O-bound']}
        colW={[300, 290, 290]}
        rowH={66}
        rows={[
          ['examples', 'resize, compress', 'web, database'],
          ['faster CPU', 'big win', 'barely helps'],
          ['more cores', 'big win', 'little'],
          ['overlap waits', 'no effect', 'big win'],
        ]}
        highlightCols={{ 1: 'accent', 2: 'info' }}
        show={s === 6}
      />

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        CPU-bound work spends its time computing: add CPU. I/O-bound work spends it waiting: overlap the waits.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Computing or waiting',
  steps: [
    { caption: 'Two tasks. `cpu_task` adds up five million squares: pure computing. `io_task` sleeps for a second, standing in for a network call. One keeps the CPU busy; the other mostly **waits** for I/O (input/output: disks, networks, databases).', duration: 13000 },
    { caption: 'On a timeline: the **CPU-bound** task computes from start to finish. The **I/O-bound** task runs a short CPU burst, waits for its data, runs another burst, and so on. Most of its time is waiting.', duration: 12000 },
    { caption: 'How to tell them apart: compare **wall-clock time** (elapsed time) with **CPU time** (time the CPU actually spent on it). For `cpu_task` they match. For `io_task`, CPU time is about zero.', duration: 12000 },
    { caption: 'In process-state terms: a CPU-bound process cycles between **running** and ready, using its whole time slice. An I/O-bound process runs briefly, then sits in **waiting** until its data arrives.', duration: 11500 },
    {
      caption: 'Now make the CPU twice as fast. The CPU-bound task halves, 8 s to 4 s. The I/O-bound task only drops from 8 s to 7 s: its bursts shrink, but the waits stay exactly as long.',
      duration: 12500,
      checkpoint: {
        prompt: 'The CPU becomes twice as fast. Which task finishes much sooner?',
        options: ['Both finish in half the time', 'Only the CPU-bound task', 'Only the I/O-bound task'],
        answer: 1,
        explanation: 'A faster CPU only shortens the computing parts. The I/O-bound task spends most of its time waiting on the disk or network, which the CPU cannot speed up.',
      },
    },
    { caption: 'What does help I/O-bound work: **overlap the waits**. While task A waits, the CPU runs B, then C. Three I/O-bound tasks finish in about 9 s instead of 24 s, using threads or an event loop.', duration: 12000 },
    { caption: 'Opposite fixes. CPU-bound: a faster CPU or more cores, and overlapping does nothing. I/O-bound: overlap waits, cache, make fewer round trips; a faster CPU barely helps.', duration: 11000 },
    { caption: 'The interview answer: CPU-bound work spends its time computing, so add CPU or cores. I/O-bound work spends it waiting, so overlap the waits. Compare CPU time with wall-clock time to tell which.', duration: 9500 },
  ],
  Scene,
});
