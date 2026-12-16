'use client';
import { Arrow, Box, Cells, Counter, Label, Meter, NetNode, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   raw data ink · compressed data success · CPU work warning · disk reads info
 *   snappy info · gzip danger · zstd success (codec identity in the trade-off)
 */

const COUNTRY = ['PT', 'PT', 'PT', 'US', 'US', 'PT', 'PT', 'PT'];
const RUNS = [
  { label: 'PT × 3', from: 0, to: 2 },
  { label: 'US × 2', from: 3, to: 4 },
  { label: 'PT × 3', from: 5, to: 7 },
];
const CX = 148;
const CELL = 80;
const GAP = 8;
const cx = (i: number) => cellX(CX, i, CELL, GAP);

// Relative file sizes measured on one example table (1M orders) with pandas + pyarrow:
// snappy ≈ 62%, gzip ≈ 38%, zstd ≈ 33% of the uncompressed Parquet file. CPU bars are qualitative.
const CODECS: { name: string; tone: Tone; size: number; cpu: number; speed: string }[] = [
  { name: 'snappy', tone: 'info', size: 0.62, cpu: 0.12, speed: 'fastest' },
  { name: 'gzip', tone: 'danger', size: 0.38, cpu: 1, speed: 'slow' },
  { name: 'zstd', tone: 'success', size: 0.33, cpu: 0.22, speed: 'fast' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  return (
    <>
      <SceneTitle sub="fewer bytes to store and to read, paid for in CPU time">Compression</SceneTitle>

      {/* steps 0-1: repetition shrinks */}
      <Cells values={COUNTRY} x={CX} y={250} cell={CELL} gap={GAP} label="country column" highlight={s === 1 ? { 0: 'success', 1: 'success', 2: 'success', 3: 'info', 4: 'info', 5: 'success', 6: 'success', 7: 'success' } : {}} show={s <= 1} />
      {RUNS.map((r, i) => {
        const mid = (cx(r.from) + cx(r.to)) / 2;
        return (
          <g key={i}>
            <Arrow from={[mid, 310]} to={[mid, 400]} tone="success" show={s === 1} delay={0.3 + i * 0.3} />
            <Box x={mid} y={440} w={(r.to - r.from + 1) * (CELL + GAP) - GAP} h={64} mono label={r.label} tone="success" fill="soft" show={s === 1} delay={0.6 + i * 0.3} />
          </g>
        );
      })}
      <Counter x={330} y={600} value={s === 1 ? 3 : 8} size="xl" tone={s === 1 ? 'success' : 'ink'} label={s === 1 ? 'codes' : 'values'} show={s <= 1} />
      <Label x={640} y={600} size="sm" tone="muted" wrap={480} show={s <= 1}>
        {s === 1 ? 'same information, fewer pieces: lossless' : 'lots of repetition'}
      </Label>

      {/* step 2: why it pays */}
      {[
        { y: 230, label: 'raw', w: 220, read: 1, tone: 'ink' as Tone, cpu: 0 },
        { y: 470, label: 'compressed', w: 170, read: 0.38, tone: 'success' as Tone, cpu: 0.14 },
      ].map((r, i) => (
        <g key={r.label}>
          <NetNode kind="storage" x={120} y={r.y} size={90} label="disk" show={s === 2} />
          <Label x={500} y={r.y - 45} size="sm" weight={650} tone={r.tone} show={s === 2}>
            {`${r.label} file`}
          </Label>
          <NetNode kind="cpu" x={880} y={r.y} size={90} label="query" show={s === 2} />
          <Travel key={`t${s}-${i}`} path={[[190, r.y], [810, r.y]]} label={r.label} w={r.w} h={44} tone={r.tone === 'ink' ? 'warning' : 'success'} duration={1 + r.read * 2.2} absorb show={s === 2} />
          <Meter x={260} y={r.y + 75} w={480} value={r.read} tone="info" label="reading bytes" duration={0.4 + r.read * 2.6} show={s === 2} />
          {r.cpu > 0 && <Meter x={260} y={r.y + 145} w={480} value={r.cpu} tone="warning" label="CPU decompressing" duration={0.6} delay={1.4} show={s === 2} />}
        </g>
      ))}
      <Label x={500} y={720} size="xs" tone="faint" show={s === 2}>
        illustrative: reading is usually the slow part
      </Label>

      {/* steps 3-4: the codec trade-off */}
      {CODECS.map((k, i) => {
        const y = 215 + i * 150;
        const show = s === 3 ? i < 2 : s === 4;
        return (
          <g key={k.name}>
            <Label x={60} y={y + 10} anchor="start" size="md" mono weight={650} tone={k.tone} show={show} delay={i === 2 && s === 4 ? 0.2 : 0}>
              {k.name}
            </Label>
            <Meter x={250} y={y} w={320} h={20} value={k.size} tone={k.tone} label="file size" valueLabel={`${Math.round(k.size * 100)}%`} duration={0.9} delay={i * 0.2} show={show} />
            <Meter x={620} y={y} w={320} h={20} value={k.cpu} tone="warning" label="CPU time" valueLabel={k.speed} duration={0.3 + k.cpu * 1.6} delay={0.6 + i * 0.2} show={show} />
          </g>
        );
      })}
      <Label x={500} y={640} size="sm" tone="success" wrap={860} show={s === 4} delay={1.2}>
        zstd levels: higher level → smaller file, more CPU
      </Label>
      <Label x={500} y={700} size="xs" tone="faint" wrap={880} show={s === 3 || s === 4}>
        size vs the uncompressed file, one example table (illustrative); CPU bars are relative
      </Label>

      {/* step 5: why columns compress well */}
      <Box x={270} y={330} w={420} h={200} tone="muted" fill="surface" show={s === 5}>
        <Label y={-60} size="sm" weight={650} tone="muted">a row: mixed values</Label>
        <Label y={0} size="sm" mono>101,Ana,PT,30.00</Label>
        <Label y={40} size="sm" mono>102,Bo,US,12.50</Label>
        <Label y={80} size="sm" tone="muted">few repeats</Label>
      </Box>
      <Box x={730} y={330} w={420} h={200} tone="success" fill="soft" glow show={s === 5} delay={0.3}>
        <Label y={-60} size="sm" weight={650} tone="success">a column chunk: one type</Label>
        <Label y={0} size="sm" mono>PT PT PT US US PT</Label>
        <Label y={40} size="sm" mono>30.0 30.0 12.5 30.0</Label>
        <Label y={80} size="sm" tone="success">many repeats</Label>
      </Box>
      <Label x={500} y={540} size="sm" tone="ink" wrap={860} show={s === 5} delay={0.8}>
        Parquet compresses each column chunk separately,
      </Label>
      <Label x={500} y={580} size="sm" tone="ink" wrap={860} show={s === 5} delay={0.8}>
        so a reader can still fetch only the chunks it needs
      </Label>

      {/* step 6: a whole gzip file cannot be split */}
      <Box x={250} y={260} w={360} h={90} mono label="orders.csv.gz" labelSize="sm" tone="danger" fill="soft" show={s === 6} />
      <Box x={750} y={260} w={360} h={100} tone="success" fill="soft" show={s === 6}>
        <Label y={-24} size="sm" weight={560}>orders.parquet</Label>
        {[-120, 0, 120].map((dx, i) => (
          <Box key={dx} x={dx} y={22} w={104} h={34} label={`group ${i + 1}`} labelSize="xs" tone="success" fill="surface" />
        ))}
      </Box>
      {[0, 1, 2].map((i) => (
        <NetNode key={`gz${i}`} kind="cpu" x={130 + i * 120} y={480} size={80} label={i === 0 ? 'busy' : 'idle'} tone={i === 0 ? 'danger' : 'faint'} show={s === 6} />
      ))}
      <Arrow from={[250, 305]} to={[130, 440]} tone="danger" show={s === 6} delay={0.3} />
      {[0, 1, 2].map((i) => (
        <g key={`pq${i}`}>
          <NetNode kind="cpu" x={630 + i * 120} y={480} size={80} label="busy" tone="success" show={s === 6} delay={0.5} />
          <Arrow from={[630 + i * 120, 312]} to={[630 + i * 120, 440]} tone="success" show={s === 6} delay={0.6 + i * 0.15} />
        </g>
      ))}
      <Label x={250} y={610} size="sm" tone="danger" wrap={400} show={s === 6} delay={0.8}>
        must be unzipped from the start: one worker
      </Label>
      <Label x={750} y={610} size="sm" tone="success" wrap={400} show={s === 6} delay={0.8}>
        each part compressed alone: many workers
      </Label>

      {/* step 7: summary */}
      <Label x={500} y={300} size="md" weight={650} show={s >= 7}>
        fewer bytes to read ⇒ often faster, despite the CPU
      </Label>
      <Label x={500} y={620} size="sm" tone="muted" wrap={860} show={s >= 7} delay={0.8}>
        columns compress best · compress per chunk so many workers can read
      </Label>
      {CODECS.map((k, i) => (
        <Box key={k.name} x={200 + i * 300} y={450} w={260} h={110} tone={k.tone} fill="soft" label={k.name} sub={['fastest, larger', 'small, slow', 'small and fast'][i]} mono show={s >= 7} delay={0.2 + i * 0.2} />
      ))}
    </>
  );
}

export default defineChapter({
  title: 'Size vs speed',
  steps: [
    { caption: '**Compression** rewrites data in fewer bytes; **decompression** restores it exactly. Look at this `country` column: the same few values repeat again and again.', duration: 8500 },
    { caption: 'Write each run once with a count: `PT×3 US×2 PT×3`. Eight values become three short codes, and nothing is lost. Real codecs find many kinds of repeats, but **repetition is what shrinks**.', duration: 10000 },
    {
      caption: 'Compressed files are cheaper to store, and a query has far fewer bytes to pull from disk or network. Reading is usually the slow part, so the scan often finishes **sooner**, even with the extra CPU work.',
      duration: 11000,
      checkpoint: {
        prompt: 'A compressed file must be decompressed by the CPU before a query can use it. Compared with the raw file, is the scan usually slower or faster?',
        options: ['Slower: decompressing adds work', 'Often faster: there are far fewer bytes to read, and reading is the slow part'],
        answer: 1,
        explanation: 'Disks and networks are slow compared with the CPU, so cutting the bytes read usually saves more time than decompression costs.',
      },
    },
    { caption: 'A **codec**, a compress-decompress algorithm, picks a point on a trade-off: smaller files cost more CPU time. **Snappy** barely slows anything down but leaves files larger. **Gzip** squeezes harder but is slow.', duration: 10500 },
    { caption: '**Zstd** (Zstandard) usually gets close to gzip\'s size at close to snappy\'s speed, and its **level** setting trades more CPU for a smaller file. Fast codecs for data read often; stronger ones for archives.', duration: 10500 },
    { caption: 'Columnar files compress best: a column chunk holds one type of value, full of repeats, while a row mixes ids, names and amounts. Parquet compresses each chunk separately, so readers still skip what they don\'t need.', duration: 11000 },
    { caption: 'One trap: a single big gzip-compressed CSV can only be unzipped from the start, so **one worker** must read it all. Parquet compresses each part on its own, so many workers can read one file in parallel.', duration: 10500 },
    { caption: 'The interview answer: compression trades CPU for fewer bytes, and since reading bytes is the slow part it often speeds queries up. Snappy is fastest, gzip small but slow, zstd small and fast.', duration: 9500 },
  ],
  Scene,
});
