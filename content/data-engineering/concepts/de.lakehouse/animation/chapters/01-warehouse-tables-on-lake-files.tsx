'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   lake / object storage info · warehouse muted (the old second copy) · table layer accent
 *   consumers ink · reads and copies in flight warning · problems danger · gains success
 */

const FILES = ['part-1', 'part-2', 'part-3', 'part-4', 'part-5'];
const fx = (i: number) => 140 + i * 180;
const CONSUMERS = [
  { id: 'bi', kind: 'client' as const, label: 'BI dashboard', x: 200 },
  { id: 'spark', kind: 'server' as const, label: 'Spark job', x: 500 },
  { id: 'ml', kind: 'function' as const, label: 'ML notebook', x: 800 },
];
const GAINS = ['safe commits', 'schema checks', 'update + delete', 'old versions'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const twoSystems = s <= 1;
  const house = s >= 2 && s <= 4;

  return (
    <>
      <SceneTitle sub="one copy of the data, with a table layer on top">Data lakehouse</SceneTitle>

      {/* the old two-system setup */}
      <Swimlane x={40} y={380} w={420} h={320} title="data lake" sub="raw files, cheap" tone="info" active={s === 1} show={twoSystems} />
      <Swimlane x={540} y={380} w={420} h={320} title="warehouse" sub="cleaned copy" tone="muted" show={s === 0} />
      {[0, 1, 2].map((i) => (
        <Box key={`lf-${i}`} x={250} y={500 + i * 62} w={200} h={46} label={`part-${i + 1}.parquet`} mono labelSize="xs" tone="info" fill="surface" show={twoSystems} />
      ))}
      {[0, 1].map((i) => (
        <Box key={`wt-${i}`} x={750} y={500 + i * 62} w={200} h={46} label={i ? 'customers' : 'orders'} mono labelSize="xs" tone="muted" fill="surface" show={s === 0} />
      ))}
      {s === 0 && <Travel key="copy" path={[[360, 530], [640, 530]]} label="nightly copy" delay={0.5} duration={1.6} absorb />}
      <NetNode kind="function" x={250} y={240} size={74} label="ML notebook" tone="ink" show={s === 0} />
      <NetNode kind="client" x={750} y={240} size={74} label="BI dashboard" tone="ink" show={s === 0} />
      <Label x={500} y={320} size="sm" tone="danger" show={s === 0} delay={1.6}>
        two copies
      </Label>
      <Label x={750} y={665} size="xs" tone="danger" show={s === 0} delay={1.9}>
        hours behind the lake
      </Label>

      {/* step 1: why not just query the lake files? */}
      {['half-written job visible', 'no safe update / delete', 'any columns can land'].map((p, i) => (
        <Box key={p} x={730} y={450 + i * 90} w={400} h={66} label={p} labelSize="sm" tone="danger" fill="soft" show={s === 1} delay={0.3 + i * 0.3} />
      ))}
      <Label x={730} y={360} size="sm" tone="muted" wrap={400} show={s === 1}>
        a plain folder of files is not a safe table
      </Label>

      {/* the lakehouse */}
      <Swimlane x={40} y={500} w={920} h={200} title="object storage" sub="open Parquet files, one copy" tone="info" show={house} />
      {FILES.map((f, i) => (
        <Box key={`hf-${f}`} x={fx(i)} y={640} w={160} h={50} label={f} mono labelSize="sm" tone="info" fill="surface" show={house} delay={s === 2 ? i * 0.08 : 0} />
      ))}
      <Box x={500} y={420} w={920} h={90} tone="accent" fill="soft" show={house} delay={s === 2 ? 0.8 : 0} glow={s === 2}>
        <Label y={-18} size="sm" weight={650} tone="accent">table layer: table format + catalog</Label>
        <Label y={20} size="xs" mono tone="muted">orders, version 12 = part-1 ... part-5</Label>
      </Box>

      {/* step 3: everyone reads the same files */}
      {CONSUMERS.map((k, i) => (
        <NetNode key={k.id} kind={k.kind} x={k.x} y={235} size={74} label={k.label} tone="ink" show={s === 3} delay={i * 0.15} />
      ))}
      {s === 3 && CONSUMERS.map((k, i) => <Travel key={`r-${k.id}`} path={[[k.x, 300], [k.x, 372]]} label="read" delay={0.8 + i * 0.25} duration={0.7} absorb />)}
      <Label x={500} y={720} size="sm" tone="success" show={s === 3} delay={1.8}>
        same files for everyone, no warehouse copy
      </Label>

      {/* step 4: what the table layer gives */}
      {GAINS.map((g, i) => (
        <Box key={g} x={140 + i * 240} y={250} w={220} h={70} label={g} labelSize="sm" tone="success" fill="soft" show={s === 4} delay={0.2 + i * 0.2} />
      ))}

      {/* step 5+: three-way comparison */}
      <Table
        x={40}
        y={170}
        columns={['', 'data lake', 'warehouse', 'lakehouse']}
        colW={[190, 230, 240, 260]}
        rowH={58}
        rows={[
          ['storage', 'cheap files', 'its own copy', 'cheap files'],
          ['safe tables', 'no', 'yes', 'yes, table layer'],
          ['file format', 'open', 'its own', 'open'],
          ['serves', 'ML, engineers', 'BI', 'both'],
        ]}
        highlightCols={{ 3: 'accent' }}
        show={s >= 5}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={880} show={s >= 5} delay={0.5}>
        Not free: you still manage the files (many tiny ones slow queries) and tune the engines.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Warehouse tables on lake files',
  steps: [
    { caption: 'Many companies ran **two systems**: a cheap **lake** of raw files for engineers and machine learning, and a **warehouse** with a cleaned copy for BI (business intelligence) dashboards. Two copies, and the warehouse copy is hours behind.', duration: 11000 },
    { caption: 'Why not query the lake files directly? A plain folder of files is not a safe table: readers can see a job\'s files while it is still writing, rows can\'t be updated or deleted safely, and nothing checks the columns.', duration: 11000 },
    { caption: 'A **lakehouse** keeps one copy as open Parquet files in object storage, and adds a **table layer**: a table format, a log recording exactly which files make up each version of a table, plus a catalog listing the tables.', duration: 11500 },
    {
      caption: 'Now a SQL engine for the dashboard, a Spark job and an ML (machine learning) notebook all read the **same files** through the table layer. No separate warehouse copy is needed.',
      duration: 10000,
      checkpoint: {
        prompt: 'In a lakehouse, where does the BI dashboard\'s data physically live?',
        options: ['In a separate warehouse copy', 'In the same lake files everyone else reads'],
        answer: 1,
        explanation: 'The table layer makes the lake files behave like tables, so the dashboard reads them directly. There is one copy.',
      },
    },
    { caption: 'Through the table layer the files behave like warehouse tables: changes **commit all at once**, schemas are checked, rows can be **updated and deleted**, and older versions can be read.', duration: 10000 },
    { caption: 'Side by side: the lakehouse keeps the lake\'s cheap, open storage and adds the warehouse\'s reliable tables. It is not free: you still manage file layout and tune engines.', duration: 10000 },
    { caption: 'Interview answer: a lakehouse stores one copy of data as open files in object storage, with a table format and catalog on top that give warehouse features. BI, Spark and ML all read the same data.', duration: 10500 },
  ],
  Scene,
});
