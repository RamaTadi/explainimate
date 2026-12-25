'use client';
import { Label, SceneTitle, Table, Timeline, defineChapter, useLessonClock } from '@/lesson';
import type { Lane, Tone } from '@/lesson';

const run = (start: number, end: number, label?: string) => ({ start, end, tone: 'accent' as Tone, label });
const wait = (start: number, end: number) => ({ start, end, ghost: true, label: 'wait' });

const SEQUENTIAL: Lane[] = [
  { id: 'w', label: 'worker', segments: [run(0, 0.15), wait(0.15, 1), run(1, 1.15), wait(1.15, 2), run(2, 2.15), wait(2.15, 3)] },
];
const IO_CONCURRENT: Lane[] = [
  { id: 'a', label: 'task A', segments: [run(0, 0.15), wait(0.15, 1)] },
  { id: 'b', label: 'task B', segments: [run(0.15, 0.3), wait(0.3, 1.15)] },
  { id: 'c', label: 'task C', segments: [run(0.3, 0.45), wait(0.45, 1.3)] },
];
const CPU_CONCURRENT: Lane[] = [
  { id: 'a', label: 'task A', segments: [run(0, 0.5, 'A'), run(1.5, 2, 'A')] },
  { id: 'b', label: 'task B', segments: [run(0.5, 1, 'B'), run(2, 2.5, 'B')] },
  { id: 'c', label: 'task C', segments: [run(1, 1.5, 'C'), run(2.5, 3, 'C')] },
];
const CPU_PARALLEL: Lane[] = [
  { id: 'a', label: 'core 1', segments: [{ start: 0, end: 1, tone: 'success', label: 'A' }] },
  { id: 'b', label: 'core 2', segments: [{ start: 0, end: 1, tone: 'success', label: 'B' }] },
  { id: 'c', label: 'core 3', segments: [{ start: 0, end: 1, tone: 'success', label: 'C' }] },
];

const VIEWS: Record<number, { title: string; lanes: Lane[]; done: number; until?: number; note: string; tone: Tone }> = {
  0: { title: 'I/O-bound, one task after another', lanes: SEQUENTIAL, done: 3, note: 'three downloads: mostly waiting; finished at 3 s', tone: 'muted' },
  1: { title: 'I/O-bound, one task after another', lanes: SEQUENTIAL, done: 3, note: 'during each wait, the processor sits idle', tone: 'warning' },
  2: { title: 'I/O-bound + concurrency (one worker)', lanes: IO_CONCURRENT, done: 1.3, note: 'start B and C while A waits: the waits overlap; done in about 1 s', tone: 'success' },
  3: { title: 'CPU-bound, one worker switching', lanes: CPU_CONCURRENT, done: 3, until: 1, note: 'no waits now: every slice is real computing…', tone: 'accent' },
  4: { title: 'CPU-bound, one worker switching', lanes: CPU_CONCURRENT, done: 3, note: 'switching just interleaves the same 3 s of work: no faster', tone: 'danger' },
  5: { title: 'CPU-bound + parallelism (three cores)', lanes: CPU_PARALLEL, done: 1, note: 'three cores compute at the same instant: done in 1 s', tone: 'success' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const v = c.pick(VIEWS);
  const summary = c.at(6);
  return (
    <>
      <SceneTitle sub="waiting can be overlapped; computing needs more workers">Concurrency vs parallelism</SceneTitle>

      <Label x={40} y={200} anchor="start" size="md" weight={650} tone="ink" show={!summary}>
        {v.title}
      </Label>
      <Timeline x={40} y={250} w={920} laneH={72} labelW={150} domain={[0, 3.2]} ticks={[0, 1, 2, 3]} tickFormat={(t) => `${t} s`} cursor={v.until ?? v.done} until={v.until} lanes={v.lanes} show={!summary} />

      <Label x={500} y={560} size="sm" weight={620} tone={v.tone} wrap={900} show={!summary}>
        {v.note}
      </Label>
      <Label x={500} y={620} size="xs" tone="faint" show={!summary && s !== 5}>
        solid = computing · dashed = waiting for I/O
      </Label>

      <Table
        x={90}
        y={250}
        colW={[230, 290, 290]}
        rowH={64}
        columns={['kind of work', 'what speeds it up', 'Python tools']}
        rows={[
          ['I/O-bound', 'concurrency', 'threads, asyncio'],
          ['CPU-bound', 'parallelism', 'processes'],
        ]}
        show={summary}
      />
      <Label x={500} y={520} size="sm" weight={620} tone="accent" wrap={860} show={summary} delay={0.3}>
        check first: processor busy → CPU-bound; idle while slow → I/O-bound
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Waiting vs working',
  steps: [
    { caption: 'Three downloads, run one after another. Each one sends a request (solid) and then **waits** for the network (dashed). The worker finishes at 3 seconds.' },
    { caption: 'This is **I/O-bound** work: most of the time is spent waiting for input/output, such as the network or the disk. While it waits, the processor sits idle.' },
    { caption: '**Concurrency**: one worker starts task B and task C while A is still waiting. The waits **overlap**, so all three finish in about 1 second, with the same single worker.', duration: 8500 },
    {
      caption: 'Now three **CPU-bound** tasks: each needs 1 second of pure computing, no waiting. One worker switches between them, a slice at a time.',
      duration: 7500,
      checkpoint: {
        prompt: 'One worker switches between three 1-second CPU-bound tasks. When are they all done?',
        options: ['After about 1 second', 'After about 3 seconds'],
        answer: 1,
        explanation: 'There are no waits to fill. Switching only interleaves the same 3 seconds of computing.',
      },
    },
    { caption: 'Still 3 seconds. With no waits to fill, switching only shuffles the same amount of computing. Concurrency does not speed up CPU-bound work.' },
    { caption: '**Parallelism**: three **cores**, parts of the processor that each run one stream of instructions, compute at the same instant. Done in 1 second. CPU-bound work needs this.', duration: 8500 },
    { caption: 'So: I/O-bound work gains from concurrency (threads, asyncio); CPU-bound work needs parallelism (processes in Python, because of a lock called the GIL). Check which kind you have before choosing.', duration: 9500 },
  ],
  Scene,
});
