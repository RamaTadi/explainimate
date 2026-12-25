'use client';
import { Box, CodeBlock, Counter, Label, Pipeline, SceneTitle, Swimlane, Table, Travel, codeLineY, defineChapter, useLessonClock } from '@/lesson';
import type { PipelineStage, StageStatus } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   plan steps muted (idle) → accent (running) → success (done) · executors info
 *   tasks in flight warning · the result success · actions accent in code
 */

const CODE = 'df = spark.read.parquet("orders")\nbig = df.filter(df.amount > 100)\nout = big.select("city", "amount")\nout.count()\nout.show()';
const CODE_X = 40;
const CODE_Y = 140;
const EX = [{ x: 797, y: 265 }, { x: 797, y: 385 }];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const running = s === 3 || s === 5;
  const status: StageStatus = s === 5 ? 'running' : s >= 3 ? 'done' : 'idle';
  const stages: PipelineStage[] = [
    { id: 'read', label: 'read orders', col: 0, status },
    ...(s >= 1 ? [{ id: 'filter', label: 'filter > 100', col: 1, status }] : []),
    ...(s >= 2 ? [{ id: 'select', label: 'select 2 cols', col: 2, status }] : []),
  ];
  const edges: [string, string][] = [
    ...(s >= 1 ? [['read', 'filter'] as [string, string]] : []),
    ...(s >= 2 ? [['filter', 'select'] as [string, string]] : []),
  ];
  const rowsRead = s < 3 ? 0 : s < 5 ? 6 : 12;
  const actionLine = s === 5 ? 5 : 4;

  return (
    <>
      <SceneTitle sub="transformations add steps to a plan · actions run it">Transformations vs actions</SceneTitle>

      <CodeBlock x={CODE_X} y={CODE_Y} w={565} code={CODE} reveal={Math.min(s + 1, 4) + (s >= 5 ? 1 : 0)} highlight={c.pick({ 0: [1], 1: [2], 2: [3], 3: [4], 4: [], 5: [5], 6: [] })} highlightTone={running ? 'accent' : 'muted'} show={s !== 4} />

      {/* executors */}
      <Swimlane x={625} y={150} w={345} h={320} title="executors" tone="info" active={running} show={s !== 4} />
      {EX.map((e, i) => (
        <Box key={i} x={e.x} y={e.y} w={290} h={90} label={`executor ${i + 1}`} sub={running ? 'working' : 'idle'} tone="info" fill={running ? 'soft' : 'surface'} show={s !== 4} opacity={running ? 1 : 0.55} />
      ))}
      {running &&
        EX.map((e, i) => (
          <Travel key={`${s}-${i}`} path={[[CODE_X + 565, codeLineY(CODE_Y, actionLine)], [e.x - 145, e.y]]} label="task" tone="warning" duration={1} delay={0.3 + i * 0.2} absorb />
        ))}

      {/* the plan */}
      <Label x={60} y={460} size="sm" tone="muted" anchor="start" show={s !== 4}>
        the plan
      </Label>
      <Pipeline x={60} y={530} stages={stages} edges={edges} colGap={240} w={200} h={70} show={s !== 4} />

      {/* counters */}
      <Counter x={250} y={665} value={rowsRead} size="lg" label="ROWS READ FROM STORAGE" tone={running ? 'accent' : 'ink'} delay={running ? 1.2 : 0} show={s !== 4} />
      <Counter x={720} y={665} value={3} size="lg" label="RESULT OF count()" tone="success" show={s === 3} delay={2.2} />
      <Label x={720} y={665} size="sm" tone="muted" show={s >= 0 && s <= 2} wrap={300}>
        nothing has run yet
      </Label>
      <Label x={720} y={665} size="sm" tone="accent" show={s === 5} wrap={300} delay={1.2}>
        read again: the first run kept nothing
      </Label>

      <Label x={720} y={665} size="sm" tone="ink" show={s === 6} wrap={320} delay={0.3}>
        transformation = add a step · action = run the plan
      </Label>

      {/* the two kinds */}
      <Table
        x={180}
        y={170}
        columns={['transformation → DataFrame', 'action → result']}
        colW={[340, 300]}
        rowH={56}
        rows={[
          ['filter', 'count'],
          ['select', 'show'],
          ['withColumn', 'collect'],
          ['groupBy(...).agg', 'take'],
          ['join', 'write'],
        ]}
        highlightCols={{ 1: 'accent' }}
        show={s === 4}
      />
      <Label x={500} y={560} size="sm" tone="ink" wrap={760} show={s === 4} delay={0.6}>
        Test: gives back a DataFrame → transformation. Gives a number, rows in Python, or files → action.
      </Label>

    </>
  );
}

export default defineChapter({
  title: 'Plan, then run',
  steps: [
    { caption: '`spark.read.parquet` returns a DataFrame at once. Spark only looks up the schema; it reads no rows yet. The **plan**, the list of steps needed to build the result, has one step.', duration: 9500 },
    { caption: '`filter` is a **transformation**: it returns a new DataFrame and adds a step to the plan. The executors stay idle and no rows are read.', duration: 8500 },
    { caption: '`select` is another transformation. The plan grows to three steps. Three lines have run in your program, and still nothing has touched the data.', duration: 8500 },
    {
      caption: '`count()` is an **action**: it asks for a real result. The driver turns the whole plan into tasks, the executors read, filter and select, and the count, 3, comes back.',
      duration: 11000,
      checkpoint: {
        prompt: 'Line 4 calls `count()`. What does Spark do now?',
        options: ['Returns the count it worked out on the earlier lines', 'Runs the whole plan for the first time: read, filter, select, then count', 'Runs only the `select` step'],
        answer: 1,
        explanation: 'The earlier lines only built a plan. The action is the first moment Spark reads data, and it runs every step.',
      },
    },
    { caption: 'The rule: a **transformation** gives back a DataFrame and adds a step. An **action** gives back a number, rows in Python, or writes files, and runs the plan.', duration: 10000 },
    { caption: 'Now `show()`, a second action. Spark runs the plan **again from the source**: the files are read a second time, because the first run kept nothing. Reusing a DataFrame often? Caching it avoids this.', duration: 11000 },
    { caption: 'Interview answer: transformations such as `filter`, `select`, `groupBy` and `join` return a new DataFrame and only add steps to the plan. Actions such as `count`, `show`, `collect` and `write` start a job that runs the whole plan, and each action reruns it unless the data is cached.', duration: 12500 },
  ],
  Scene,
});
