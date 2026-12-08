'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const SOURCES = [
  { id: 'shop', kind: 'db' as const, label: 'shop database', y: 220 },
  { id: 'crm', kind: 'server' as const, label: 'customer system', y: 350 },
  { id: 'pay', kind: 'server' as const, label: 'payments', y: 480 },
  { id: 'web', kind: 'storage' as const, label: 'website logs', y: 610 },
];

const WH: [number, number] = [520, 400];

const QUERY = `SELECT c.city, SUM(o.amount) AS revenue
FROM orders AS o
JOIN customers AS c ON c.id = o.customer_id
GROUP BY c.city;`;

const FILES = ['clicks.json', 'export.csv', 'app.log', 'photo.png'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 1 || s === 3 || s === 4;
  const lake = s === 4;

  return (
    <>
      <SceneTitle sub="one place to analyse everything">Data warehouse, mart and lake</SceneTitle>

      {/* sources: always on the left while the diagram shows */}
      {SOURCES.map((src, i) => (
        <NetNode key={src.id} kind={src.kind} x={120} y={src.y} size={74} label={src.label} tone={s === 0 && i < 2 ? 'accent' : 'ink'} show={diagram && !lake} delay={s === 0 ? i * 0.12 : 0} />
      ))}
      <Box x={580} y={400} w={600} h={170} tone="accent" fill="soft" show={s === 0} delay={0.5}>
        <Label y={-45} size="sm" weight={650} tone="accent">which city brings the most revenue?</Label>
        <Label y={5} size="sm" tone="muted">needs orders from one system</Label>
        <Label y={45} size="sm" tone="muted">and customers from another</Label>
      </Box>

      {/* step 1: everything flows into the warehouse */}
      <NetNode kind="db" x={WH[0]} y={WH[1]} size={130} label="data warehouse" sub="cleaned · combined · history" tone="accent" show={s === 1 || s === 3} />
      {SOURCES.map((src, i) => (
        <Arrow key={src.id} from={[120, src.y]} to={WH} trim={[55, 80]} tone="accent" draw show={s === 1 || s === 3} delay={s === 1 ? 0.2 + i * 0.12 : 0} />
      ))}
      <Label x={860} y={310} size="sm" tone="muted" wrap={250} show={s === 1} delay={0.8}>
        a pipeline copies each source on a schedule
      </Label>
      <Label x={860} y={490} size="sm" tone="muted" wrap={250} show={s === 1} delay={1}>
        one id per customer, one date format
      </Label>

      {/* step 2: one query sees both sources */}
      <CodeBlock x={60} y={150} w={880} lang="sql" code={QUERY} highlight={[2, 3]} show={s === 2} />
      <Table x={60} y={440} label="result (temporary)" columns={['city', 'revenue']} colW={[160, 160]} rowH={52} rows={[['Pune', '50.50'], ['London', '45.00']]} highlightRows={{ 0: 'success' }} show={s === 2} delay={0.3} />
      <Label x={450} y={470} anchor="start" size="sm" tone="muted" wrap={480} show={s === 2} delay={0.5}>
        orders came from the shop, customers from the customer system
      </Label>
      <Label x={450} y={560} anchor="start" size="sm" tone="success" wrap={480} show={s === 2} delay={0.7}>
        only the warehouse holds both
      </Label>

      {/* step 3: marts hang off the warehouse */}
      <NetNode kind="db" x={860} y={270} size={84} label="sales mart" tone="info" show={s === 3} delay={0.2} />
      <NetNode kind="db" x={860} y={530} size={84} label="finance mart" tone="info" show={s === 3} delay={0.35} />
      <Arrow from={WH} to={[860, 270]} trim={[80, 55]} tone="info" show={s === 3} delay={0.2} />
      <Arrow from={WH} to={[860, 530]} trim={[80, 55]} tone="info" show={s === 3} delay={0.35} />
      <Label x={860} y={660} size="sm" tone="muted" wrap={260} show={s === 3} delay={0.5}>
        one team's slice
      </Label>

      {/* step 4: the lake keeps raw files */}
      <Box x={300} y={430} w={420} h={360} tone="info" fill="soft" dashed show={lake}>
        <Label y={-145} size="md" weight={650} tone="info">data lake</Label>
        <Label y={-105} size="xs" tone="muted">raw files, any format, kept as-is</Label>
      </Box>
      {FILES.map((f, i) => (
        <Box key={f} x={300} y={375 + i * 66} w={300} h={50} mono labelSize="sm" label={f} tone="ink" show={lake} delay={0.2 + i * 0.12} />
      ))}
      <Box x={810} y={430} w={300} h={360} tone="accent" fill="soft" show={lake} delay={0.3}>
        <Label y={-145} size="md" weight={650} tone="accent">warehouse</Label>
        <Label y={-105} size="xs" tone="muted">cleaned, modelled tables</Label>
        <Label y={-20} size="sm" mono>orders</Label>
        <Label y={30} size="sm" mono>customers</Label>
      </Box>
      <Arrow from={[520, 470]} to={[650, 470]} tone="success" show={lake} delay={0.8} />
      <Label x={585} y={410} size="xs" tone="success" show={lake} delay={0.8}>{'clean\n+ load'}</Label>

      {/* step 5: summary */}
      <Table
        x={60}
        y={190}
        columns={['', 'holds', 'used for']}
        colW={[200, 340, 340]}
        rowH={64}
        rows={[
          ['warehouse', 'clean tables, history', 'company-wide SQL'],
          ['data mart', 'one subject only', 'one team'],
          ['data lake', 'raw files, any type', 'keep all, cheaply'],
        ]}
        highlightRows={{ 0: 'accent', 1: 'info' }}
        show={s >= 5}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s >= 5} delay={0.4}>
        A warehouse is a database too, but integrated, historical and read-optimized: the OLAP side.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Where analytics data lives',
  steps: [
    { caption: 'A company\'s data is scattered: orders in the shop database, customers in the customer system, payments and website clicks elsewhere. "Which city brings the most revenue?" needs **two** of them.', duration: 9500 },
    { caption: 'A **data warehouse** is a separate analytical database. On a schedule, a pipeline copies data out of every source, cleans and combines it, and loads it in, keeping the history.', duration: 9500 },
    { caption: 'Now one ordinary SQL query joins orders from the shop with customers from the customer system. Analysts run it on the warehouse, so checkouts never slow down.', duration: 8500 },
    { caption: 'A **data mart** is a smaller slice of the warehouse for one team or subject: a sales mart, a finance mart. Fewer tables, simpler to use.', duration: 8000 },
    {
      caption: 'A **data lake** is cheap storage for **raw files of any kind**, kept exactly as they arrived. Structure is applied only when someone reads them. Useful parts are later cleaned and loaded into the warehouse.',
      duration: 10000,
      checkpoint: {
        prompt: 'Raw website click logs arrive as JSON files that nobody has modelled yet. Where do they usually land first?',
        options: ['Straight into warehouse tables', 'In the data lake, as raw files'],
        answer: 1,
        explanation: 'The warehouse holds cleaned, modelled tables. Raw, unmodelled files land in the cheap lake first; useful parts are cleaned and loaded into the warehouse later.',
      },
    },
    { caption: 'The interview answer: a warehouse combines cleaned data from many sources, keeps history and is built for reading. A mart is one team\'s slice; a lake keeps raw files of any format.', duration: 9000 },
  ],
  Scene,
});
