'use client';
import { Box, Cells, CodeBlock, Label, Meter, NetNode, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   cores ink · partitions and their tasks info · idle cores muted
 *   per-task overhead danger · total time warning · key point accent
 * Work and overhead units are illustrative: 80 units of work, 0.5 units of overhead per task.
 */

const CORE_Y = [235, 325, 415, 505];
const X0 = 220; // where time starts on the lanes
const U = 9.5; // pixels per illustrative time unit
const OVER = 0.5;

type Task = { core: number; start: number; work: number };

// 2 partitions: 2 tasks of 40 units each; cores 3 and 4 idle. Ends at 40.5.
const FEW: Task[] = [
  { core: 0, start: 0, work: 40 },
  { core: 1, start: 0, work: 40 },
];
// 8 partitions on 4 cores: two waves of tasks of 10 units. Ends at 21.
const GOOD: Task[] = [0, 1, 2, 3].flatMap((core) => [
  { core, start: 0, work: 10 },
  { core, start: 10.5, work: 10 },
]);
// 400 partitions: 100 tiny tasks (0.2 units) per core. Drawn as 25 blocks of 4 tasks. Ends at 70.
const BLOCK = 4 * (OVER + 0.2);
const TINY = [0, 1, 2, 3].flatMap((core) => Array.from({ length: 25 }, (_, i) => ({ core, start: i * BLOCK })));

const PARTS = ['p0', 'p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'];

function TaskBox({ t, delay }: { t: Task; delay: number }) {
  const over = OVER * U;
  const w = t.work * U;
  const left = X0 + t.start * U;
  return (
    <>
      <Box x={left + over / 2} y={CORE_Y[t.core]} w={over} h={56} radius={2} tone="danger" fill="solid" from="right" delay={delay} />
      <Box x={left + over + w / 2} y={CORE_Y[t.core]} w={w - 2} h={56} radius={6} tone="info" fill="soft" label={w > 60 ? 'task' : undefined} labelSize="sm" from="right" delay={delay} />
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s >= 1 && s <= 4;

  return (
    <>
      <SceneTitle sub="one task per partition, one task per core at a time">Spark partitions</SceneTitle>

      {/* step 0: a DataFrame is a set of partitions */}
      <Box x={500} y={240} w={640} h={80} label="orders DataFrame" tone="ink" show={s === 0} />
      <Cells x={500 - (8 * 78 - 6) / 2} y={420} values={PARTS} label="its partitions: chunks of rows on executors" indices={false} highlight={{ 0: 'info', 1: 'info', 2: 'info', 3: 'info', 4: 'info', 5: 'info', 6: 'info', 7: 'info' }} show={s === 0} delay={0.6} stagger={0.12} />
      {s === 0 && PARTS.map((p, i) => <Travel key={p} path={[[500, 280], [cellX(500 - (8 * 78 - 6) / 2, i), 380]]} tone="info" w={20} h={14} absorb delay={0.2 + i * 0.08} duration={0.6} />)}

      {/* the 4 cores */}
      {CORE_Y.map((y, i) => (
        <g key={`core${i}`}>
          <Label x={60} y={y} size="sm" mono tone="muted" show={lanes}>{`core ${i + 1}`}</Label>
          <NetNode kind="cpu" x={150} y={y} size={62} tone={s === 2 && i >= 2 ? 'muted' : 'ink'} show={lanes} />
        </g>
      ))}
      <Label x={560} y={370} size="md" tone="accent" wrap={640} show={s === 1} delay={0.3}>
        1 partition = 1 task; each core runs 1 task at a time
      </Label>

      {/* scenario A: too few */}
      {s === 2 && FEW.map((t, i) => <TaskBox key={`f${i}`} t={t} delay={0.2} />)}
      {[2, 3].map((i) => (
        <Label key={`idle${i}`} x={X0 + 120} y={CORE_Y[i]} size="sm" tone="muted" show={s === 2} delay={0.8}>
          idle
        </Label>
      ))}

      {/* scenario B: about right */}
      {s === 3 && GOOD.map((t, i) => <TaskBox key={`g${i}`} t={t} delay={0.2 + (t.start > 0 ? 0.6 : 0)} />)}

      {/* scenario C: too many */}
      {s === 4 &&
        TINY.map((b, i) => (
          <g key={`t${i}`}>
            <Box x={X0 + b.start * U + 10} y={CORE_Y[b.core]} w={19} h={56} radius={2} tone="danger" fill="solid" delay={0.1 + (i % 25) * 0.03} />
            <Box x={X0 + b.start * U + 23.3} y={CORE_Y[b.core]} w={7} h={56} radius={2} tone="info" fill="soft" delay={0.1 + (i % 25) * 0.03} />
          </g>
        ))}
      <Label x={X0} y={560} size="xs" tone="danger" anchor="start" show={s === 4} delay={0.9}>
        red = fixed cost per task · blue = real work · each block = 4 tasks
      </Label>

      {/* time meters: same 80 units of work every time */}
      <Meter x={X0} y={622} w={40.5 * U} h={14} value={s >= 2 ? 1 : 0} duration={2} delay={0.4} tone="warning" label="2 partitions: 40.5 (illustrative time)" dim={s > 2 && s <= 4} show={s >= 2 && s <= 4} />
      <Meter x={X0} y={672} w={21 * U} h={14} value={s >= 3 ? 1 : 0} duration={1} delay={0.4} tone="success" label="8 partitions: 21" show={s >= 3 && s <= 4} />
      <Meter x={X0} y={722} w={70 * U} h={14} value={s >= 4 ? 1 : 0} duration={3.4} delay={0.4} tone="danger" label="400 partitions: 70" show={s === 4} />

      {/* where counts come from */}
      <CodeBlock
        x={90}
        y={170}
        w={820}
        code={'df = spark.read.parquet("orders/")\ndf.rdd.getNumPartitions()    # e.g. 8\n\nby_city = df.groupBy("city").count()\nby_city.rdd.getNumPartitions()  # setting: 200'}
        highlight={c.pick({ 5: [2], 6: [5] })}
        show={s >= 5 && s <= 6}
      />
      <Label x={500} y={470} size="sm" tone="info" wrap={820} show={s === 5} delay={0.4}>
        reading files: roughly one partition per hundred-megabyte chunk of input
      </Label>
      <Label x={500} y={470} size="sm" tone="warning" wrap={820} show={s === 6} delay={0.4}>
        after a shuffle: a setting picks the count (200 by default), however big or small the data is
      </Label>

      {/* rule of thumb */}
      <Table
        x={80}
        y={190}
        columns={['partitions', 'what happens']}
        colW={[260, 580]}
        rowH={66}
        rows={[
          ['fewer than cores', 'idle cores, huge tasks, memory trouble'],
          ['a few per core', 'every core busy, low overhead'],
          ['far too many', 'per-task overhead, tiny output files'],
        ]}
        highlightRows={{ 1: 'success' }}
        show={s >= 7}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={840} show={s >= 7} delay={0.4}>
        Aim for 2 to 4 partitions per core, each roughly 100 to 200 MB. Change the count with repartition or coalesce.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Partitions keep the cores busy',
  steps: [
    { caption: 'A DataFrame is never processed as one piece. Spark splits its rows into **partitions**: chunks of rows, each stored on one executor (a worker process).', duration: 8500 },
    { caption: 'The rule: in each stage Spark runs **one task per partition**, and each **core** (one CPU worker) runs one task at a time. Here the cluster has 4 cores and the job has 80 units of work (illustrative).', duration: 10000 },
    {
      caption: 'The data sits in only **2 partitions**. Two cores each get one huge task; the other two have nothing to do. The whole job waits for those two big tasks.',
      duration: 10000,
      checkpoint: {
        prompt: 'The cluster has 4 cores, but the DataFrame has only 2 partitions. How many cores do work in this stage?',
        options: ['All 4: Spark splits the work itself', 'Only 2: one task per partition', '1: a stage always runs on one core'],
        answer: 1,
        explanation: 'Spark makes exactly one task per partition, so 2 partitions mean 2 tasks; 2 cores stay idle.',
      },
    },
    { caption: 'Split the same data into **8 partitions**. Every core works, in two waves of 4 tasks. The same work finishes in about half the time.', duration: 9000 },
    { caption: 'Now **400 tiny partitions**. Each task has a fixed cost to schedule, start and report back (red). With tiny tasks that overhead is bigger than the real work (blue), and the job slows down again.', duration: 11500 },
    { caption: 'Where the count comes from. **Reading files**: Spark splits the input into chunks of roughly a hundred megabytes, one partition each. `getNumPartitions()` shows the count.', duration: 9500 },
    { caption: 'After a **shuffle** (regrouping rows by key, for a `groupBy` or join), a setting decides the count: 200 by default, whether the data is tiny or huge. That is why it is often worth tuning.', duration: 10000, notes: 'Adaptive query execution (on by default) can merge small shuffle partitions at runtime, so the number of tasks actually run after a shuffle may be lower than the setting.' },
    { caption: 'Interview answer: a partition is a chunk of rows on one executor. Spark runs one task per partition, one per core at a time, so the count sets parallelism. Aim for a few partitions per core; change it with `repartition` or `coalesce`.', duration: 12000 },
  ],
  Scene,
});
