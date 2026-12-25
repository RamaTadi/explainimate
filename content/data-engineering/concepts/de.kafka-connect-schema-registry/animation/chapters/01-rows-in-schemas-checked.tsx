'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source systems and topic ink · connectors info · rows in flight warning
 *   schema registry accent · compatible success · rejected danger
 */

const ROW_Y = 270;
const DB_X = 100;
const SRC_X = 290;
const TOPIC_X = 500;
const SINK_X = 710;
const WH_X = 900;
const REG: [number, number] = [430, 590];

const CONFIG = `# source connector settings (illustrative)
table    = orders
topic    = orders
new rows = order_id greater than last seen`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const registry = s >= 3 && s <= 5;
  const versions = s >= 4 ? [['1', 'order_id, amount'], ['2', '+ coupon (default)']] : [['1', 'order_id, amount']];

  return (
    <>
      <SceneTitle sub="moving rows without code, checking shapes before they land">Kafka Connect and Schema Registry</SceneTitle>

      {/* the pipeline row */}
      <NetNode kind="db" x={DB_X} y={ROW_Y} size={86} label="orders DB" tone="ink" show={s <= 5} />
      <Box x={SRC_X} y={ROW_Y} w={170} h={74} label="source" sub="connector" tone="info" fill="soft" glow={s === 1} glowTone="info" show={s >= 1 && s <= 5} />
      <NetNode kind="queue" x={TOPIC_X} y={ROW_Y} size={86} label="topic" tone="ink" show={s <= 5} />
      <Box x={SINK_X} y={ROW_Y} w={170} h={74} label="sink" sub="connector" tone="info" fill="soft" glow={s === 2} glowTone="info" show={s >= 2 && s <= 5} />
      <NetNode kind="storage" x={WH_X} y={ROW_Y} size={86} label="warehouse" tone="ink" show={s <= 5} />

      {/* step 0: the hand-written alternative */}
      <Label x={500} y={440} size="sm" tone="danger" wrap={820} show={s === 0} delay={0.6}>
        hand-written code for every system: batching, retries, restarts, remembering how far it got
      </Label>

      {/* step 1: source connector moves rows */}
      {[0, 1, 2].map((i) => (
        <Travel key={`src${i}-${s}`} path={[[DB_X + 50, ROW_Y], [TOPIC_X - 50, ROW_Y]]} label={`row ${101 + i}`} size="xs" tone="warning" absorb show={s === 1 || s === 3} delay={0.4 + i * 0.7} duration={1.2} />
      ))}
      <CodeBlock x={160} y={400} w={680} code={CONFIG} lineNumbers={false} show={s === 1} delay={1.2} />

      {/* step 2: sink connector moves them on */}
      {[0, 1, 2].map((i) => (
        <Travel key={`sink${i}-${s}`} path={[[TOPIC_X + 50, ROW_Y], [WH_X - 50, ROW_Y]]} label={`row ${101 + i}`} size="xs" tone="warning" absorb show={s === 2} delay={0.4 + i * 0.7} duration={1.2} />
      ))}
      <Label x={500} y={440} size="sm" tone="info" wrap={820} show={s === 2} delay={2}>
        Connect saves each connector's position: after a restart it carries on from there
      </Label>
      <Label x={500} y={530} size="sm" tone="muted" wrap={820} show={s === 2} delay={2.6}>
        ready-made connectors exist for common databases, warehouses and file stores
      </Label>

      {/* steps 3-5: the registry */}
      <Box x={REG[0]} y={REG[1]} w={280} h={90} label="Schema Registry" labelSize="sm" sub="versioned schemas per topic" tone="accent" fill="soft" glow={s === 3} show={registry} />
      <Table x={600} y={510} columns={['id', 'schema']} colW={[60, 300]} rowH={46} rows={versions} rowKeys={versions.map((v) => v[0]!)} highlightRows={s === 4 ? { 1: 'success' } : {}} show={registry} delay={s === 3 ? 1.4 : 1.6} />

      <Travel key={`reg-${s}`} path={[[SRC_X, ROW_Y + 40], [SRC_X, REG[1]], [REG[0] - 145, REG[1]]]} label={s === 3 ? 'schema v1' : s === 4 ? '+ coupon' : 'amount: text'} size="xs" tone="accent" show={registry} delay={0.2} duration={1.2} absorb />
      <Label x={SRC_X} y={ROW_Y - 75} size="sm" mono tone="accent" weight={650} show={s === 3} delay={1.4}>
        gets id 1
      </Label>
      <Label x={650} y={ROW_Y - 75} size="xs" mono tone="muted" show={s === 3} delay={1.8}>
        each message: [id 1 | data]
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={820} show={s === 3} delay={2.4}>
        a consumer looks up id 1 once, then decodes every message
      </Label>

      <Label x={500} y={420} size="sm" tone="success" weight={650} wrap={820} show={s === 4} delay={1.4}>
        new field with a default: old data still readable, accepted as version 2
      </Label>

      <Box x={REG[0]} y={REG[1] - 95} w={220} h={50} label="rejected" labelSize="sm" tone="danger" fill="soft" show={s === 5} delay={1.4} />
      <Label x={500} y={420} size="sm" tone="danger" weight={650} wrap={820} show={s === 5} delay={1.8}>
        number to text is incompatible: the producer gets an error
      </Label>
      <Label x={TOPIC_X} y={ROW_Y - 75} size="xs" tone="success" show={s === 5} delay={2.4}>
        topic stays clean
      </Label>

      {/* step 6: summary */}
      <Table
        x={60}
        y={190}
        columns={['piece', 'job']}
        colW={[280, 600]}
        rowH={70}
        rows={[
          ['source connector', 'system -> topic, by configuration'],
          ['sink connector', 'topic -> system, resumes after restart'],
          ['schema registry', 'schema ids; rejects breaking changes'],
        ]}
        highlightRows={{ 0: 'info', 1: 'info', 2: 'accent' }}
        show={s >= 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Rows in, schemas checked',
  steps: [
    { caption: 'The job: copy new rows from an `orders` database into a Kafka topic, and from there into a warehouse. Writing that code by hand means handling batching, retries, restarts and remembering how far you got, for every system.', duration: 11500 },
    { caption: '**Kafka Connect** runs ready-made **connectors**. A **source connector** reads new rows from the database and writes them to the topic. You give it settings, not code.', duration: 10500 },
    { caption: 'A **sink connector** reads the topic and writes to the warehouse. Connect saves each connector\'s position, so after a restart it carries on where it stopped.', duration: 10000 },
    { caption: 'The messages are compact binary records that need their **schema** to be read. The producer registers the schema with the **Schema Registry** once and gets a small id. Every message carries just that id.', duration: 12000 },
    { caption: 'The source table gains a `coupon` column with a default. The producer registers the new schema; the registry checks it against the old version: new readers can still read old data, so it is **accepted** as version 2.', duration: 12000 },
    {
      caption: 'Someone changes `amount` from a number to text. The registry checks the new schema, finds it incompatible and **rejects** it. The producer gets an error, so no broken message ever reaches the topic.',
      duration: 12000,
      checkpoint: {
        prompt: 'A producer tries to register a schema where `amount` changes from a number to text. What happens?',
        options: ['It is stored as version 3 and consumers adapt', 'The registry rejects it, so those messages never reach the topic', 'The topic deletes its old messages'],
        answer: 1,
        explanation: 'The registry checks each new version against the compatibility rule. An incompatible type change is rejected, so the producer fails before writing, which protects every consumer.',
      },
    },
    { caption: 'The interview answer: Kafka Connect runs configured source and sink connectors that move data in and out of Kafka and resume after restarts. A Schema Registry gives messages schema ids and rejects incompatible changes before they land.', duration: 11500 },
  ],
  Scene,
});
