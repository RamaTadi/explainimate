'use client';
import { Box, Cells, CodeBlock, Label, Meter, NetNode, SceneTitle, Swimlane, Table, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   single machine muted · workers info · partitions in flight warning
 *   progress: slow single machine danger, parallel workers success · combined result accent
 */

const WX = [170, 390, 610, 830];
const WY = 545;
const PART_X = 204;
const PART_Y = 415;
const CELL = 64;
const GAP = 10;
const px = (i: number) => cellX(PART_X, i, CELL, GAP);

const CODE = `from pyspark.sql import SparkSession, functions as F
spark = SparkSession.builder.getOrCreate()
sales = spark.read.parquet("s3://shop/sales/")      # 1 TB of files
totals = sales.groupBy("city").agg(F.sum("amount").alias("total"))
totals.write.parquet("s3://shop/city_totals/")`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const single = s <= 3;
  const cluster = s >= 1 && s <= 4;
  const assigned = s >= 3 && s <= 4;

  return (
    <>
      <SceneTitle sub="split the data, work on the pieces at the same time, combine the results">What Spark is</SceneTitle>

      {/* one machine */}
      <Swimlane x={40} y={140} w={920} h={170} title="one machine" tone="muted" active={s === 0} show={single} />
      <NetNode kind="client" x={130} y={240} size={72} tone="muted" show={single} />
      <Meter x={230} y={235} w={700} h={18} value={s === 0 ? 0.22 : 0.3} duration={s === 0 ? 7 : 10} tone="danger" label="reading 1 TB of sales" valueLabel="illustrative: ~83 min" show={single} />
      <Label x={580} y={285} size="sm" tone="danger" show={s === 0} delay={2}>
        and 1 TB does not fit in its memory
      </Label>

      {/* the cluster */}
      <Swimlane x={40} y={340} w={920} h={390} title="Spark cluster: 4 workers" tone="info" active={s >= 2 && s <= 4} show={cluster} />
      <Cells values={['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7', 'p8']} x={PART_X} y={PART_Y} cell={CELL} gap={GAP} indices={false} highlight={{ 0: 'warning', 1: 'warning', 2: 'warning', 3: 'warning', 4: 'warning', 5: 'warning', 6: 'warning', 7: 'warning' }} show={s === 1} />
      <Label x={500} y={PART_Y + 60} size="sm" tone="muted" show={s === 1} delay={0.5}>
        partitions: chunks processed independently (8 shown; real jobs have thousands)
      </Label>
      {s === 2 && [0, 1, 2, 3, 4, 5, 6, 7].map((i) => <Travel key={i} path={[[px(i), PART_Y], [WX[Math.floor(i / 2)]!, WY - 45]]} label={`p${i + 1}`} tone="warning" duration={1} delay={0.2 + (i % 2) * 0.35} absorb />)}
      {WX.map((x, k) => (
        <NetNode key={k} kind="server" x={x} y={WY} size={76} tone="info" label={`worker ${k + 1}`} sub={s >= 2 ? `p${2 * k + 1} p${2 * k + 2}` : undefined} show={cluster} delay={s === 1 ? k * 0.1 : 0} glow={s === 3} />
      ))}
      {WX.map((x, k) => (
        <Meter key={`m-${k}`} x={x - 80} y={WY + 135} w={160} h={14} value={assigned ? 1 : 0} duration={2.5} delay={0.3} tone="success" valueLabel={k === 3 && assigned ? '~21 min' : undefined} show={s >= 2 && s <= 4} />
      ))}

      {/* combine */}
      <Box x={500} y={225} w={560} h={110} label="final totals per city" sub="partial sums from every worker, combined" tone="accent" fill="soft" show={s === 4} delay={1.2} glow />
      {s === 4 && WX.map((x, k) => <Travel key={k} path={[[x, WY - 45], [x, 400], [500, 290]]} label="sums" tone="warning" duration={1.1} delay={0.1 + k * 0.1} absorb />)}

      {/* what you write */}
      <CodeBlock x={40} y={160} w={920} size="xs" lineH={34} code={CODE} title="the whole program (PySpark)" highlight={[3, 4]} show={s === 5} />
      <Label x={500} y={480} size="sm" tone="ink" wrap={880} show={s === 5} delay={0.4}>
        You never say which machine reads which file.
      </Label>
      <Label x={500} y={540} size="sm" tone="info" wrap={880} show={s === 5} delay={0.8}>
        Spark plans the work · sends pieces to workers · re-runs pieces that fail · combines the results
      </Label>

      {/* why it replaced MapReduce */}
      <Table
        x={60}
        y={180}
        columns={['', 'Hadoop MapReduce', 'Spark']}
        colW={[260, 300, 320]}
        rowH={62}
        rows={[
          ['between steps', 'write to disk', 'keep in memory'],
          ['you write', 'map + reduce', 'DataFrames, SQL'],
          ['one engine for', 'batch', 'batch, SQL, streams, ML'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        Small data that fits on one machine is usually faster and simpler without a cluster.
      </Label>

      <Label x={500} y={260} size="md" tone="ink" show={s === 7} delay={0.2}>
        split into partitions
      </Label>
      <Label x={500} y={340} size="md" tone="info" show={s === 7} delay={0.5}>
        process them in parallel on many machines
      </Label>
      <Label x={500} y={420} size="md" tone="accent" show={s === 7} delay={0.8}>
        combine the results, in memory where possible
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Split the work',
  steps: [
    { caption: 'You need total sales per city from **1 TB** of sales files. With illustrative numbers, one machine reading 200 MB a second needs about 83 minutes just to read it, and the data does not fit in its memory.', duration: 10500 },
    { caption: '**Apache Spark** is an engine that spreads this work over a **cluster**: a group of machines working together. First it splits the data into **partitions**, chunks that can be processed independently.', duration: 10000 },
    { caption: 'Spark hands the partitions out to **workers**, the machines that do the processing. Here each of 4 workers gets two partitions.', duration: 8500 },
    {
      caption: 'All four workers process their partitions **at the same time**. Each reads only a quarter of the data, so the job takes about 21 minutes instead of 83, plus a little time to coordinate. Need it faster? Add machines.',
      duration: 11500,
      checkpoint: {
        prompt: 'Each of the 4 workers processes a quarter of the data at the same time. Roughly how long does the read take compared with one machine (83 minutes)?',
        options: ['About the same, 83 minutes', 'About a quarter, ~21 minutes plus coordination', 'Four times longer'],
        answer: 1,
        explanation: 'Parallel workers each handle 1/4 of the data, so the time drops to roughly 1/4, plus a bit of overhead to coordinate.',
      },
    },
    { caption: 'Each worker produces **partial results**, such as subtotals per city. Spark combines them into the final totals.', duration: 8500 },
    { caption: 'What you write is one short program, here in Python (**PySpark**). You never say which machine reads which file: Spark plans the work, schedules pieces on workers, **re-runs pieces that fail**, and gathers results.', duration: 11000 },
    { caption: 'Why Spark replaced Hadoop **MapReduce**: MapReduce wrote intermediate results to disk between every step and only offered map and reduce. Spark keeps intermediate data in memory and runs batch, SQL, streaming and machine learning in one engine.', duration: 12000 },
    { caption: 'Interview answer: Spark is a distributed processing engine. It splits data into partitions, processes them in parallel on a cluster, and combines the results. It replaced MapReduce because it keeps intermediate data in memory and offers one easy API for batch, SQL and streaming.', duration: 11500 },
  ],
  Scene,
});
