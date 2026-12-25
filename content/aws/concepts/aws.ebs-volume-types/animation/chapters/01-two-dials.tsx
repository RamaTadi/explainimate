'use client';
import { Box, Brace, Cells, Label, Meter, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   workload ink · IOPS need info · throughput need warning · chosen volume type accent
 *   SSD family success · HDD family muted
 * Steps: 0 two dials · 1 SSD vs HDD · 2 web server -> gp3 · 3 busy database (checkpoint)
 *        4 -> io2 · 5 log processing -> st1 · 6 archive -> sc1 · 7 summary
 * Dial levels are illustrative, not AWS limits.
 */

const TYPES = [
  { id: 'gp3', x: 155, sub: 'general SSD' },
  { id: 'io2', x: 385, sub: 'provisioned IOPS' },
  { id: 'st1', x: 615, sub: 'throughput HDD' },
  { id: 'sc1', x: 845, sub: 'cold HDD' },
] as const;

const RANDOM = [1, 4, 9, 6, 2, 11];
const SEQ = [3, 4, 5, 6, 7, 8, 9, 10];

interface Work {
  name: string;
  iops: number;
  thr: number;
  pattern: 'random' | 'seq' | 'none';
  pick: string;
}
const WORK: Record<number, Work> = {
  0: { name: 'a workload', iops: 0.5, thr: 0.5, pattern: 'random', pick: '' },
  2: { name: 'web server + boot disk', iops: 0.35, thr: 0.3, pattern: 'random', pick: 'gp3' },
  3: { name: 'busy orders database', iops: 0.95, thr: 0.35, pattern: 'random', pick: '' },
  4: { name: 'busy orders database', iops: 0.95, thr: 0.35, pattern: 'random', pick: 'io2' },
  5: { name: 'log processing job', iops: 0.1, thr: 0.9, pattern: 'seq', pick: 'st1' },
  6: { name: 'archive read once a month', iops: 0.05, thr: 0.25, pattern: 'seq', pick: 'sc1' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 6;
  const w = c.pick<Work>(WORK);
  const pattern = s === 1 ? 'none' : w.pattern;
  const hl: Record<number, Tone> = {};
  if (s === 0) RANDOM.forEach((i) => (hl[i] = 'info'));
  else if (pattern === 'random') RANDOM.forEach((i) => (hl[i] = 'info'));
  else if (pattern === 'seq') SEQ.forEach((i) => (hl[i] = 'warning'));

  return (
    <>
      <SceneTitle sub="match the volume to how the program reads and writes">EBS volume types</SceneTitle>

      <Box x={220} y={225} w={320} h={90} tag="workload" label={w.name} labelSize="sm" tone="ink" show={main && s !== 1} />
      <Meter key={`io${s}`} x={440} y={200} w={480} value={w.iops} tone="info" label="IOPS: small reads/writes per second" duration={1} show={main && s !== 1} />
      <Meter key={`th${s}`} x={440} y={270} w={480} value={w.thr} tone="warning" label="throughput: data moved per second" duration={1} show={main && s !== 1} />

      {/* access pattern on the disk */}
      <Cells x={80} y={390} cell={64} gap={6} values={Array.from({ length: 12 }, () => '')} highlight={hl} indices={false} stagger={0.08} key={`p${pattern}${s}`} show={main && s !== 1} />
      <Label x={500} y={450} size="xs" tone="faint" show={main && s !== 1}>
        {pattern === 'seq' ? 'sequential: one long run, front to back' : 'random: jumps all over the disk'}
      </Label>

      {/* SSD vs HDD */}
      <Box x={280} y={300} w={380} h={200} tone="success" fill="soft" tag="SSD: no moving parts" show={s === 1} />
      <Label x={280} y={300} size="sm" wrap={330} show={s === 1} delay={0.2}>
        {'fast at random jumps\nhigh IOPS\ncosts more per GB'}
      </Label>
      <Box x={720} y={300} w={380} h={200} tone="muted" fill="soft" tag="HDD: a spinning disk" show={s === 1} delay={0.3} />
      <Label x={720} y={300} size="sm" wrap={330} show={s === 1} delay={0.5}>
        {'good at long sequential runs\nslow at random jumps\ncheap per GB'}
      </Label>

      {/* the four types */}
      {TYPES.map((t, i) => {
        const chosen = w.pick === t.id && s >= 2 && main;
        return (
          <Box key={t.id} x={t.x} y={580} w={220} h={120} label={t.id} sub={t.sub} mono tone={chosen ? 'accent' : i < 2 ? 'success' : 'muted'} fill={chosen ? 'soft' : 'surface'} glow={chosen} delay={chosen ? 0.9 : 0} show={main} />
        );
      })}
      <Brace x1={55} x2={485} y={650} label="SSD" tone="success" show={main} />
      <Brace x1={515} x2={945} y={650} label="HDD: cannot be a boot disk" tone="muted" show={main} />

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Small random reads need IOPS; big sequential reads need throughput. gp3 is the default, io2 buys high consistent IOPS, st1 and sc1 are cheap HDDs for sequential or cold data.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two dials pick the volume',
  steps: [
    { caption: 'Every workload can be measured on two dials. **IOPS** (input/output operations per second) counts small reads and writes, which matters when access jumps around. **Throughput** is how much data moves per second, which matters for long runs.', duration: 14000 },
    { caption: 'Under each volume type is one of two kinds of disk. An **SSD** has no moving parts, so random jumps are fast. An **HDD** spins: cheap per gigabyte and good at long sequential runs, slow at jumping.', duration: 13000 },
    { caption: 'A web server and its boot disk need a little of both. **gp3**, general purpose SSD, is the default: a solid baseline, and you can raise IOPS and throughput separately from the size.', duration: 12000 },
    {
      caption: 'Now a busy orders database: thousands of small reads and writes all over the disk, and every one must be quick, every time.',
      duration: 9000,
      checkpoint: {
        prompt: 'Which volume type fits a busy database that needs high, consistent IOPS?',
        options: ['gp3', 'io2', 'st1', 'sc1'],
        answer: 1,
        explanation: 'io2, provisioned IOPS SSD, lets you reserve a high IOPS level that stays consistent, with the highest durability.',
      },
    },
    { caption: '**io2**, provisioned IOPS SSD. You reserve a high IOPS level and it stays consistent, with the highest durability. You pay for that reservation, so use it when you can show the need.', duration: 11500 },
    { caption: 'A log-processing job reads huge files front to back: low IOPS, high throughput. **st1**, throughput-optimised HDD, does this well and is much cheaper per gigabyte.', duration: 11000 },
    { caption: 'An archive read once a month: **sc1**, cold HDD, the cheapest. Neither HDD type can be a boot disk, and both are slow at random access.', duration: 10000 },
    { caption: 'The interview answer: pick by access pattern, IOPS for small random reads, throughput for large sequential ones. gp3 SSD is the default, io2 SSD buys high consistent IOPS for busy databases, and st1/sc1 HDDs are cheap for large sequential or cold data but can\'t boot.', duration: 15000 },
  ],
  Scene,
});
