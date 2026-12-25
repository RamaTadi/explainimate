'use client';
import { Box, Cells, Label, LineChart, Meter, NetNode, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   process A info · B accent · C success · D warning · E muted (each page shows its owner)
 *   page faults / collapse danger · RAM and disk ink
 * RAM size (12 frames), working sets (4 pages each) and every percentage are ILLUSTRATIVE.
 */

const TONE: Record<string, Tone> = { A: 'info', B: 'accent', C: 'success', D: 'warning', E: 'muted' };

// RAM contents per step (12 frames); '' = free frame
const RAM: Record<number, string> = {
  0: 'AAAABBBB····',
  1: 'AAAABBBB····',
  2: 'AAAABBBBCCCC',
  3: 'AAABBBCCCDDD',
  5: 'AABBBCCDDDEE',
  7: 'AAAABBBBCCCC',
};
// processes running at each step, and illustrative CPU-useful-work / disk-paging levels
const PROCS = { 0: 2, 1: 2, 2: 3, 3: 4, 5: 5, 7: 3 } as Record<number, number>;
const CPU = { 0: 0.65, 2: 0.9, 3: 0.3, 4: 0.3, 5: 0.12, 7: 0.9 } as Record<number, number>;
const DISK = { 0: 0.08, 2: 0.12, 3: 0.85, 5: 1, 7: 0.12 } as Record<number, number>;
// illustrative curve: CPU doing useful work (%) against number of processes
const CURVE: [number, number][] = [
  [1, 35],
  [2, 65],
  [3, 90],
  [4, 30],
  [5, 12],
];

const RX = 70;
const RY1 = 260;
const RY2 = 330;
const DISK_AT: [number, number] = [260, 520];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const ram = c.pick(RAM);
  const n = c.pick(PROCS);
  const cpu = c.pick(CPU);
  const disk = c.pick(DISK);
  const thrash = s >= 3 && s <= 6;
  const shown = s >= 1;
  const curveTo = c.pick<number>({ 0: 2, 2: 3, 3: 4, 5: 5 });
  const frames = ram.split('');
  const row = (from: number) => frames.slice(from, from + 6).map((f) => (f === '·' ? null : f));
  const hl = (from: number) => Object.fromEntries(frames.slice(from, from + 6).flatMap((f, i) => (f === '·' ? [] : [[i, TONE[f]!]]))) as Record<number, Tone>;

  // pages bouncing during thrashing: [process, frame index]
  const bounce: [string, number][] = s === 3 ? [['A', 1], ['B', 4], ['C', 7]] : s === 5 ? [['A', 0], ['B', 3], ['C', 5], ['D', 8]] : [];

  return (
    <>
      <SceneTitle sub="busy disk, idle CPU">Thrashing</SceneTitle>

      {/* RAM */}
      <Box x={258} y={295} w={440} h={200} tone={thrash ? 'danger' : 'ink'} fill="none" dashed tag="RAM: 12 frames (illustrative)" />
      <Cells x={RX} y={RY1} cell={56} gap={8} values={row(0)} keys={['0', '1', '2', '3', '4', '5']} highlight={hl(0)} indices={false} />
      <Cells x={RX} y={RY2} cell={56} gap={8} values={row(6)} keys={['6', '7', '8', '9', '10', '11']} highlight={hl(6)} indices={false} />

      <NetNode kind="storage" x={DISK_AT[0]} y={DISK_AT[1]} size={90} label="disk" tone={thrash ? 'danger' : 'ink'} glow={s === 3 || s === 5} />
      {bounce.map(([p, i], k) => {
        const fx = cellX(RX, i % 6, 56, 8);
        const fy = i < 6 ? RY1 : RY2;
        return [
          <Travel key={`dn-${s}-${k}`} path={[[fx, fy + 30], [fx, DISK_AT[1] - 60]]} label="out" size="xs" tone="danger" absorb delay={0.3 + k * 0.9} duration={0.8} />,
          <Travel key={`up-${s}-${k}`} path={[[DISK_AT[0] + 30, DISK_AT[1] - 60], [fx, fy + 30]]} label={p} size="xs" tone={TONE[p]} absorb delay={0.9 + k * 0.9} duration={0.8} />,
        ];
      })}

      <Label x={60} y={630} size="sm" tone="muted" anchor="start" show={shown}>
        {`${n} processes, each wants 4 pages`}
      </Label>
      <Label x={60} y={675} size="sm" tone={thrash ? 'danger' : 'success'} anchor="start" show={shown} delay={0.4}>
        {n * 4 <= 12 ? `${n * 4} pages wanted: fits` : `${n * 4} pages wanted: does not fit`}
      </Label>

      {/* right: meters and the curve */}
      <Meter x={560} y={210} w={380} value={cpu} tone={cpu < 0.5 ? 'danger' : 'success'} label="CPU doing useful work" valueLabel={`${Math.round(cpu * 100)}%`} duration={1.4} delay={0.6} />
      <Meter x={560} y={290} w={380} value={disk} tone={disk > 0.5 ? 'danger' : 'muted'} label="disk busy moving pages" valueLabel={`${Math.round(disk * 100)}%`} duration={1.4} delay={0.6} />
      <LineChart x={600} y={390} w={320} h={230} xDomain={[1, 5]} yDomain={[0, 100]} xLabel="processes" yLabel="useful CPU % (illustrative)" show={shown} series={[{ id: 'cpu', points: CURVE.slice(0, curveTo), tone: s >= 3 && s !== 7 ? 'danger' : 'success' }]} />

      <Label x={770} y={700} size="sm" tone="danger" show={s === 4 || s === 5} delay={1.6}>
        the cliff: thrashing
      </Label>
      <Label x={770} y={700} size="sm" tone="success" show={s === 7} delay={1.2}>
        D and E suspended: recovered
      </Label>
      {/* suspending D and E */}
      {s === 6 &&
        [8, 10].map((i, k) => (
          <Travel key={`sus-${i}`} path={[[cellX(RX, i % 6, 56, 8), RY2 + 30], [cellX(RX, i % 6, 56, 8), DISK_AT[1] - 60]]} label={k ? 'E' : 'D'} size="xs" tone={k ? 'muted' : 'warning'} absorb delay={0.6 + k * 0.6} duration={0.9} />
        ))}
      <Label x={330} y={DISK_AT[1]} size="sm" tone="muted" anchor="start" show={s >= 6} delay={s === 6 ? 1.8 : 0}>
        suspended: D, E
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Too many processes',
  steps: [
    { caption: 'More processes should keep the CPU (the chip that runs instructions) busier. Up to a point they do. Past it, the disk light stays on, the CPU goes idle and everything crawls. That is **thrashing**.', duration: 10500 },
    { caption: 'Each process has a **working set**: the pages it is actively using right now. Here RAM has 12 frames and each process needs 4 pages. With 2 processes, 8 frames are used and page faults are rare.', duration: 11000 },
    { caption: 'A third process: all 12 frames hold working sets. Faults are still rare, so the CPU is at its busiest. The number of processes sharing memory is the **degree of multiprogramming**.', duration: 10500 },
    { caption: 'A fourth process: 16 pages wanted, 12 frames. Each gets only 3. A runs, faults, and loading its page evicts one of B\'s. B runs, faults, evicts one of C\'s. Every fault waits for the slow disk.', duration: 12500 },
    { caption: 'Now nearly every process is waiting for the disk, so the CPU has little to do. The operating system sees an idle CPU and admits **one more process** to keep it busy.', duration: 10000 },
    {
      caption: 'Worse: five processes split 12 frames, every share shrinks, and the fault rate climbs. The disk is busy all the time and useful work falls off a **cliff**. The machine is thrashing.',
      duration: 12000,
      checkpoint: {
        prompt: 'The CPU is mostly idle because processes are waiting on page faults. The OS adds a fifth process. What happens to useful CPU work?',
        options: ['It rises: more work to run', 'It falls further', 'It stays the same'],
        answer: 1,
        explanation: 'Each new process shrinks everyone\'s share of RAM, so faults rise and processes wait on the disk even more.',
      },
    },
    { caption: 'The cure is not more work but less. Lower the degree of multiprogramming: **suspend** some processes, moving them out to disk entirely, so the rest have room for their working sets.', duration: 10500 },
    { caption: 'With D and E suspended, three working sets fit again. Faults drop, the disk calms down, and the CPU is busy doing real work. D and E come back when memory frees up. Adding RAM or using less memory also helps.', duration: 12000 },
    { caption: 'The interview answer: thrashing is when processes have fewer frames than their working sets need, so they fault constantly and the system pages instead of computing. Fix it by running fewer processes at once, adding RAM, or reducing memory use.', duration: 12500 },
  ],
  Scene,
});
