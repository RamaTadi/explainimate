'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   rdd (the parent) info · big (the new RDD) accent · your function (a black box) warning
 *   lineage links muted · the DataFrame side success
 */

const CODE = 'rdd = sc.parallelize([("Pune", 250), ("Delhi", 80),\n                      ("Goa", 120), ("Pune", 40)], 2)\nbig = rdd.filter(lambda r: r[1] > 100)\nbig.collect()   # [(\'Pune\', 250), (\'Goa\', 120)]';
const P_Y = [475, 640];
const L_X = 190;
const R_X = 810;
const ITEMS = [
  ['("Pune", 250)', '("Delhi", 80)'],
  ['("Goa", 120)', '("Pune", 40)'],
];
const KEPT = [['("Pune", 250)'], ['("Goa", 120)']];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const bigOn = s >= 1 && diagram;

  return (
    <>
      <SceneTitle sub="an immutable, partitioned collection of plain objects">RDDs</SceneTitle>

      <CodeBlock x={40} y={140} w={920} code={CODE} lineH={40} highlight={c.pick({ 0: [1, 2], 1: [3], 3: [], 4: [4], 5: [3], 6: [] })} highlightTone={s === 5 ? 'warning' : 'accent'} show={diagram} />

      {/* rdd: the parent */}
      <Label x={L_X} y={378} size="sm" mono tone="info" show={diagram}>
        rdd · 2 partitions
      </Label>
      {P_Y.map((y, p) => (
        <Box key={`L${p}`} x={L_X} y={y} w={260} h={140} tone="info" fill="soft" show={diagram} glow={s === 2} glowTone="info" />
      ))}
      {P_Y.map((y, p) =>
        ITEMS[p]!.map((it, i) => <Box key={`Li${p}${i}`} x={L_X} y={y - 30 + i * 60} w={210} h={46} label={it} mono labelSize="sm" tone="info" fill="surface" show={diagram} />),
      )}

      {/* your function */}
      <Box x={500} y={560} w={230} h={96} label={s === 5 ? '?' : 'filter'} sub={s === 5 ? 'a black box to Spark' : 'your lambda'} tone="warning" fill="soft" show={bigOn} glow={s === 5} glowTone="warning" labelSize={s === 5 ? 'xl' : 'md'} />

      {/* big: the new RDD */}
      <Label x={R_X} y={378} size="sm" mono tone="accent" show={bigOn}>
        big (a new RDD)
      </Label>
      {P_Y.map((y, p) => (
        <Box key={`R${p}`} x={R_X} y={y} w={260} h={140} tone="accent" fill="soft" show={bigOn} delay={s === 1 ? 0.9 : 0} />
      ))}
      {P_Y.map((y, p) =>
        KEPT[p]!.map((it) => <Box key={`Ri${p}`} x={R_X} y={y} w={210} h={46} label={it} mono labelSize="sm" tone="accent" fill="surface" show={bigOn} delay={s === 1 ? 1.2 : 0} />),
      )}
      {P_Y.map((y, p) => (
        <Arrow key={`a${p}`} from={[L_X + 130, y]} to={[R_X - 130, y]} tone={s === 3 ? 'muted' : 'faint'} trim={6} show={bigOn} delay={s === 1 ? 0.3 : 0} label={s === 3 ? 'made from rdd by filter' : undefined} labelOffset={-20} dashed={s === 3} />
      ))}

      <Label x={L_X} y={738} size="sm" tone="info" show={s === 2} delay={0.4}>
        unchanged: still 4 tuples
      </Label>
      <Label x={R_X} y={738} size="sm" tone="muted" show={s === 3} delay={0.4}>
        lineage: can be rebuilt
      </Label>
      <Label x={R_X} y={738} size="sm" tone="accent" show={s === 4} delay={0.4}>
        runs only now, at collect()
      </Label>

      {/* the comparison */}
      <Box x={260} y={200} w={420} h={70} label="RDD" tone="warning" fill="soft" show={s >= 6} />
      <Box x={740} y={200} w={420} h={70} label="DataFrame" tone="success" fill="soft" show={s >= 6} />
      <CodeBlock x={50} y={265} w={420} code={'rdd.filter(\n  lambda r: r[1] > 100)'} lineNumbers={false} show={s >= 6} />
      <CodeBlock x={530} y={265} w={420} code={'df.filter(\n  df.amount > 100)'} lineNumbers={false} show={s >= 6} />
      <Label x={260} y={440} size="sm" tone="warning" wrap={400} show={s >= 6} delay={0.4}>
        Spark sees: some function. It calls it on every object.
      </Label>
      <Label x={740} y={440} size="sm" tone="success" wrap={400} show={s >= 6} delay={0.7}>
        Spark sees: column amount, greater than 100. It can optimise.
      </Label>
      <Table x={600} y={555} columns={['city', 'amount']} colW={[140, 140]} rowH={44} rows={[['Pune', 250], ['Goa', 120]]} show={s >= 6} delay={0.9} label="named, typed columns" />
      <Box x={260} y={610} w={330} h={110} tone="warning" fill="surface" dashed show={s >= 6} delay={0.9} label="plain objects" sub="no schema" />

      <Label x={500} y={720} size="sm" tone="ink" show={s === 7} delay={0.3}>
        Default: DataFrames. RDDs only for low-level control or old code.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Partitions of plain objects',
  steps: [
    { caption: 'An **RDD**, resilient distributed dataset, is a collection of any Python objects cut into **partitions**. `sc` is the `SparkContext`, Spark\'s low-level entry point. Here 4 tuples become 2 partitions.', duration: 10500 },
    { caption: '`filter` runs your function on each object and keeps those that return true. It produces a **new** RDD, `big`, with its own partitions: one tuple survives in each.', duration: 9500 },
    {
      caption: 'RDDs are **immutable**: they never change in place. `rdd` still holds all four tuples; `filter` only made a new collection.',
      duration: 8500,
      checkpoint: {
        prompt: 'After `big = rdd.filter(...)`, what does `rdd` hold?',
        options: ['Only the two tuples that passed', 'All four tuples, unchanged', 'Nothing: its data moved into big'],
        answer: 1,
        explanation: 'RDDs are immutable. Every transformation returns a new RDD and leaves its parent as it was.',
      },
    },
    { caption: '`big` remembers how it was made: from `rdd`, by this filter. That chain of parents is the **lineage**, and it makes an RDD *resilient*: a lost partition can be rebuilt by replaying it.', duration: 10500 },
    { caption: 'Like DataFrame transformations, `filter` is **lazy**. Nothing ran until the action `collect()`, which brings the result back to the driver: `[(\'Pune\', 250), (\'Goa\', 120)]`.', duration: 9500 },
    { caption: 'The catch: to Spark your `lambda` is a **black box**. It cannot see that you compare a number with 100, so it cannot optimise. It simply calls the function on every object.', duration: 10000 },
    { caption: 'The same filter on a **DataFrame** is an expression Spark understands: column `amount`, greater than 100. With a schema, the optimizer can read only needed columns and push the filter into the read, and rows are stored compactly instead of as Python objects.', duration: 13000 },
    { caption: 'So DataFrames are the default. Use RDDs only for low-level control over records and partitions, for data that does not fit a table, or in old code. A **Dataset** is the typed DataFrame of Scala and Java.', duration: 10500 },
    { caption: 'Interview answer: an RDD is an immutable, partitioned collection of arbitrary objects, transformed lazily and rebuilt from its lineage when lost. Spark cannot see inside RDD functions, so it cannot optimise them; DataFrames have a schema and are optimised, so they are the default.', duration: 12500 },
  ],
  Scene,
});
