'use client';
import { Box, Counter, Label, Meter, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the partition folder ink · data files info · fixed per-file cost danger
 *   the compaction job and the rows it moves warning · the fix success
 * All sizes and timings are illustrative.
 */

const TINY = Array.from({ length: 60 }, (_, i) => ({ id: i, x: 95 + (i % 10) * 47, y: 228 + Math.floor(i / 10) * 46 }));
const BIG = Array.from({ length: 8 }, (_, i) => ({ id: i, x: 115 + (i % 4) * 125, y: 325 + Math.floor(i / 4) * 150 }));
const COST = [
  { k: 'list', x: 150 },
  { k: 'open', x: 380 },
  { k: 'read footer', x: 610 },
  { k: 'read data', x: 840 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 3;
  const compacted = s >= 3;

  return (
    <>
      <SceneTitle sub="same bytes, many more files">The small files problem</SceneTitle>

      <Swimlane x={40} y={140} w={530} h={430} tone="ink" title="events/dt=2025-01-01/" sub={compacted ? '8 files × 128 MB' : '1,000 files × 1 MB (60 drawn)'} show={diagram} />
      {TINY.map((f) => (
        <Box key={`t${f.id}`} x={f.x} y={f.y + 40} w={36} h={30} radius={5} tone="info" fill="soft" show={diagram && !compacted} delay={s === 0 ? f.id * 0.04 : 0} />
      ))}
      {s === 3 &&
        TINY.filter((f) => f.id % 5 === 0).map((f, i) => (
          <Travel key={`m${f.id}`} path={[[f.x, f.y + 40], [BIG[i % 8]!.x, BIG[i % 8]!.y]]} tone="warning" w={30} h={22} absorb delay={0.2 + i * 0.08} duration={0.9} />
        ))}
      {BIG.map((f) => (
        <Box key={`b${f.id}`} x={f.x} y={f.y} w={104} h={120} radius={8} tone="success" fill="soft" label="128" sub="MB" mono labelSize="sm" glow={s === 3} glowTone="success" show={diagram && compacted} delay={1.4 + f.id * 0.1} />
      ))}

      {/* what a scan spends its time on */}
      <Meter x={610} y={250} w={340} value={compacted ? 0.03 : 0.8} tone="danger" label="fixed per-file cost" duration={compacted ? 0.8 : 2} delay={compacted ? 2 : 0.3} show={s >= 2 && diagram} />
      <Meter x={610} y={350} w={340} value={0.2} tone="info" label="reading the data" duration={1} delay={0.3} show={s >= 2 && diagram} />
      <Counter x={780} y={470} value={compacted ? 8 : 1000} label="files opened" size="xl" tone={compacted ? 'success' : 'danger'} show={s >= 2 && diagram} delay={compacted ? 2 : 0.3} />
      <Label x={780} y={540} size="xs" tone="faint" show={s >= 2 && diagram}>
        illustrative proportions
      </Label>

      {/* the fixed cost of one file */}
      {COST.map((k, i) => (
        <Box key={k.k} x={k.x} y={660} w={210} h={64} label={k.k} labelSize="sm" tone={i < 3 ? 'danger' : 'info'} fill="soft" show={s === 1} delay={0.3 + i * 0.4} />
      ))}
      <Label x={380} y={605} size="sm" tone="danger" show={s === 1} delay={1.8}>
        fixed cost: paid per file, whatever its size
      </Label>

      {/* where small files come from */}
      <Table
        x={60}
        y={170}
        columns={['cause', 'what happens']}
        colW={[300, 580]}
        rowH={66}
        rows={[
          ['frequent writes', 'a new file on every run'],
          ['too many partitions', 'each folder gets a sliver'],
          ['many writer tasks', 'one file per task per folder'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'danger', 2: 'danger' }}
        show={s === 4}
      />
      <Table
        x={60}
        y={170}
        columns={['', 'what to do']}
        colW={[200, 680]}
        rowH={66}
        rows={[
          ['fix', 'compaction: rewrite into big files'],
          ['size', 'aim for roughly 128 MB to 1 GB'],
          ['prevent', 'bigger batches, fewer output files'],
          ['prevent', 'no partitioning on many-valued keys'],
        ]}
        highlightRows={{ 0: 'success' }}
        show={s >= 5}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.2}>
        Tiny files pay a fixed per-file cost thousands of times; compaction rewrites them into a few big ones.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Tiny files, slow scans',
  steps: [
    { caption: 'A job writes a new file to today\'s folder every minute or so. By evening there are about **1,000 files of 1 MB** each: 1 GB of data in total. The numbers here are illustrative.', duration: 9500 },
    { caption: 'To read any file, the engine **lists** it, **opens** it with a request to object storage, and reads its **footer** before it reads a single row. That fixed cost is the same for a 1 MB file and a 128 MB file.', duration: 11000 },
    { caption: 'So a scan of this folder pays the fixed cost 1,000 times. Most of the time goes to overhead, not to reading the data.', duration: 8500 },
    {
      caption: 'A **compaction** job reads the small files and rewrites the same rows as **8 files of 128 MB**. The data read stays the same, but the scan now opens 8 files instead of 1,000.',
      duration: 11500,
      checkpoint: {
        prompt: 'The same 1 GB is rewritten as 8 files of 128 MB. What happens to the scan?',
        options: ['The data read shrinks to an eighth', 'The per-file overhead mostly disappears; the data read stays the same', 'Nothing: the bytes are identical'],
        answer: 1,
        explanation: 'Compaction does not change the rows or their size. It removes most of the per-file cost: 8 opens instead of 1,000.',
      },
    },
    { caption: 'Where small files come from: jobs that write on every short run, too many partitions so each folder holds a sliver, and many parallel **tasks** each writing their own file into every folder they touch.', duration: 10500 },
    { caption: 'Fix them with scheduled **compaction**, aiming for roughly 128 MB to 1 GB per file. Prevent them by writing bigger batches, reducing output files before the write, and not partitioning on many-valued keys.', duration: 11000 },
    { caption: 'The interview answer: many tiny files make every scan pay a fixed per-file cost thousands of times. Compaction rewrites them into a few large files; bigger batches and sane partitioning prevent it.', duration: 9500 },
  ],
  Scene,
});
