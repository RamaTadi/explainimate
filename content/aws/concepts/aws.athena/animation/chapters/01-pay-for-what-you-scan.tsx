'use client';
import { Box, CodeBlock, Label, Meter, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   files in S3 ink · files or columns the query reads warning · skipped data faint
 *   the query (Athena) accent · cheap result success · expensive result danger
 * Sizes are illustrative: 1 GB of CSV per day for a year; Parquet compresses about 4x,
 * and the query reads 2 of 10 columns (1 GB × 0.25 × 2/10 = 0.05 GB).
 */

const SQL = `SELECT country, SUM(amount)
FROM orders
WHERE dt = '2026-12-01'
GROUP BY country`;

const COLS = 7;
const ROWS = 5;
const TARGET = 3; // the cell standing for 2026-12-01
const cellX = (i: number) => 96 + (i % COLS) * 68;
const cellY = (i: number) => 300 + Math.floor(i / COLS) * 58;
const PQ_COLS = ['order_id', 'customer', 'country', 'city', 'amount', 'currency', 'ts', 'status', 'channel', 'device'];
const WANT = [2, 4];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grid = s <= 2;
  const scanned = { 1: '≈ 365 GB', 2: '≈ 1 GB', 3: '≈ 0.05 GB' }[s as 1 | 2 | 3];
  const scanTone: Tone = s === 1 ? 'danger' : 'success';

  const cellTone = (i: number): Tone => {
    if (s === 1) return 'warning';
    if (s === 2) return i === TARGET ? 'warning' : 'faint';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="serverless SQL on S3, billed per byte scanned">Athena</SceneTitle>

      <CodeBlock x={550} y={150} w={420} lineH={36} lineNumbers={false} lang="sql" title="the query" code={SQL} highlight={s === 2 ? [3] : s === 3 ? [1] : []} show={s <= 3} />

      {/* the files: one per day */}
      <Label x={60} y={240} anchor="start" size="sm" tone="muted" show={grid}>
        {s === 2 ? 'S3: one folder per day (dt=…)' : 'S3: orders as CSV, one file per day'}
      </Label>
      {Array.from({ length: COLS * ROWS }, (_, i) => i).map((i) => (
        <Box key={`d${i}`} x={cellX(i)} y={cellY(i)} w={60} h={46} tone={cellTone(i)} fill={cellTone(i) === 'warning' ? 'soft' : 'surface'} glow={s === 2 && i === TARGET} glowTone="warning" label={s === 2 && i === TARGET ? '12-01' : undefined} labelSize="xs" mono show={grid} delay={s === 0 ? i * 0.02 : s === 1 ? 0.3 + i * 0.04 : 0} />
      ))}
      <Label x={330} y={600} size="xs" tone="faint" show={grid}>(35 of 365 days drawn)</Label>

      {/* step 3: inside one Parquet file */}
      <Label x={60} y={240} anchor="start" size="sm" tone="muted" show={s === 3}>
        one day as Parquet: a chunk per column
      </Label>
      {PQ_COLS.map((col, i) => {
        const want = WANT.includes(i);
        return <Box key={col} x={95 + i * 50} y={420} w={42} h={260} tone={want ? 'warning' : 'faint'} fill={want ? 'soft' : 'surface'} glow={want} glowTone="warning" show={s === 3} delay={want ? 1 : i * 0.05} />;
      })}
      {WANT.map((i) => (
        <Label key={`w${i}`} x={95 + i * 50} y={575} size="xs" mono tone="warning" show={s === 3} delay={1.2}>
          {PQ_COLS[i]!}
        </Label>
      ))}
      <Label x={320} y={620} size="sm" tone="muted" show={s === 3} delay={1.4} wrap={520}>
        the other 8 columns are never read
      </Label>

      {/* the bill for this query */}
      <Box x={775} y={440} w={390} h={130} tone={scanTone} fill="soft" glow={s === 2 || s === 3} glowTone={scanTone} show={s >= 1 && s <= 3} delay={s === 1 ? 1.8 : 0.8}>
        <Label y={-28} size="sm" tone="muted">data scanned (and billed)</Label>
        <Label y={22} size="xl" weight={700} tone={scanTone}>{scanned ?? ''}</Label>
      </Box>
      <Label x={775} y={560} size="sm" tone="muted" wrap={380} show={s >= 1 && s <= 3} delay={s === 1 ? 2.2 : 1.2}>
        {s === 1 ? 'no partitions: every file is read' : s === 2 ? 'partition pruning: one folder' : 'Parquet: 2 of 10 columns, compressed'}
      </Label>

      {/* step 4: the three layouts side by side */}
      {[
        { label: 'CSV, no partitions', v: 1, t: '365 GB', tone: 'danger' as Tone },
        { label: 'CSV + date partitions', v: 1 / 365, t: '1 GB', tone: 'warning' as Tone },
        { label: 'Parquet + date partitions', v: 0.05 / 365, t: '0.05 GB', tone: 'success' as Tone },
      ].map((r, i) => (
        <Meter key={r.label} x={120} y={260 + i * 120} w={760} h={22} value={r.v} tone={r.tone} label={r.label} valueLabel={r.t} duration={1.4} delay={0.3 + i * 0.5} show={s === 4} />
      ))}
      <Label x={500} y={640} size="md" tone="success" show={s === 4} delay={2} wrap={820}>
        Same answer, about 7,300 times less data scanned.
      </Label>

      {/* step 5: Athena or Redshift */}
      <Box x={270} y={400} w={400} h={240} tone="accent" fill="soft" show={s === 5} delay={0.2}>
        <Label y={-70} size="lg" weight={700}>Athena</Label>
        <Label y={30} size="sm" tone="muted" wrap={340}>ad hoc questions on the lake. Nothing running; pay per query.</Label>
      </Box>
      <Box x={730} y={400} w={400} h={240} tone="info" fill="soft" show={s === 5} delay={0.6}>
        <Label y={-70} size="lg" weight={700}>Redshift</Label>
        <Label y={30} size="sm" tone="muted" wrap={340}>dashboards all day on big, joined tables. A warehouse that is always on.</Label>
      </Box>

      <Label x={500} y={420} size="md" wrap={840} show={s === 6} delay={0.2}>
        Serverless SQL over S3, billed per byte scanned. Partitions skip folders; Parquet reads only the needed columns.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pay for what you scan',
  steps: [
    { caption: '**Athena** runs SQL straight on files in S3. No servers: you pick a table from the Glue Data Catalog, write a query, and Athena reads the files. You pay for the **bytes each query scans**. Here: one year of orders, one CSV file per day.', duration: 12500 },
    { caption: 'The query wants one day. But with plain CSV and no partitions, Athena cannot tell which files hold that day, so it reads **every file**: about 365 GB (illustrative numbers).', duration: 11000 },
    {
      caption: 'Now store each day in its own folder, `dt=2026-12-01/`, registered as a **partition**. The `WHERE dt = …` filter lets Athena skip every other folder. This is **partition pruning**: about 1 GB.',
      duration: 12000,
      checkpoint: {
        prompt: 'The same files are split into one folder per day and registered as partitions. How much does the one-day query scan now?',
        options: ['Still the whole year: the filter runs after reading', 'Only the folder for that day', 'Nothing: partitions store precomputed sums'],
        answer: 1,
        explanation: 'Athena uses the partition filter to choose folders before reading, so it opens only dt=2026-12-01/.',
      },
    },
    { caption: 'Convert that folder to **Parquet**: each column is stored separately and compressed. The query needs only `country` and `amount`, 2 of 10 columns, so Athena reads just those chunks: about 0.05 GB.', duration: 12000 },
    { caption: 'Side by side: the same answer, but about **7,300 times** less data read, so the query is that much cheaper and much faster. Also select only needed columns and avoid thousands of tiny files.', duration: 11500 },
    { caption: 'When to use it: Athena fits ad hoc questions and occasional reports on the lake. When dashboards query the same big, joined tables all day, a warehouse such as **Redshift** is usually faster and cheaper.', duration: 11000 },
    { caption: 'The interview answer: Athena is serverless SQL over S3, billed per byte scanned. Partitioning lets queries skip folders and Parquet lets them read only the needed columns, compressed, so the same query scans orders of magnitude less.', duration: 12500 },
  ],
  Scene,
});
