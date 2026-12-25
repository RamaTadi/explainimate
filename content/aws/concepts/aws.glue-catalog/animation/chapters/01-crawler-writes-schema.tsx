'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   S3 files ink · the crawler accent · the catalog (metadata) info · engines success
 *   sampled rows in flight warning · an unregistered partition / bad guess danger
 * Paths, dates and rows are illustrative.
 */

const LISTING = `s3://acme-lake/raw/orders/
  dt=2026-12-01/
    part-0.csv
  dt=2026-12-02/
    part-0.csv
  dt=2026-12-03/
    part-0.csv`;

const CAT_X = 640;
const CRAWLER: [number, number] = [555, 330];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const newDay = s >= 4 && s <= 6;
  const table = s >= 2 && s <= 6;
  const registered = s >= 6 ? 3 : 2;

  return (
    <>
      <SceneTitle sub="metadata about files in S3, written by a crawler">Glue Data Catalog</SceneTitle>

      <CodeBlock x={40} y={150} w={440} lineH={36} lineNumbers={false} lang="text" title="files in S3" code={LISTING} reveal={newDay ? 7 : 5} highlight={s === 1 ? [2, 4] : newDay ? [6] : []} highlightTone={s === 5 ? 'danger' : 'accent'} show={s <= 6} />

      {/* the crawler */}
      <NetNode kind="cpu" x={CRAWLER[0]} y={CRAWLER[1]} size={76} tone="accent" label="crawler" glow={s === 1 || s === 6} show={(s >= 1 && s <= 2) || s === 6} delay={0.2} />
      {s === 1 && [0, 1].map((k) => <Travel key={`scan${k}`} path={[[480, 240 + k * 72], [CRAWLER[0] - 40, CRAWLER[1]]]} label="sample" size="xs" tone="warning" absorb delay={0.6 + k * 0.6} duration={0.8} />)}
      <Table
        x={40}
        y={540}
        columns={['order_id', 'country', 'amount']}
        colW={[150, 140, 140]}
        rowH={44}
        rows={[
          ['101', 'PT', '30.0'],
          ['102', 'US', '12.5'],
        ]}
        label="a sample the crawler reads"
        show={s === 1}
        delay={1.4}
      />
      <Label x={740} y={600} size="sm" tone="accent" wrap={380} show={s === 1} delay={2.2}>
        guesses types from the values; dt=… folders become a partition
      </Label>

      {/* the catalog */}
      <Swimlane x={CAT_X - 20} y={150} w={360} h={520} title="Glue Data Catalog" sub="table: orders" tone="info" active={s === 2} show={s >= 2 && s <= 6} />
      {s === 2 && <Travel key="write" path={[[CRAWLER[0] + 40, CRAWLER[1]], [CAT_X + 20, 330]]} label="write table" size="xs" tone="warning" absorb delay={0.3} duration={0.8} />}
      <Table
        x={CAT_X}
        y={250}
        columns={['column', 'type']}
        colW={[160, 150]}
        rowH={44}
        rows={[
          ['order_id', s === 6 ? 'string ?' : 'bigint'],
          ['country', 'string'],
          ['amount', 'double'],
          ['dt', 'partition'],
        ]}
        highlightRows={s === 6 ? { 0: 'danger' } : { 3: 'accent' }}
        show={table}
        delay={s === 2 ? 1.1 : 0}
      />
      <Label x={CAT_X} y={512} anchor="start" size="xs" tone="muted" show={table} delay={s === 2 ? 1.6 : 0}>
        {'format: CSV\nlocation: s3://…/raw/orders/'}
      </Label>
      {[0, 1, 2].map((k) => (
        <Box key={`p${k}`} x={CAT_X + 50 + k * 105} y={570} w={96} h={44} tone={k < registered ? 'info' : 'danger'} fill="soft" label={`12-0${k + 1}`} labelSize="xs" mono dashed={k >= registered} show={table && (k < registered || s === 5)} delay={s === 2 ? 1.8 + k * 0.2 : s === 6 && k === 2 ? 1.4 : 0} />
      ))}
      <Label x={CAT_X + 170} y={625} size="xs" tone="muted" show={table}>registered partitions</Label>

      {/* engines share it */}
      {['Athena', 'EMR', 'Redshift'].map((e, i) => (
        <NetNode key={e} kind="server" x={160 + i * 140} y={630} size={56} tone="success" label={e} show={s === 3} delay={0.4 + i * 0.25} />
      ))}
      {s === 3 && [0, 1, 2].map((i) => <Travel key={`rd${i}`} path={[[CAT_X - 20, 400], [160 + i * 140, 595]]} size="xs" tone="info" absorb delay={1.2 + i * 0.3} duration={0.9} />)}
      <Label x={300} y={540} size="sm" tone="success" show={s === 3} delay={0.2}>one definition, every engine</Label>

      {/* the partition trap */}
      <Box x={260} y={560} w={440} h={90} tone="danger" fill="soft" label="WHERE dt = '2026-12-03'" sub="0 rows: partition not registered" labelSize="sm" mono show={s === 5} delay={0.4} />
      <Label x={260} y={560} size="sm" tone="accent" wrap={420} show={s === 6} delay={0.4}>
        fix: re-run the crawler, add the partition in SQL, or use partition projection
      </Label>
      <Label x={260} y={650} size="xs" tone="danger" wrap={420} show={s === 6} delay={1.8}>
        but crawlers guess: IDs may come out as strings
      </Label>

      <Label x={500} y={420} size="md" wrap={840} show={s === 7} delay={0.2}>
        The catalog holds metadata, not data. A crawler samples files and writes the table. New partitions must be registered.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A crawler writes the schema',
  steps: [
    { caption: 'Order files sit in S3, one folder per day. But a SQL engine cannot query them yet: nothing says what the columns are, what types they hold, or where the files live.', duration: 10000 },
    { caption: 'A **crawler** is a Glue program you point at an S3 path. It lists the folders and reads a **sample** of each file, then guesses each column\'s type. Folder names like `dt=2026-12-01` become a **partition** column.', duration: 12500 },
    { caption: 'It writes a table into the **Glue Data Catalog**: columns, types, format, S3 location and the partitions it found. This is **metadata** only; the files never move.', duration: 11000 },
    { caption: 'Athena, Spark on EMR or Glue, and Redshift all read this **same definition**. Define `orders` once and every engine sees the same columns.', duration: 9500 },
    { caption: 'Next day a new folder, `dt=2026-12-03/`, lands in S3. The catalog still lists only two partitions.', duration: 8000 },
    {
      caption: 'A query for that day returns **0 rows**. The files exist, but the partition is not **registered** in the catalog, so the engine never looks in that folder.',
      duration: 10500,
      checkpoint: {
        prompt: 'A new folder dt=2026-12-03/ landed, but nothing updated the catalog. What does a query for that day return?',
        options: ['All of that day\'s rows: the engine scans S3 directly', 'No rows, until the partition is registered', 'An error saying the table is corrupt'],
        answer: 1,
        explanation: 'Engines read only the partitions the catalog knows about. Register the new one first.',
      },
    },
    { caption: 'Register it by re-running the crawler, adding the partition in SQL, or letting Athena compute partitions from a pattern. Note the risk: crawlers **guess**, so production tables often have a hand-written schema.', duration: 12000 },
    { caption: 'The interview answer: the Glue Data Catalog stores table metadata for S3 data, shared by Athena, EMR, Glue and Redshift. A crawler samples files, infers schema and partitions, and writes the table. New partitions must be registered before queries see them.', duration: 13000 },
  ],
  Scene,
});
