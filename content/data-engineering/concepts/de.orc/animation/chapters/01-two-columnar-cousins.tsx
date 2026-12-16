'use client';
import { Box, Label, Meter, SceneTitle, Swimlane, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   Parquet accent · ORC info · statistics / indexes warning
 *   matching parts (the mapping) success · skipped data dimmed
 */

const LANES = [
  { key: 'pq', title: 'orders.parquet', tone: 'accent' as Tone, x: 40, group: 'row group', footer: 'footer: schema · stats', index: false },
  { key: 'orc', title: 'orders.orc', tone: 'info' as Tone, x: 520, group: 'stripe', footer: 'file footer: schema · stats', index: true },
];
const LANE_W = 440;
const COLS = ['id', 'cust', 'amount'];
const groupY = (g: number) => 290 + g * 140;
const FOOTER_Y = 560;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const layout = s >= 1 && s <= 4;
  const mapping = s === 2;
  const query = s === 3;
  const indexes = s === 4;

  return (
    <>
      <SceneTitle sub="same idea, different ecosystem">ORC vs Parquet</SceneTitle>

      {/* step 0: the name */}
      <Box x={500} y={360} w={760} h={220} tone="info" fill="soft" show={s === 0}>
        <Label y={-55} size="xl" weight={650} tone="info">ORC</Label>
        <Label y={15} size="md">Optimized Row Columnar</Label>
        <Label y={65} size="sm" tone="muted">"Row" in the name, but it stores columns</Label>
      </Box>

      {/* steps 1-4: the two layouts side by side */}
      {LANES.map((l, li) => {
        const cx = l.x + LANE_W / 2;
        const showLane = layout && (li === 0 || s >= 1);
        return (
          <g key={l.key}>
            <Swimlane x={l.x} y={150} w={LANE_W} h={460} title={l.title} tone={l.tone} active={query || (indexes && li === 1)} show={showLane} delay={li * 0.6} />
            {[0, 1].map((g) => {
              const skipped = query && g === 0;
              return (
                <g key={g} opacity={skipped ? 0.3 : 1}>
                  <Box x={cx} y={groupY(g)} w={400} h={110} tone={mapping ? 'success' : l.tone} fill="soft" tag={`${l.group} ${g + 1}`} glow={mapping} glowTone="success" show={showLane} delay={li * 0.6 + 0.2 + g * 0.2} />
                  {(l.index ? ['index', ...COLS] : COLS).map((col, ci, arr) => {
                    const w = l.index ? 86 : 112;
                    const x = cx + (ci - (arr.length - 1) / 2) * (w + 8);
                    const isIndex = col === 'index';
                    const hit = query && !skipped && col === 'amount';
                    const tone: Tone = isIndex ? 'warning' : hit ? 'success' : 'muted';
                    return (
                      <g key={col} opacity={query && !isIndex && col !== 'amount' ? 0.35 : 1}>
                        <Box x={x} y={groupY(g) + 6} w={w} h={56} mono labelSize="xs" label={col} tone={tone} fill={isIndex || hit ? 'soft' : 'surface'} glow={(indexes && isIndex) || hit} glowTone={isIndex ? 'warning' : 'success'} show={showLane} delay={li * 0.6 + 0.4 + ci * 0.1} />
                      </g>
                    );
                  })}
                </g>
              );
            })}
            <Box x={cx} y={FOOTER_Y} w={400} h={60} tone={mapping ? 'success' : 'warning'} fill="soft" label={l.footer} labelSize="sm" glow={mapping} glowTone="success" show={showLane} delay={li * 0.6 + 0.6} />
          </g>
        );
      })}
      <Label x={500} y={672} size="sm" weight={650} tone="success" show={mapping} delay={0.4}>
        row group = stripe · column chunk = column data · footer = file footer
      </Label>
      <Label x={500} y={672} size="sm" weight={650} tone="success" show={query} delay={0.4}>
        both: read only amount, skip group 1 by its stats (max below the filter)
      </Label>
      <Label x={500} y={672} size="sm" tone="warning" wrap={880} show={indexes}>
        ORC extra: small indexes inside each stripe can skip finer slices of rows
      </Label>
      <Label x={500} y={712} size="xs" tone="faint" show={indexes}>
        overall speed: broadly similar; it depends on the data and the engine
      </Label>

      {/* steps 5-7: ecosystem */}
      <Table
        x={60}
        y={160}
        columns={['tool', 'Parquet', 'ORC']}
        colW={[280, 300, 300]}
        rowH={56}
        rows={[
          ['Spark', 'default format', 'supported'],
          ['pandas / pyarrow', 'first-class', 'supported'],
          ['Delta Lake tables', 'yes (only format)', 'no'],
          ['Iceberg tables', 'default', 'supported'],
          ['Hive platforms', 'supported', 'long-time favourite'],
        ]}
        highlightCols={{ 1: 'accent', 2: 'info' }}
        show={s >= 5}
      />
      <Meter x={60} y={540} w={860} h={20} value={0.92} tone="accent" label="Parquet: ecosystem support" duration={1.6} delay={0.5} show={s >= 5} />
      <Meter x={60} y={610} w={860} h={20} value={0.55} tone="info" label="ORC: ecosystem support" duration={1.2} delay={0.7} show={s >= 5} />
      <Label x={500} y={668} size="xs" tone="faint" show={s >= 5}>
        meters are illustrative
      </Label>
      <Label x={500} y={712} size="sm" weight={650} tone="accent" wrap={880} show={s >= 6}>
        default to Parquet; ORC if your platform is built on it
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two columnar cousins',
  steps: [
    { caption: '**ORC** stands for Optimized Row Columnar. It grew up in the Hadoop and Hive world of big data tools. Despite "Row" in the name, it stores data **column by column**, like Parquet.', duration: 9000 },
    { caption: 'Put the two files side by side. Parquet: row groups, a chunk per column, a footer. ORC: **stripes**, column data inside each, and a file footer. They look almost the same.', duration: 9500 },
    { caption: 'Map the parts: a **stripe** is ORC\'s row group, its column data is the column chunk, and both end with a footer holding the schema, where everything sits, and statistics.', duration: 9500 },
    { caption: 'So the same query behaves the same way. `SUM(amount) WHERE amount > 500` reads only the amount column in both files, and both skip group 1 because its stored maximum is too small.', duration: 10000 },
    { caption: 'One difference: ORC also keeps small **indexes** for slices of rows inside each stripe, so it can sometimes skip at a finer grain. Overall speed is broadly similar, depending on the data and engine.', duration: 10000 },
    {
      caption: 'What decides is the **ecosystem**: Parquet is Spark\'s default, first-class in pandas, the only data format of Delta Lake tables, and read by almost every engine. ORC is strongest on Hive-based platforms.',
      duration: 11000,
      checkpoint: {
        prompt: 'Both formats are columnar with similar speed. What usually decides between them?',
        options: ['A benchmark on your laptop', 'Which tools in your platform read and write it best', 'Which one has "columnar" in its name'],
        answer: 1,
        explanation: 'A file format is only as useful as the tools around it. Parquet is supported by default almost everywhere, ORC mostly in Hive-centred stacks.',
      },
    },
    { caption: 'So the practical rule: **default to Parquet**. Choose ORC when your existing platform is built around it, and do not convert a working ORC estate just for fashion.', duration: 8500 },
    { caption: 'The interview answer: ORC is a columnar format with stripes, column data, min/max indexes and a footer, so it gets the same pruning, compression and skipping as Parquet. Parquet usually wins on ecosystem support.', duration: 10500 },
  ],
  Scene,
});
