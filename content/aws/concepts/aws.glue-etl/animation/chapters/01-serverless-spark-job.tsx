'use client';
import { Box, CodeBlock, Label, Meter, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   raw files ink · catalog info · Glue workers accent · rows / slices in flight warning
 *   clean Parquet output success · broken or duplicate rows danger · files already processed faint
 * File names, counts and run times are illustrative.
 */

const CODE = `dyf = glue.create_dynamic_frame.from_catalog(
    database="lake", table_name="orders_raw")
df = dyf.toDF().filter("amount > 0")
df = df.dropDuplicates(["order_id"])
df.write.partitionBy("dt").parquet(CLEAN)`;

const RAW_Y = [330, 420, 510, 600];
const WORKER_Y = [330, 450, 570];
const WX = 500;
const OUT_X = 840;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s >= 1 && s <= 6;
  const workersUp = s >= 1 && s <= 4;
  const bookmark = s === 6;

  const rawTone = (i: number): Tone => (bookmark && i < 3 ? 'faint' : 'ink');

  return (
    <>
      <SceneTitle sub="you write the script, Glue brings the machines">A Glue ETL job</SceneTitle>

      <CodeBlock x={40} y={150} w={920} lineH={38} title="nightly_orders.py" code={CODE} show={s === 0} />
      <Label x={500} y={520} size="md" tone="accent" show={s === 0} delay={0.6} wrap={800}>
        Spark, serverless: no cluster to build or look after
      </Label>

      {/* raw files in S3 */}
      <Swimlane x={30} y={230} w={230} h={440} title="S3 raw" tone="ink" show={flow} />
      {RAW_Y.map((y, i) => (
        <Box key={`raw${i}`} x={145} y={y} w={180} h={60} tone={i === 3 ? (bookmark ? 'warning' : 'ink') : rawTone(i)} fill="soft" label={`12-0${i + 1}.csv`} labelSize="sm" mono glow={bookmark && i === 3} glowTone="warning" show={flow && (i < 3 || bookmark)} />
      ))}
      <Box x={145} y={180} w={230} h={60} tone="info" fill="soft" label="catalog: orders_raw" labelSize="xs" show={flow && s <= 2} />

      {/* workers */}
      <Swimlane x={370} y={230} w={260} h={440} title={bookmark ? 'Glue job, next night' : 'Glue job'} tone="accent" active={s >= 2 && s <= 4} dim={s === 5} show={flow} />
      {WORKER_Y.map((y, i) => (
        <NetNode key={`w${i}`} kind="cpu" x={WX} y={y} size={70} tone={s === 5 ? 'faint' : 'accent'} label={`worker ${i + 1}`} show={(workersUp || (bookmark && i === 0))} delay={s === 1 ? 0.4 + i * 0.35 : 0} />
      ))}
      <Label x={WX} y={420} size="sm" tone="faint" show={s === 5} delay={0.3}>workers stopped</Label>

      {/* extract: each worker reads its own slice */}
      {s === 2 && [0, 1, 2].map((i) => <Travel key={`ex${i}`} path={[[235, RAW_Y[i]!], [WX - 40, WORKER_Y[i]!]]} label="slice" size="xs" tone="warning" absorb delay={0.6 + i * 0.3} duration={1} />)}
      {/* transform: bad rows dropped on each worker */}
      {s === 3 && WORKER_Y.map((y, i) => (
        <Box key={`bad${i}`} x={WX + 75} y={y - 20} w={60} h={30} tone="danger" fill="soft" label={i === 1 ? 'dup' : '-5.0'} labelSize="xs" mono show={s === 3} delay={0.4 + i * 0.3} />
      ))}
      <Label x={WX} y={705} size="sm" tone="danger" show={s === 3} delay={1.2} wrap={300}>
        broken and duplicate rows dropped
      </Label>

      {/* load: partitioned Parquet in the clean zone */}
      <Swimlane x={720} y={230} w={250} h={440} title="S3 clean" tone="success" active={s === 4 || s === 5} show={flow} />
      {[0, 1, 2, 3].map((i) => (
        <Box key={`out${i}`} x={OUT_X} y={RAW_Y[i]!} w={210} h={60} tone="success" fill="soft" label={`dt=12-0${i + 1}/`} sub=".parquet" labelSize="xs" mono show={(s >= 4 && s <= 6 && i < 3) || (bookmark && i === 3)} delay={s === 4 ? 1 + i * 0.3 : bookmark && i === 3 ? 2 : 0} />
      ))}
      {s === 4 && [0, 1, 2].map((i) => <Travel key={`ld${i}`} path={[[WX + 40, WORKER_Y[i]!], [OUT_X - 105, RAW_Y[i]!]]} size="xs" tone="warning" absorb delay={0.3 + i * 0.3} duration={0.9} />)}
      {bookmark && <Travel key="bm-in" path={[[235, RAW_Y[3]!], [WX - 40, WORKER_Y[0]!]]} label="new file only" size="xs" tone="warning" absorb delay={0.6} duration={1} />}
      {bookmark && <Travel key="bm-out" path={[[WX + 40, WORKER_Y[0]!], [OUT_X - 105, RAW_Y[3]!]]} size="xs" tone="warning" absorb delay={1.6} duration={0.8} />}
      <Label x={145} y={705} size="sm" tone="faint" show={bookmark} delay={0.2} wrap={300}>
        bookmark: 12-01 to 12-03 done
      </Label>

      {/* billing */}
      <Meter x={420} y={712} w={500} value={s === 5 ? 0.3 : 0} tone="accent" label="billed: worker-seconds" valueLabel="the run only" duration={1.2} show={s === 5} delay={0.4} />

      <Label x={500} y={420} size="md" wrap={840} show={s === 7} delay={0.2}>
        Serverless Spark: read a catalog table in parallel, transform, write partitioned Parquet, stop. Bookmarks skip old files.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A serverless Spark job',
  steps: [
    { caption: 'A **Glue job** is a short Spark script: read the raw orders, drop bad rows, write a clean table. **Spark** spreads data over several machines. Glue is **serverless**: you never build a cluster.', duration: 11000 },
    { caption: 'When the job starts, Glue launches the **workers** you asked for, here three machines, just for this run.', duration: 8000 },
    { caption: '**Extract.** The job asks the **Glue Data Catalog** for `orders_raw`, which says where the files live and what columns they have. Each worker reads a different **slice** of the files, in parallel.', duration: 11500 },
    { caption: '**Transform.** Every worker cleans its own slice: rows with negative amounts are filtered out, and duplicate order IDs removed.', duration: 9500 },
    { caption: '**Load.** The workers write **Parquet**, a compressed column-by-column format, into the clean zone, one folder per date (`partitionBy("dt")`). Athena can now query it cheaply.', duration: 11000 },
    { caption: 'The job ends and the workers **stop**. Nothing runs between jobs, and you pay only for the seconds the workers were running.', duration: 8500 },
    {
      caption: 'Next night, one new file has arrived. With **job bookmarks** on, Glue remembers which files earlier runs read, so it processes only the new one.',
      duration: 10500,
      checkpoint: {
        prompt: 'The job runs again the next night with job bookmarks enabled. Which raw files does it read?',
        options: ['All four files, to be safe', 'Only the new file, 12-04.csv', 'None: bookmarks pause the job'],
        answer: 1,
        explanation: 'A bookmark records what previous runs already processed, so each run handles only new data.',
      },
    },
    { caption: 'The interview answer: a Glue job is serverless Spark. Glue starts workers, the script reads a catalog table from S3 in parallel, transforms it and writes partitioned Parquet, then the workers stop. You pay per worker-second, and bookmarks skip old files.', duration: 13000 },
  ],
  Scene,
});
