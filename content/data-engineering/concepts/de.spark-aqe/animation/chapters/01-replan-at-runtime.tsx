'use client';
import { Arrow, Box, Label, Meter, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';
import type { Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   plan operators ink · shuffles (Exchange) danger · estimates warning
 *   real runtime statistics and AQE's changes success · key point accent
 * All sizes are illustrative.
 */

const JOIN: Point = [500, 185];
const EX_O: Point = [260, 330];
const SCAN_O: Point = [260, 460];
const EX_U: Point = [740, 300];
const FILTER: Point = [740, 400];
const SCAN_U: Point = [740, 500];

const TINY = [3, 1, 2, 4, 2, 1, 3, 2, 5, 1, 2, 3, 1, 4, 2, 3, 1, 2, 2, 6];
const MERGED = [12, 12, 12, 14];
const tinyX = (i: number) => 95 + i * 43;

const SKEW_BEFORE = [['p0', 300], ['p1', 280], ['p2', 2400], ['p3', 310]] as const;
const SKEW_AFTER = [['p0', 300], ['p1', 280], ['p2 · 1', 600], ['p2 · 2', 600], ['p2 · 3', 600], ['p2 · 4', 600], ['p3', 310]] as const;
const SX = 160;
const SPX = 0.3;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const plan = s <= 2;
  const broadcast = s >= 2;

  return (
    <>
      <SceneTitle sub="re-plan between stages using real sizes, not estimates">Adaptive query execution</SceneTitle>

      {/* the plan */}
      <Arrow from={[EX_O[0], EX_O[1] - 30]} to={[JOIN[0] - 80, JOIN[1] + 32]} tone="muted" show={plan} />
      <Arrow from={[EX_U[0], EX_U[1] - 30]} to={[JOIN[0] + 80, JOIN[1] + 32]} tone={broadcast ? 'success' : 'muted'} show={plan} />
      <Arrow from={[SCAN_O[0], SCAN_O[1] - 32]} to={[EX_O[0], EX_O[1] + 30]} tone="muted" show={plan} />
      <Arrow from={[FILTER[0], FILTER[1] - 28]} to={[EX_U[0], EX_U[1] + 30]} tone="muted" show={plan} />
      <Arrow from={[SCAN_U[0], SCAN_U[1] - 32]} to={[FILTER[0], FILTER[1] + 28]} tone="muted" show={plan} />

      <Box x={JOIN[0]} y={JOIN[1]} w={340} h={64} label={broadcast ? 'BroadcastHashJoin' : 'SortMergeJoin'} labelSize="sm" mono tone={broadcast ? 'success' : 'ink'} fill={broadcast ? 'soft' : 'surface'} glow={s === 2} glowTone="success" show={plan} delay={s === 2 ? 1.4 : 0} />
      <Box x={EX_O[0]} y={EX_O[1]} w={290} h={58} label="Exchange" labelSize="sm" mono tone="danger" fill="soft" sub={broadcast ? 'local read, no sort' : 'shuffle + sort'} show={plan} />
      <Box x={SCAN_O[0]} y={SCAN_O[1]} w={250} h={62} label="scan orders" labelSize="sm" tone="ink" sub="1 TB" show={plan} />
      <Box x={EX_U[0]} y={EX_U[1]} w={250} h={58} label={broadcast ? 'broadcast' : 'Exchange'} labelSize="sm" mono tone={broadcast ? 'success' : 'danger'} fill="soft" show={plan} delay={s === 2 ? 1.4 : 0} />
      <Box x={FILTER[0]} y={FILTER[1]} w={250} h={54} label="country = 'IS'" labelSize="sm" mono tone="ink" show={plan} />
      <Box x={SCAN_U[0]} y={SCAN_U[1]} w={250} h={62} label="scan users" labelSize="sm" tone="ink" sub="5 GB file" show={plan} />

      <Label x={500} y={420} size="sm" tone="warning" wrap={220} show={s === 0} delay={0.4}>
        estimate: about 5 GB, too big to broadcast
      </Label>

      {/* stage 1 runs and reports real sizes */}
      <Box x={500} y={402} w={920} h={290} tone="success" fill="none" dashed show={s === 1} />
      <Label x={500} y={565} size="xs" tone="success" show={s === 1}>
        stage 1: scans + shuffle writes run first
      </Label>
      {s === 1 && <Travel path={[[EX_U[0] + 125, EX_U[1]], [935, EX_U[1]], [935, 200]]} label="4 MB" tone="success" delay={0.6} duration={1.3} glow />}
      <Label x={500} y={620} size="sm" tone="success" wrap={900} show={s === 1} delay={1.8}>
        now Spark knows the real size of every shuffle partition: filtered users are only 4 MB
      </Label>
      <Label x={500} y={620} size="sm" tone="success" wrap={900} show={s === 2} delay={1.6}>
        re-planned: small side broadcast, no sort; orders&apos; shuffle files read where they were written
      </Label>

      {/* coalesce tiny shuffle partitions */}
      {TINY.map((mb, i) => (
        <Box key={`t${i}`} x={tinyX(i)} y={280 - mb * 6} w={34} h={12 + mb * 12} radius={4} tone="danger" fill="soft" show={s === 3} delay={i * 0.03} />
      ))}
      <Label x={500} y={360} size="sm" tone="danger" show={s === 3} delay={0.4}>
        200 shuffle partitions, most tiny (20 drawn)
      </Label>
      {s === 3 && [0, 1, 2, 3].map((g) => <Travel key={`g${g}`} path={[[tinyX(g * 5 + 2), 300], [160 + g * 230, 470]]} tone="success" w={22} h={14} absorb delay={0.8 + g * 0.2} duration={0.8} />)}
      {MERGED.map((mb, g) => (
        <Box key={`m${g}`} x={160 + g * 230} y={530} w={170} h={90} label={`${mb} MB`} labelSize="sm" tone="success" fill="soft" show={s === 3} delay={1.6 + g * 0.1} />
      ))}
      <Label x={500} y={630} size="sm" tone="success" show={s === 3} delay={1.9}>
        merged into fewer, reasonably sized partitions: fewer tiny tasks
      </Label>

      {/* split a skewed join partition */}
      <Label x={60} y={175} size="sm" tone="muted" anchor="start" show={s === 4}>
        before: one join partition far above the median
      </Label>
      {SKEW_BEFORE.map(([n, r], i) => (
        <g key={`sb${n}`}>
          <Label x={SX - 20} y={215 + i * 36 + 6} size="xs" mono tone="muted" anchor="end" show={s === 4}>{n}</Label>
          <Meter x={SX} y={215 + i * 36} w={r * SPX} h={12} value={s === 4 ? 1 : 0} duration={0.6} delay={0.2} tone={r > 1000 ? 'danger' : 'info'} show={s === 4} />
        </g>
      ))}
      <Label x={60} y={390} size="sm" tone="success" anchor="start" show={s === 4} delay={0.8}>
        after: p2 split into 4 pieces, each joined with a copy of the other side&apos;s p2
      </Label>
      {SKEW_AFTER.map(([n, r], i) => (
        <g key={`sa${n}`}>
          <Label x={SX - 20} y={430 + i * 36 + 6} size="xs" mono tone="muted" anchor="end" show={s === 4} delay={1}>{n}</Label>
          <Meter x={SX} y={430 + i * 36} w={r * SPX} h={12} value={s === 4 ? 1 : 0} duration={0.6} delay={1.1} tone={n.startsWith('p2') ? 'success' : 'info'} show={s === 4} />
        </g>
      ))}

      {/* limits */}
      <Table
        x={50}
        y={180}
        columns={['AQE can', 'it cannot']}
        colW={[450, 450]}
        rowH={62}
        rows={[
          ['switch to a broadcast join', 'act before the first shuffle'],
          ['merge tiny shuffle partitions', 'help a job with no shuffle'],
          ['split skewed join partitions', 'fix every skewed groupBy'],
        ]}
        highlightCols={{ 0: 'success' }}
        show={s >= 5}
      />
      <Label x={500} y={470} size="sm" mono tone="muted" show={s >= 5} delay={0.3}>
        explain(): AdaptiveSparkPlan isFinalPlan=false
      </Label>
      <Label x={500} y={540} size="sm" tone="ink" wrap={860} show={s >= 6} delay={0.3}>
        After each shuffle stage, real sizes replace estimates and the rest of the plan is redone.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Re-plan with real numbers',
  steps: [
    { caption: 'Orders join users filtered to one small country. Before running, the optimizer only has **estimates**: it sees a 5 GB users file, cannot know how few rows the filter keeps, and picks a **sort-merge join** (shuffle and sort both sides). Sizes are illustrative.', duration: 13000 },
    { caption: '**Adaptive query execution (AQE)** runs the query **stage by stage**. A stage ends at a **shuffle**. When stage 1 finishes writing its shuffle files, Spark knows the **real size** of every shuffle partition: the filtered users are only 4 MB.', duration: 12500 },
    {
      caption: 'AQE **re-plans** the stages that have not run yet. With real sizes, the sort-merge join becomes a **broadcast join**: the 4 MB side is copied to every executor, the sort is skipped, and orders\' shuffle files are read where they were written.',
      duration: 13000,
      checkpoint: {
        prompt: 'After stage 1, Spark learns the filtered users are only 4 MB, not 5 GB. What can AQE change?',
        options: ['Nothing: the plan is fixed before the query starts', 'Switch the remaining join to a broadcast join', 'Rerun the whole query from the start'],
        answer: 1,
        explanation: 'AQE re-optimizes the stages that have not run yet using the real statistics, so the join can still become a broadcast join.',
      },
    },
    { caption: 'Second trick: **coalescing shuffle partitions**. A shuffle makes 200 partitions by default; if most are tiny, AQE **merges** neighbours into fewer, reasonably sized ones, so there are fewer tiny tasks and less tuning by hand.', duration: 12000 },
    { caption: 'Third trick: **skew join** handling. One join partition is far bigger than the median, so AQE **splits** it into pieces and joins each piece with a copy of the matching partition from the other side. No single task straggles.', duration: 12000 },
    { caption: 'The limits: AQE acts only **at shuffle boundaries**, so it cannot change the first scan or a job with no shuffle, and its skew handling targets joins. It is on by default; `explain()` shows the starting plan as `AdaptiveSparkPlan isFinalPlan=false`.', duration: 13000 },
    { caption: 'Interview answer: AQE re-optimizes a query at runtime. After each shuffle stage it uses real partition sizes to switch sort-merge joins to broadcast joins, coalesce tiny shuffle partitions and split skewed join partitions. It only acts at shuffle boundaries.', duration: 12000 },
  ],
  Scene,
});
