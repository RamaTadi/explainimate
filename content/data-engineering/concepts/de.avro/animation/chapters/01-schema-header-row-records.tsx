'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app (event source) ink · Avro info · Parquet success · events in flight warning
 *   schema (header / footer) accent · the amount values a query needs accent
 */

const EVENTS = [
  { id: '101', amount: '30.0', country: 'PT' },
  { id: '102', amount: '12.5', country: 'US' },
  { id: '103', amount: '8.0', country: 'PT' },
  { id: '104', amount: '45.0', country: 'IN' },
];
const SRC: Point = [110, 390];
const AVRO_Y = 270;
const PQ_Y = 560;
const recX = (i: number) => 470 + i * 140;
const bufY = (i: number) => PQ_Y - 34 + i * 36;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const arriving = s >= 1 && s <= 5;
  const flushed = s >= 4;
  const query = s === 5;
  const avroCount = s === 0 ? 0 : EVENTS.length;

  return (
    <>
      <SceneTitle sub="schema once in the header, then records one after another">Avro: a row format</SceneTitle>

      <NetNode kind="client" x={SRC[0]} y={SRC[1]} label="app" sub="events" show={s >= 1 && s <= 5} />

      <Swimlane x={220} y={150} w={760} h={230} title="orders.avro · rows" tone="info" active={s <= 3 || query} show={s <= 5} />
      <Box x={320} y={AVRO_Y + 20} w={150} h={150} tone="accent" fill="soft" label="header" sub="schema (JSON)" labelSize="sm" glow={s === 0} show={s <= 5} />
      <Label x={600} y={AVRO_Y + 20} size="sm" tone="muted" wrap={380} show={s === 0} delay={0.4}>
        order_id int · amount double · country string
      </Label>

      {/* Avro: each event is appended the moment it arrives */}
      {EVENTS.slice(0, avroCount).map((e, i) => (
        <Travel key={`a-${s >= 1 ? 1 : 0}-${i}`} path={[SRC, [190, SRC[1]], [190, AVRO_Y + 20], [recX(i), AVRO_Y + 20]]} label={e.id} tone="warning" duration={1.3} delay={i * 0.8} absorb show={s === 1} />
      ))}
      {EVENTS.slice(0, avroCount).map((e, i) => (
        <Box
          key={e.id}
          x={recX(i)}
          y={AVRO_Y + 20}
          w={128}
          h={70}
          tone="info"
          fill="soft"
          mono
          labelSize="xs"
          label={`${e.id} ${e.country}`}
          sub={e.amount}
          glow={query}
          glowTone="accent"
          delay={s === 1 ? 1.2 + i * 0.8 : 0}
          show={s <= 5}
        />
      ))}
      <Label x={600} y={AVRO_Y + 95} size="sm" tone="info" show={s === 1} delay={4}>
        written at once, nothing waits
      </Label>
      <Label x={600} y={AVRO_Y + 95} size="sm" weight={650} tone="accent" show={query} delay={0.4}>
        reads every whole record
      </Label>

      {/* Parquet: events wait in a row-group buffer */}
      <Swimlane x={220} y={400} w={760} h={320} title="orders.parquet · columns" tone="success" active={s >= 2} show={s >= 2 && s <= 5} />
      <Box x={310} y={PQ_Y + 20} w={150} h={170} tone="success" fill="none" dashed tag="memory buffer" show={s >= 2 && s <= 5} />
      {EVENTS.map((e, i) => (
        <Travel key={`p-${i}`} path={[SRC, [190, SRC[1]], [190, bufY(i) + 20], [310, bufY(i) + 20]]} label={e.id} tone="warning" duration={1.3} delay={i * 0.8} show={s >= 2 && !flushed} />
      ))}
      <Label x={690} y={PQ_Y + 20} size="sm" tone="muted" wrap={420} show={s === 2} delay={3.2}>
        file still empty: waiting for a full row group
      </Label>
      <Label x={690} y={PQ_Y + 20} size="sm" weight={650} tone="danger" wrap={420} show={s === 3}>
        a reader sees nothing yet: no column chunks, no footer
      </Label>

      {/* step 4+: the buffer is flushed as column chunks plus a footer */}
      {(['order_id', 'amount', 'country'] as const).map((col, i) => (
        <Box
          key={col}
          x={502 + i * 188}
          y={PQ_Y - 30}
          w={184}
          h={80}
          tone={query && col === 'amount' ? 'accent' : 'success'}
          fill="soft"
          mono
          labelSize="xs"
          label={col}
          sub={{ order_id: '101 … 104', amount: '30.0 … 45.0', country: 'PT … IN' }[col]}
          glow={query && col === 'amount'}
          show={flushed && s <= 5}
          delay={s === 4 ? 0.3 + i * 0.25 : 0}
          from="left"
        />
      ))}
      <Box x={690} y={PQ_Y + 60} w={560} h={50} tone="accent" fill="soft" label="footer: schema, chunk positions" labelSize="sm" show={flushed && s <= 5} delay={s === 4 ? 1.2 : 0} />
      <Label x={690} y={PQ_Y + 125} size="sm" tone="success" show={s === 4} delay={1.5}>
        row group full: written as columns
      </Label>
      <Label x={690} y={PQ_Y + 125} size="sm" weight={650} tone="accent" show={query} delay={0.4}>
        reads only the amount chunk
      </Label>
      <Label x={940} y={128} anchor="end" size="sm" mono tone="accent" show={query}>
        SELECT SUM(amount)
      </Label>

      {/* step 6-7: summary */}
      <Table
        x={60}
        y={170}
        columns={['', 'Avro', 'Parquet']}
        colW={[220, 330, 330]}
        rowH={62}
        rows={[
          ['layout', 'rows', 'columns'],
          ['schema', 'in the header', 'in the footer'],
          ['writing', 'append each record', 'buffer a row group'],
          ['SUM(amount)', 'reads every record', 'reads one column'],
          ['best for', 'streams, messages', 'analytics'],
        ]}
        highlightCols={{ 1: 'info', 2: 'success' }}
        show={s >= 6}
      />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.4}>
        common pattern: land events as Avro, convert to Parquet for analysis
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Schema header, row records',
  steps: [
    { caption: '**Avro** is a binary file format that stores data **row by row**. The file opens with a **header** holding the schema as JSON text: field names, types and order. It is written once per file.', duration: 9500 },
    { caption: 'Events arrive from an app one at a time. The Avro writer encodes each one, just its values in schema order, and **appends** it right away. The header\'s schema is what lets a reader decode them later.', duration: 10500 },
    { caption: 'Now send the same events to Parquet. It stores columns, so the writer must first collect a whole **row group** in memory. The events pile up in a buffer.', duration: 9000 },
    {
      caption: 'A reader opens the Parquet file now and finds **nothing** to read: no column chunks yet, and the footer is written only when the file is closed. The Avro file already holds every event.',
      duration: 10500,
      checkpoint: {
        prompt: 'Four events have arrived. A reader opens both files right now. Which one already contains them?',
        options: ['Both: each event was written as it came', 'Only Avro: Parquet is still buffering its row group', 'Only Parquet: it writes columns first'],
        answer: 1,
        explanation: 'Avro appends each record as it arrives. Parquet must gather a full row group before it can write column chunks, and its footer comes last.',
      },
    },
    { caption: 'When the buffer is full, Parquet writes one chunk per column, and on close the **footer** with the schema. Writing is more work and arrives in bursts.', duration: 8500 },
    { caption: 'Then reads flip the picture. For `SUM(amount)` Parquet reads only the amount chunk; Avro must read and decode **every whole record** to find each amount.', duration: 9500 },
    { caption: 'So: Avro is row-oriented with its schema in the header, built for appending records, streams and message queues. Parquet is columnar, built for analytics. Many pipelines land events as Avro, then convert to Parquet.', duration: 10500 },
    { caption: 'The interview answer: Avro is a row-oriented binary format with the schema in the file header. Records are appended one at a time, so it suits streaming and messaging; Parquet suits analytics reads.', duration: 9500 },
  ],
  Scene,
});
