'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the file ink · row groups info · column chunks muted · footer (metadata) warning
 *   the chunks a query reads accent · skipped chunks dimmed
 */

const COLS = ['order_id', 'customer', 'country', 'amount'];
const GROUPS = [
  { name: 'row group 1', rows: 'rows 1-3', values: [['101 102 103'], ['Ana Bo Cy'], ['PT US PT'], ['30.0 12.5 8.0']] },
  { name: 'row group 2', rows: 'rows 4-6', values: [['104 105 106'], ['Di Ed Flo'], ['IN US PT'], ['45.0 20.0 60.0']] },
];
const AMOUNT = 3;
const CHUNK_W = 196;
const chunkX = (i: number) => 500 + (i - 1.5) * 206;
const groupY = (g: number) => 262 + g * 185;
const FOOTER_Y = 600;

const READ_CODE = `df = pd.read_parquet(path, columns=["amount"])
df["amount"].sum()   # 175.5`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const open = s >= 1 && s <= 5;
  const query = s === 4 || s === 5;

  return (
    <>
      <SceneTitle sub="row groups → column chunks → footer">Inside a Parquet file</SceneTitle>

      {/* step 0: a closed file */}
      <Box x={500} y={380} w={420} h={220} tone="ink" fill="surface" show={s === 0}>
        <Label y={-40} size="lg" mono weight={650}>orders.parquet</Label>
        <Label y={20} size="sm" tone="muted">6 orders · 4 columns</Label>
        <Label y={60} size="sm" tone="faint">what is inside?</Label>
      </Box>

      {/* steps 1-5: the opened file */}
      <Box x={500} y={420} w={900} h={530} tone="ink" fill="none" tag="orders.parquet" show={open} />
      {GROUPS.map((g, gi) => (
        <Box key={g.name} x={500} y={groupY(gi)} w={860} h={140} tone="info" fill="soft" tag={`${g.name} · ${g.rows}`} show={open} delay={gi * 0.3} />
      ))}
      {GROUPS.map((g, gi) =>
        COLS.map((col, ci) => {
          const wanted = ci === AMOUNT;
          const tone: Tone = query && wanted ? 'accent' : 'muted';
          return (
            <g key={`${gi}-${ci}`} opacity={query && !wanted ? 0.3 : 1}>
              <Box
                x={chunkX(ci)}
                y={groupY(gi)}
                w={CHUNK_W}
                h={104}
                tone={tone}
                fill={query && wanted ? 'soft' : 'surface'}
                label={col}
                labelSize="sm"
                mono
                sub={s >= 2 ? g.values[ci]![0] : undefined}
                glow={query && wanted}
                show={open && s >= 2}
                delay={s === 2 ? 0.2 + ci * 0.15 + gi * 0.4 : query && wanted ? 1.2 : 0.4}
              />
            </g>
          );
        }),
      )}
      {GROUPS.map((g, gi) => (
        <Label key={g.name} x={500} y={groupY(gi)} size="sm" mono show={s === 1} delay={0.3 + gi * 0.3}>
          {gi === 0 ? '101 Ana PT 30.0 · 102 Bo US 12.5 · 103 Cy PT 8.0' : '104 Di IN 45.0 · 105 Ed US 20.0 · 106 Flo PT 60.0'}
        </Label>
      ))}
      <Label x={500} y={600} size="sm" tone="faint" show={s === 2}>
        one column chunk per column, per row group
      </Label>

      <Box
        x={500}
        y={FOOTER_Y}
        w={860}
        h={84}
        tone="warning"
        fill="soft"
        glow={s === 3 || s === 4}
        glowTone="warning"
        label="footer: schema · where each chunk starts · min/max per chunk"
        labelSize="sm"
        show={s >= 3 && open}
      />
      <Label x={60} y={705} anchor="start" size="sm" tone="warning" show={s === 4}>
        ① read the footer
      </Label>
      <Label x={400} y={705} anchor="start" size="sm" tone="accent" show={s === 4} delay={1.2}>
        ② jump to the amount chunks only
      </Label>
      <CodeBlock x={60} y={652} w={880} lineH={36} code={READ_CODE} highlight={[1]} show={s === 5} />

      {/* step 6: Parquet vs CSV */}
      <Table
        x={60}
        y={170}
        columns={['', 'CSV', 'Parquet']}
        colW={[240, 320, 320]}
        rowH={62}
        rows={[
          ['layout', 'rows, as text', 'columns, binary'],
          ['types', 'guessed', 'in the footer'],
          ['size', 'large', 'compressed'],
          ['SUM(amount)', 'reads everything', 'reads one column'],
          ['human-readable', 'yes', 'no'],
          ['edit in place', 'yes', 'no: write new files'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s >= 6}
      />
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s >= 7} delay={0.2}>
        Open columnar format · row groups · column chunks · footer with schema and min/max stats.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Inside a Parquet file',
  steps: [
    { caption: '**Parquet** is an open file format that stores a table column by column. It is the usual format for analytics data. Let\'s open a small file of 6 orders and look inside.', duration: 8500 },
    { caption: 'Layer one: **row groups**. The rows are cut into batches, here 3 rows each; real files hold many thousands of rows per group. A writer buffers one group in memory, then writes it out.', duration: 10000 },
    { caption: 'Layer two: inside each row group, every column\'s values sit together as a **column chunk**. Each chunk holds one type of value and is compressed on its own.', duration: 9000 },
    { caption: 'Layer three: the **footer** at the end of the file. It stores the **schema**, column names and types, where every chunk starts, and each chunk\'s minimum and maximum value.', duration: 9500 },
    {
      caption: 'A query needs `SUM(amount)`. The reader opens the footer first, finds where the amount chunks start, and jumps straight to them. The other columns are **never read**.',
      duration: 10500,
      checkpoint: {
        prompt: 'To compute `SUM(amount)`, which parts of the file must the reader load?',
        options: ['The whole file, row group by row group', 'The footer, then only the amount chunks', 'Only the footer: it already stores the total'],
        answer: 1,
        explanation: 'The footer says where each chunk is; the reader then fetches just the amount chunks. The footer holds min and max, not sums.',
      },
    },
    { caption: 'In pandas that is one line: ask for `columns=["amount"]` and only those chunks come off the disk. The answer is 175.5.', duration: 7500 },
    { caption: 'Compared with CSV, Parquet keeps types, is much smaller, and lets queries read only their columns. The costs: it is binary, and files are never edited in place; changes mean writing new files.', duration: 10000 },
    { caption: 'The interview answer: Parquet is an open columnar format. Rows are split into row groups, each column stored as a compressed chunk, and a footer holds the schema and min/max stats, so readers fetch only what they need.', duration: 10000 },
  ],
  Scene,
});
