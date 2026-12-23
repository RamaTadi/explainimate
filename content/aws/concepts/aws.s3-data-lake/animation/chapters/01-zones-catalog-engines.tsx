'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   sources ink · S3 lake and its zones info · files in flight warning
 *   catalog accent · engines (compute) success · OLTP side ink, OLAP side success · a wrong choice danger
 */

const SRC = [
  { id: 'db', kind: 'db' as const, label: 'orders DB', y: 260 },
  { id: 'click', kind: 'client' as const, label: 'click events', y: 410 },
  { id: 'csv', kind: 'storage' as const, label: 'CSV exports', y: 560 },
];
const ZONES = [
  { id: 'raw', label: 'raw', sub: 'as it arrived', x: 290 },
  { id: 'clean', label: 'clean', sub: 'Parquet, by date', x: 450 },
  { id: 'curated', label: 'curated', sub: 'ready to use', x: 610 },
];
const ENG = [
  { id: 'athena', label: 'Athena (SQL)', y: 220 },
  { id: 'redshift', label: 'Redshift', y: 350 },
  { id: 'emr', label: 'EMR / Glue (Spark)', y: 480 },
  { id: 'sm', label: 'SageMaker (ML)', y: 610 },
];
const ZONE_Y = 380;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lake = s <= 3;
  const split = s === 4 || s === 5;

  const zoneTone = (i: number): Tone => (s === 1 && i > 0 ? 'accent' : 'info');

  return (
    <>
      <SceneTitle sub="files in S3, one catalog, many engines">A data lake on S3</SceneTitle>

      {SRC.map((x, i) => (
        <NetNode key={x.id} kind={x.kind} x={90} y={x.y} size={70} tone="ink" label={x.label} show={lake} delay={i * 0.2} />
      ))}

      <Swimlane x={200} y={150} w={500} h={560} title="S3 bucket: acme-lake" tone="info" active={s <= 1} show={lake} delay={0.2} />
      {ZONES.map((z, i) => (
        <Box key={z.id} x={z.x} y={ZONE_Y} w={152} h={260} tone={zoneTone(i)} fill="soft" tag={z.label} show={lake && (s >= 1 || i === 0)} delay={s === 1 ? 0.6 + i * 1.2 : 0.3}>
          <Label y={-90} size="xs" tone="muted" wrap={120}>{z.sub}</Label>
        </Box>
      ))}
      {/* file chips inside the zones */}
      {ZONES.map((z, zi) =>
        [0, 1, 2].map((k) => (
          <Box key={`${z.id}${k}`} x={z.x} y={ZONE_Y - 20 + k * 50} w={124} h={36} tone={zi === 0 ? 'warning' : 'info'} fill="surface" label={zi === 0 ? ['.csv', '.json', '.csv'][k] : '.parquet'} labelSize="xs" mono show={lake && (s >= 1 || zi === 0)} delay={s === 0 ? 1 + k * 0.4 : s === 1 ? 1 + zi * 1.2 + k * 0.15 : 0} />
        )),
      )}
      {s === 0 && SRC.map((x, i) => <Travel key={`in${i}`} path={[[130, x.y], [290, ZONE_Y - 20 + i * 50]]} size="xs" tone="warning" absorb delay={0.3 + i * 0.4} duration={0.9} />)}
      {s === 1 && [0, 1].map((i) => <Travel key={`z${i}`} path={[[ZONES[i]!.x + 50, ZONE_Y + 20], [ZONES[i + 1]!.x - 50, ZONE_Y + 20]]} size="xs" tone="warning" absorb delay={0.3 + i * 1.2} duration={0.8} />)}

      {/* the catalog */}
      <Box x={450} y={610} w={440} h={80} tone="accent" fill="soft" label="Glue Data Catalog" sub="tables: columns, types, S3 location" labelSize="sm" glow={s === 2} show={lake && s >= 2} delay={0.3} />

      {/* engines read the same files */}
      {ENG.map((e, i) => (
        <NetNode key={e.id} kind={e.id === 'sm' ? 'cpu' : 'server'} x={860} y={e.y} size={64} tone="success" label={e.label} show={lake && s >= 3} delay={0.2 + i * 0.25} />
      ))}
      {s === 3 && ENG.map((e, i) => <Travel key={`r${e.id}`} path={[[668, ZONE_Y], [820, e.y]]} size="xs" tone="warning" absorb delay={1.2 + i * 0.3} duration={0.8} />)}
      <Label x={860} y={140} size="sm" tone="success" show={s === 3} delay={0.4}>
        compute, separate
      </Label>

      {/* OLTP vs OLAP */}
      <Swimlane x={40} y={150} w={440} h={500} title="OLTP: run the app" sub="many tiny reads/writes, milliseconds" tone="ink" active={s === 4} show={split} />
      <Swimlane x={520} y={150} w={440} h={500} title="OLAP: analyse" sub="scan millions of rows" tone="success" active={s === 5} show={split} />
      <NetNode kind="client" x={130} y={330} size={64} tone="ink" label="checkout" show={split} />
      <NetNode kind="db" x={340} y={330} size={80} tone="ink" label="RDS / Aurora" sub="or DynamoDB" glow={s === 4} show={split} delay={0.3} />
      {s === 4 && [0, 1, 2, 3].map((k) => <Travel key={`tx${k}`} path={[[170, 330], [295, 330]]} label={k === 0 ? 'save order' : undefined} size="xs" tone="warning" absorb delay={0.6 + k * 0.5} duration={0.5} />)}
      <NetNode kind="storage" x={620} y={500} size={70} tone="info" label="S3 lake" show={split} delay={0.4} />
      <NetNode kind="server" x={840} y={330} size={70} tone="success" label="Athena" show={split} delay={0.5} />
      <NetNode kind="server" x={840} y={520} size={70} tone="success" label="Redshift" show={split} delay={0.6} />
      <Arrow from={[340, 420]} to={[580, 500]} tone="warning" dashed label="nightly export" labelSize="xs" show={s === 5} delay={0.4} />
      {s === 5 && <Travel key="exp" path={[[340, 420], [580, 500]]} size="xs" tone="warning" absorb delay={0.8} duration={1} />}
      {s === 5 && [0, 1].map((k) => <Travel key={`an${k}`} path={[[660, 500], [800, k === 0 ? 330 : 520]]} size="xs" tone="warning" absorb delay={1.9 + k * 0.3} duration={0.8} />)}
      <Label x={260} y={600} size="sm" tone="danger" wrap={400} show={s === 5} delay={1.6}>
        never run heavy reports on the app's database
      </Label>

      <Label x={500} y={400} size="md" wrap={840} show={s === 6} delay={0.2}>
        Lake = S3 zones + one catalog + many engines. OLTP in RDS, Aurora or DynamoDB; OLAP on the lake or in Redshift.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Zones, a catalog, many engines',
  steps: [
    { caption: 'Data arrives from everywhere: database dumps, click events, CSV exports. On AWS a **data lake** stores it all as files in **S3**. First it lands in the **raw zone**, exactly as it arrived, never edited.', duration: 11500 },
    { caption: 'Jobs then copy it forward: to a **clean zone**, checked and converted to **Parquet** split by date, and to a **curated zone** shaped for one use. Zones are just S3 prefixes, like folders.', duration: 11500 },
    { caption: 'Files have no column names or types on their own. The **Glue Data Catalog** stores each table\'s definition: columns, types, format and S3 location. Every engine reads the same definitions.', duration: 11000 },
    { caption: 'Now many engines read the **same files**: Athena for SQL, Redshift, Spark on EMR or Glue, SageMaker for ML. S3 only stores, so **storage is separate from compute**: each engine runs and is paid for only when needed.', duration: 13000 },
    {
      caption: 'Not everything belongs in the lake. **OLTP** (online transaction processing) is the app\'s own work, like saving an order in milliseconds. That needs a database built for tiny reads and writes: RDS, Aurora or DynamoDB.',
      duration: 12500,
      checkpoint: {
        prompt: 'The checkout page must save each order and read it back within milliseconds. Where should orders be written?',
        options: ['Straight into the S3 lake as small files', 'An OLTP database such as RDS, Aurora or DynamoDB', 'Redshift, because it handles large data'],
        answer: 1,
        explanation: 'Fast single-row reads and writes are OLTP work. The lake and Redshift are built for big scans, not millisecond transactions.',
      },
    },
    { caption: '**OLAP** (online analytical processing) scans millions of rows, like revenue by month. Copies flow one way, from the app\'s database into the lake, where Athena or Redshift analyse them without slowing the app.', duration: 12000 },
    { caption: 'The interview answer: a data lake on AWS is files in S3, organised in raw, clean and curated zones, described in the Glue Data Catalog and read by many engines. OLTP stays in RDS, Aurora or DynamoDB; OLAP runs on the lake or in Redshift.', duration: 13000 },
  ],
  Scene,
});
