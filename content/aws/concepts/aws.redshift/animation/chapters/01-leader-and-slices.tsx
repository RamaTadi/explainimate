'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   client ink · leader node accent · compute nodes and slices info
 *   rows, tasks and partial results in flight warning · final answer success · network shuffle danger
 * The amounts are illustrative; partial sums computed: 50, 125, 50, 80 → 305.
 */

const LEADER: Point = [500, 215];
const SLICES = [
  { x: 160, vals: [30, 12, 8], sum: 50 },
  { x: 380, vals: [45, 20, 60], sum: 125 },
  { x: 620, vals: [15, 25, 10], sum: 50 },
  { x: 840, vals: [40, 5, 35], sum: 80 },
];
const SLICE_Y = 500;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cluster = s <= 5;
  const vals = s >= 1 && s <= 4;
  const join = s === 5;

  const sliceTone = (): Tone => (s === 3 ? 'warning' : 'info');

  return (
    <>
      <SceneTitle sub="massively parallel, column by column">Redshift</SceneTitle>

      <NetNode kind="client" x={110} y={LEADER[1]} size={64} tone="ink" label="analyst" show={cluster && !join} />
      <NetNode kind="server" x={LEADER[0]} y={LEADER[1]} size={84} tone="accent" label="leader node" sub="plans · combines" glow={s === 2 || s === 4} show={cluster && !join} />
      <Box x={790} y={LEADER[1]} w={340} h={64} tone={s === 4 ? 'success' : 'muted'} fill="soft" label={s === 4 ? 'SUM(amount) = 305' : 'SELECT SUM(amount) FROM orders'} labelSize="xs" mono glow={s === 4} glowTone="success" show={s >= 2 && s <= 4} delay={s === 4 ? 2.4 : 0} />

      <Swimlane x={40} y={330} w={440} h={340} title="compute node 1" tone="info" show={cluster} delay={0.3} />
      <Swimlane x={520} y={330} w={440} h={340} title="compute node 2" tone="info" show={cluster} delay={0.5} />
      {SLICES.map((sl, i) => (
        <Box key={`sl${i}`} x={sl.x} y={SLICE_Y + 20} w={180} h={220} tone={sliceTone()} fill="soft" tag={`slice ${i + 1}`} glow={s === 3} glowTone="warning" show={cluster} delay={0.6 + i * 0.15} />
      ))}
      {/* the amount column on every slice */}
      {SLICES.map((sl, i) =>
        sl.vals.map((v, k) => (
          <Box key={`v${i}-${k}`} x={sl.x} y={SLICE_Y - 55 + k * 42} w={120} h={36} tone={s === 3 ? 'warning' : 'info'} fill="surface" label={String(v)} labelSize="sm" mono show={vals} delay={s === 1 ? 0.6 + k * 0.4 + i * 0.1 : 0} />
        )),
      )}
      {SLICES.map((sl, i) => (
        <Label key={`col${i}`} x={sl.x} y={SLICE_Y + 105} size="xs" tone="muted" show={vals}>amount column</Label>
      ))}
      {s === 1 && SLICES.map((sl, i) => <Travel key={`load${i}`} path={[[500, 290], [sl.x, SLICE_Y - 80]]} label={i === 0 ? 'rows' : undefined} size="xs" tone="warning" absorb delay={0.2 + i * 0.1} duration={0.8} />)}

      {/* the query: leader sends work, slices answer */}
      {s === 2 && <Travel key="q" path={[[150, LEADER[1]], [LEADER[0] - 50, LEADER[1]]]} label="SQL" size="xs" tone="warning" absorb delay={0.3} duration={0.8} />}
      {s === 2 && SLICES.map((sl, i) => <Travel key={`task${i}`} path={[[LEADER[0], LEADER[1] + 50], [sl.x, SLICE_Y - 80]]} label={i === 0 ? 'task' : undefined} size="xs" tone="warning" absorb delay={1.3 + i * 0.1} duration={0.8} />)}
      {SLICES.map((sl, i) => (
        <Label key={`ps${i}`} x={sl.x} y={SLICE_Y + 72} size="md" weight={700} tone="warning" show={s === 3 || s === 4} delay={s === 3 ? 1.2 : 0}>
          {`= ${sl.sum}`}
        </Label>
      ))}
      {s === 4 && SLICES.map((sl, i) => <Travel key={`up${i}`} path={[[sl.x, SLICE_Y - 80], [LEADER[0], LEADER[1] + 50]]} label={String(sl.sum)} size="xs" tone="warning" absorb delay={0.3 + i * 0.15} duration={1} />)}

      {/* distribution keys and joins */}
      {join && SLICES.map((sl, i) => (
        <Box key={`j${i}`} x={sl.x} y={SLICE_Y + 20} w={160} h={120} tone="success" fill="surface" label={`customer ${i + 1}`} sub="+ their orders" labelSize="xs" show={join} delay={0.6 + i * 0.2} />
      ))}
      <Label x={500} y={230} size="sm" tone="success" show={join} delay={1.4} wrap={860}>
        both tables distributed on customer_id: each join runs on its own slice
      </Label>
      <Arrow from={[380, 640]} to={[620, 640]} bend={0.3} tone="danger" dashed label="otherwise: rows shipped across nodes" labelSize="xs" labelOffset={-30} show={join} delay={2.4} />

      {/* comparison */}
      <Table
        x={50}
        y={170}
        columns={['', 'RDS / Aurora', 'Redshift', 'Athena']}
        colW={[260, 220, 200, 200]}
        rowH={66}
        rows={[
          ['built for', 'transactions', 'analytics', 'ad hoc SQL'],
          ['stores', 'whole rows', 'columns', 'files in S3'],
          ['single-row write', 'fast', 'slow', 'not its job'],
          ['big scans/joins', 'slow', 'fast', 'per query'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 6}
      />

      <Label x={500} y={420} size="md" wrap={840} show={s === 7} delay={0.2}>
        Leader plans, slices scan their share of each column in parallel, leader combines. Co-locate join partners with distribution keys.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A leader and many slices',
  steps: [
    { caption: '**Redshift** is a **data warehouse**: a SQL database for analytics. A cluster has one **leader node** and several **compute nodes**, each split into **slices** with their own CPU, memory and disk.', duration: 11000 },
    { caption: 'When `orders` is loaded, its rows are spread across all four slices. Each slice stores its rows **column by column**, compressed, so here every slice holds its own piece of the `amount` column.', duration: 11500 },
    { caption: 'An analyst runs `SELECT SUM(amount) FROM orders`. It arrives at the leader, which plans the query and sends the same small **task** to every slice.', duration: 10000 },
    { caption: 'All four slices scan their own `amount` values **at the same time**, reading no other column. Each finds a **partial sum**: 50, 125, 50, 80.', duration: 10000 },
    {
      caption: 'The partial sums travel to the leader, which adds them: **305**. This is **MPP**, massively parallel processing. Add nodes, and each slice holds less, so big scans get faster.',
      duration: 11000,
      checkpoint: {
        prompt: 'Each slice has computed a partial sum: 50, 125, 50 and 80. What does the leader do next?',
        options: ['Re-reads every row to double-check', 'Adds the partial sums and returns 305', 'Returns the largest partial sum, 125'],
        answer: 1,
        explanation: 'Slices do the heavy scanning in parallel; the leader only combines their small partial results.',
      },
    },
    { caption: 'Joins depend on where rows live. A **distribution key** picks each row\'s slice. Distribute `orders` and `customers` on `customer_id` and partners sit together; otherwise rows are shipped between nodes first, which is slow.', duration: 13000 },
    { caption: 'So: RDS and Aurora store whole rows for fast small transactions; Redshift is slow at single-row writes but fast at big scans and joins; Athena runs ad hoc SQL on S3 files, billed per query.', duration: 11500 },
    { caption: 'The interview answer: Redshift is a columnar MPP warehouse. The leader plans each query and splits it across slices that scan in parallel, then combines the results. Use it for heavy constant analytics, RDS for transactions, Athena for ad hoc lake queries.', duration: 13000 },
  ],
  Scene,
});
