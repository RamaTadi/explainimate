'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   plan operators ink · scans (data sources) info · the filter accent
 *   shuffles (Exchange) danger · current phase accent · fused code success
 */

type Pos = Record<'project' | 'filter' | 'join' | 'scanO' | 'scanU', Point>;
const AS_WRITTEN: Pos = { project: [500, 180], filter: [500, 265], join: [500, 350], scanO: [300, 450], scanU: [700, 450] };
const OPTIMIZED: Pos = { project: [500, 180], filter: [700, 370], join: [500, 265], scanO: [300, 450], scanU: [700, 455] };

const PHASES = ['logical plan', 'analyze', 'optimize', 'physical plan', 'run: Tungsten'];

const QUERY = 'q = (orders.join(users, "user_id")\n           .filter(users.country == "IN")\n           .select("order_id", "amount"))\nq.explain()';

const PLAN = [
  '*(5) Project [order_id, amount]',
  '+- *(5) SortMergeJoin [user_id], [user_id]',
  '   :- *(2) Sort [user_id]',
  '   :  +- Exchange hashpartitioning(user_id)',
  '   :     +- *(1) FileScan orders [order_id,amount,user_id]',
  '   +- *(4) Sort [user_id]',
  '      +- Exchange hashpartitioning(user_id)',
  '         +- *(3) Filter (country = IN)',
  '            +- *(3) FileScan users [user_id,country]',
  '                 PushedFilters: [EqualTo(country,IN)]',
].join('\n');

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tree = s >= 1 && s <= 6;
  const p = s >= 3 ? OPTIMIZED : AS_WRITTEN;
  const phase = c.pick({ 0: -1, 1: 0, 2: 1, 3: 2, 5: 3, 6: 4, 7: -1 });
  const pruned = s >= 4;
  const edges: [Point, Point][] =
    s >= 3
      ? [[p.join, p.project], [p.scanO, p.join], [p.filter, p.join], [p.scanU, p.filter]]
      : [[p.filter, p.project], [p.join, p.filter], [p.scanO, p.join], [p.scanU, p.join]];

  return (
    <>
      <SceneTitle sub="Spark rewrites your query before running it">Catalyst and explain()</SceneTitle>

      <CodeBlock x={80} y={170} w={840} code={QUERY} highlight={[2]} show={s === 0} />
      <Label x={500} y={430} size="sm" tone="accent" wrap={820} show={s === 0} delay={0.4}>
        the filter is written after the join
      </Label>

      {/* the plan tree: data flows up from the scans */}
      {tree &&
        edges.map(([a, b], i) => (
          <Arrow key={`e${s >= 3 ? 'o' : 'w'}${i}`} from={[a[0], a[1] - 31]} to={[b[0], b[1] + 28]} trim={[2, 4]} tone="muted" delay={s === 3 ? 1.2 : 0} />
        ))}
      <Box x={p.project[0]} y={p.project[1]} w={230} h={56} label="select 2 columns" labelSize="sm" tone="ink" show={tree} />
      <Box x={p.join[0]} y={p.join[1]} w={230} h={56} label="join on user_id" labelSize="sm" tone="ink" show={tree} sub={s >= 5 ? 'SortMergeJoin' : undefined} />
      <Box x={p.filter[0]} y={p.filter[1]} w={230} h={56} label="country = IN" labelSize="sm" tone="accent" fill="soft" glow={s === 3} show={tree} delay={s === 3 ? 0.2 : 0} />
      <Box x={p.scanO[0]} y={p.scanO[1]} w={290} h={62} label="scan orders" labelSize="sm" tone="info" fill="soft" sub={pruned ? 'order_id, amount, user_id' : 'all columns'} glow={s === 4} glowTone="info" show={tree} />
      <Box x={p.scanU[0]} y={p.scanU[1]} w={290} h={62} label="scan users" labelSize="sm" tone="info" fill="soft" sub={pruned ? 'user_id, country' : 'all columns'} glow={s === 4} glowTone="info" show={tree} />

      <Label x={830} y={190} size="sm" tone="success" show={s === 2} delay={0.3} wrap={260}>
        users.country: found, type string
      </Label>
      <Label x={250} y={300} size="sm" tone="accent" show={s === 3} delay={1.4} wrap={300}>
        filter first: fewer rows reach the join
      </Label>
      <Label x={500} y={530} size="sm" tone="info" show={s === 4} delay={0.3}>
        column pruning: read only the columns used
      </Label>
      <Label x={830} y={250} size="sm" tone="danger" show={s === 5} delay={0.3} wrap={260}>
        both sides shuffled by user_id
      </Label>
      <Box x={500} y={330} w={640} h={330} tone="success" fill="none" dashed show={s === 6} delay={0.2} />
      <Label x={500} y={530} size="sm" tone="success" wrap={860} show={s === 6} delay={0.5}>
        Tungsten: compact binary rows; neighbouring steps (scan + filter) fused into one generated function
      </Label>

      {/* the phases */}
      {PHASES.map((ph, i) => (
        <Box key={ph} x={120 + i * 190} y={640} w={178} h={56} label={ph} labelSize="sm" tone={phase === i ? 'accent' : 'muted'} fill={phase === i ? 'soft' : 'surface'} glow={phase === i} show={tree} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Arrow key={`ph${i}`} from={[209 + i * 190, 640]} to={[221 + i * 190, 640]} tone="faint" show={tree} />
      ))}

      {/* explain() output */}
      <CodeBlock
        x={40}
        y={150}
        w={920}
        lineH={34}
        size="xs"
        lang="text"
        title="q.explain()  (simplified)"
        code={PLAN}
        highlight={c.pick({ 7: [9, 10, 5], 8: [4, 7], 9: [2] })}
        focus={s >= 7 && s <= 9}
        show={s >= 7}
      />
      <Label x={500} y={600} size="sm" tone="accent" wrap={880} show={s === 7} delay={0.3}>
        read bottom-up: scans first; check their columns and PushedFilters
      </Label>
      <Label x={500} y={600} size="sm" tone="danger" wrap={880} show={s === 8} delay={0.3}>
        each Exchange is a shuffle: usually the most expensive step
      </Label>
      <Label x={500} y={600} size="sm" tone="ink" wrap={880} show={s === 9} delay={0.3}>
        the join algorithm Spark picked; *(n) marks steps fused by generated code
      </Label>
      <Label x={500} y={660} size="sm" tone="muted" wrap={880} show={s >= 10} delay={0.3}>
        Catalyst: plan, check names, rewrite, choose algorithms. Tungsten: run it fast.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From your code to an optimized plan',
  steps: [
    { caption: 'A query joins orders to users, then keeps only users in India, then selects two columns. Notice the order: the **filter is written after the join**.', duration: 8500 },
    { caption: 'Spark is lazy, so nothing runs yet. **Catalyst**, the query optimizer, first turns the code into a **logical plan**: a tree of steps saying *what* to compute. Data flows up from the scans at the bottom.', duration: 11000 },
    { caption: '**Analysis**: every table and column name is looked up and given a type. A misspelled column fails here, before any data is read.', duration: 8500 },
    {
      caption: '**Optimization**: rules rewrite the tree. **Predicate pushdown** moves the filter below the join, right above the `users` scan, so only Indian users ever reach the join.',
      duration: 11000,
      checkpoint: {
        prompt: 'The filter on country was written after the join. Where will Catalyst move it?',
        options: ['Nowhere: Spark runs steps in the order written', 'Below the join, onto the users side, so fewer rows are joined', 'It deletes it because the join already filters'],
        answer: 1,
        explanation: 'The filter only uses a users column, so it gives the same result if applied before the join, and it shrinks the join input.',
      },
    },
    { caption: '**Column pruning**: the query only needs a few columns, so each scan reads just those. With a columnar file such as Parquet, the other columns are never read from disk.', duration: 10000 },
    { caption: '**Physical plan**: now Catalyst decides *how*. It picks a join algorithm from size estimates, here a sort-merge join, and adds a **shuffle** (regrouping rows across machines) on each side.', duration: 11000 },
    { caption: '**Tungsten** runs the physical plan. Rows sit in memory in a compact binary format, and Spark **generates code** that fuses neighbouring steps, such as scan and filter, into one tight function instead of calling each step row by row.', duration: 11500 },
    { caption: '`explain()` prints the physical plan (simplified here). Read it **from the bottom up**: the scans come first. `PushedFilters` shows the country filter reached the users file reader, and the column lists show pruning.', duration: 12000 },
    { caption: 'Each `Exchange` is a **shuffle**: rows cross the network. When a job is slow, these are the first lines to look at.', duration: 8500 },
    { caption: 'The join line names the algorithm Spark chose, here `SortMergeJoin`. The `*(n)` marks show steps fused by generated code. `explain(True)` also prints the logical plans.', duration: 10000 },
    { caption: 'Interview answer: Catalyst turns a query into a logical plan, resolves names, rewrites it with rules like predicate pushdown and column pruning, and picks a physical plan; Tungsten executes it with compact memory and generated code. Read explain() bottom-up.', duration: 12500 },
  ],
  Scene,
});
