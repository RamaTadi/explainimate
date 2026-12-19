'use client';
import { CodeBlock, Label, Pipeline, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';
import type { PipelineStage, StageStatus } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the plan as written muted · steps Spark skips faint (dashed) · the optimised plan accent → success
 *   the filter moving into the read warning · late errors danger
 */

const CODE = 'df  = spark.read.parquet("orders")\nt   = df.withColumn("tax", df.amount * 0.18)\nt   = t.filter(t.country == "IN")\nout = t.select("city", "amount")\nout.write.parquet("india_orders")';
const ROW1 = 470;
const ROW2 = 650;
const X0 = 40;
const GAP = 240;
const W = 210;
const stageX = (col: number) => X0 + col * GAP + W / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const written: PipelineStage[] = [
    { id: 'read', label: 'read', sub: 'all columns', col: 0 },
    { id: 'tax', label: 'add tax', sub: 'amount * 0.18', col: 1, status: (s >= 4 ? 'skipped' : 'idle') as StageStatus },
    { id: 'filter', label: 'filter', sub: 'country = IN', col: 2, status: (s >= 5 ? 'skipped' : 'idle') as StageStatus },
    { id: 'select', label: 'select', sub: 'city, amount', col: 3 },
  ].filter((_, i) => i <= s);
  const wEdges: [string, string][] = (
    [
      ['read', 'tax'],
      ['tax', 'filter'],
      ['filter', 'select'],
    ] as [string, string][]
  ).filter((_, i) => i + 1 <= s);

  const run: StageStatus = s === 6 ? 'running' : s >= 7 ? 'done' : 'idle';
  const optimised: PipelineStage[] =
    s >= 5
      ? [
          { id: 'oread', label: 'read', sub: '3 cols, IN only', col: 0, status: run },
          { id: 'oselect', label: 'select', sub: 'city, amount', col: 1, status: run },
          { id: 'owrite', label: 'write', sub: 'india_orders', col: 2, status: run },
        ]
      : [
          { id: 'oread', label: 'read', sub: '3 columns', col: 0, status: run },
          { id: 'ofilter', label: 'filter', sub: 'country = IN', col: 1, status: run },
          { id: 'oselect', label: 'select', sub: 'city, amount', col: 2, status: run },
          { id: 'owrite', label: 'write', sub: 'india_orders', col: 3, status: run },
        ];
  const oEdges: [string, string][] = optimised.slice(1).map((st, i) => [optimised[i]!.id, st.id]);

  return (
    <>
      <SceneTitle sub="Spark records the steps, then optimises the whole plan at the action">Lazy evaluation</SceneTitle>

      <CodeBlock x={40} y={140} w={920} code={CODE} lineH={40} reveal={Math.min(s + 1, 5)} highlight={c.pick({ 0: [1], 1: [2], 2: [3], 3: [4], 4: [5], 8: [] })} highlightTone={s >= 4 && s <= 7 ? 'accent' : 'muted'} show={s <= 8} />

      <Label x={X0} y={ROW1 - 62} size="sm" tone="muted" anchor="start">
        the plan as you wrote it
      </Label>
      <Pipeline x={X0} y={ROW1} stages={written} edges={wEdges} colGap={GAP} w={W} h={74} />
      <Label x={960} y={ROW1 - 62} size="sm" tone="accent" anchor="end" mono show={s <= 3}>
        rows read: 0
      </Label>

      {/* the optimiser's plan */}
      <Label x={X0} y={ROW2 - 62} size="sm" tone="accent" anchor="start" show={s >= 4}>
        the plan Spark runs
      </Label>
      <Pipeline x={X0} y={ROW2} stages={optimised} edges={oEdges} colGap={GAP} w={W} h={74} show={s >= 4} delay={s === 4 ? 0.8 : 0} />
      <Label x={stageX(1)} y={ROW1 + 60} size="sm" tone="faint" show={s >= 4 && s <= 7} delay={0.4}>
        never computed
      </Label>
      <Label x={stageX(2)} y={ROW1 + 60} size="sm" tone="warning" show={s >= 5 && s <= 7} delay={s === 5 ? 2 : 0}>
        moved into the read
      </Label>
      {s === 5 && <Travel path={[[stageX(2), ROW1 + 37], [stageX(2), ROW1 + 100], [stageX(0), ROW1 + 100], [stageX(0), ROW2 - 37]]} label="country = IN" tone="warning" duration={1.6} delay={0.4} absorb glow />}

      <Label x={500} y={ROW2 + 70} size="sm" tone="success" show={s === 7} delay={0.3}>
        same result as the plan you wrote, with less work
      </Label>
      <Label x={500} y={ROW2 + 70} size="sm" tone="danger" wrap={900} show={s === 8} delay={0.3}>
        a bad value fails at write, not on the line that parses it
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'See the whole plan first',
  steps: [
    { caption: 'Line 1 reads the `orders` files. Spark records one step in its **plan** and returns at once. No rows are read.', duration: 7500 },
    { caption: '`withColumn` adds a `tax` column. Spark only appends the step to the plan. This is **lazy evaluation**: transformations are recorded, not run.', duration: 9000 },
    { caption: '`filter` keeps Indian orders. Another step in the plan, still no work.', duration: 6500 },
    { caption: '`select` keeps `city` and `amount`. Four lines have run in your program, and Spark has read zero rows.', duration: 7500 },
    {
      caption: '`write` is an action. Now Spark\'s **optimizer**, the part that rewrites a plan into a cheaper one with the same result, looks at all the steps together. The final `select` throws `tax` away, so the tax step is **never computed**, and only three columns are read.',
      duration: 13000,
      checkpoint: {
        prompt: 'The final `select` keeps only `city` and `amount`. Will Spark compute the `tax` column?',
        options: ['Yes, line 2 asked for it', 'No, nothing downstream uses it, so the step is dropped', 'Yes, but only for Indian orders'],
        answer: 1,
        explanation: 'Because nothing ran yet, the optimizer can see that the result never uses `tax` and removes the step from the plan.',
      },
    },
    { caption: 'The filter does not depend on `tax`, so the optimizer **moves it into the read**. The reader can now skip chunks of the files that hold no Indian rows.', duration: 10000 },
    { caption: 'Only now do executors run the optimised plan: read fewer columns and rows, select, write.', duration: 7500 },
    { caption: 'The output is exactly what the written plan would give. You write the steps in the order that reads naturally; Spark runs them in the cheapest order. That is **why** it waits.', duration: 10000 },
    { caption: 'Interview answer: transformations are only recorded in a plan; nothing runs until an action. Seeing the whole plan lets the optimizer skip unused columns and steps and push filters into the read. The trade-off: errors in the data surface at the action, not on the line that caused them.', duration: 12500 },
  ],
  Scene,
});
