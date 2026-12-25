'use client';
import { Box, Cells, Label, NetNode, Pointer, SceneTitle, Swimlane, Table, Travel, cellX, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   producer ink · Kinesis lane info · MSK lane accent · records with key A warning, key B success
 *   consumer position accent pointer · Amazon MQ broker muted ink
 */

const P: Point = [500, 180];
const LANES = [
  { k: 'kin', x: 40, title: 'Kinesis Data Streams', tone: 'info' as const, rows: ['shard 1', 'shard 2'], pos: 'checkpoint' },
  { k: 'msk', x: 520, title: 'Amazon MSK (Kafka)', tone: 'accent' as const, rows: ['partition 0', 'partition 1'], pos: 'offset' },
];
const ROW_Y = [380, 560];
const CELL = 60;
const cx0 = (lx: number) => lx + 200;
const A = ['A1', 'A2', 'A3'];
const B = ['B1', 'B2'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const logs = s <= 2;
  const filled = s >= 1;

  return (
    <>
      <SceneTitle sub={s <= 2 ? 'the same producers, two kinds of log' : s <= 4 ? 'what differs' : 'Amazon MQ: a broker, not a log'}>Kinesis vs MSK, and MQ</SceneTitle>

      <NetNode kind="client" x={P[0]} y={P[1]} size={70} label="" show={logs} />
      <Label x={P[0] + 60} y={P[1]} anchor="start" size="sm" tone="muted" show={logs}>
        producers: events keyed A, B
      </Label>

      {LANES.map((ln) => (
        <g key={ln.k}>
          <Swimlane x={ln.x} y={250} w={440} h={440} title={ln.title} tone={ln.tone} active={s === 2} show={logs} />
          {ln.rows.map((r, i) => (
            <g key={r}>
              <Label x={ln.x + 24} y={ROW_Y[i]!} anchor="start" size="sm" tone="muted" show={logs}>
                {r}
              </Label>
              <Cells x={cx0(ln.x)} y={ROW_Y[i]!} cell={CELL} values={filled ? (i === 0 ? A : B) : []} keys={i === 0 ? A : B} highlight={i === 0 ? { 0: 'warning', 1: 'warning', 2: 'warning' } : { 0: 'success', 1: 'success' }} indices={false} show={logs} delay={s === 1 ? 1.6 : 0} stagger={0.2} />
            </g>
          ))}
          <Pointer x={cellX(cx0(ln.x), 1, CELL)} y={ROW_Y[0]! + 36} dir="up" label={`${ln.pos}`} length={40} show={s === 2} delay={0.4} />
          <Label x={ln.x + 220} y={650} size="sm" tone="muted" show={s === 2} delay={1}>
            reading deletes nothing: replay
          </Label>
        </g>
      ))}

      {s === 1 &&
        LANES.flatMap((ln, li) =>
          [0, 1].map((i) => (
            <Travel key={`t-${ln.k}-${i}`} path={[[P[0], P[1] + 36], [P[0], 232], [cx0(ln.x) + 60, 232], [cx0(ln.x) + 60, ROW_Y[i]! - 34]]} label={i === 0 ? 'key A' : 'key B'} tone={i === 0 ? 'warning' : 'success'} delay={0.2 + li * 0.3 + i * 0.5} duration={1.3} absorb />
          )),
        )}

      {/* steps 3-4: differences */}
      <Table
        x={40}
        y={180}
        columns={['', 'Kinesis', 'MSK']}
        colW={[220, 330, 370]}
        rowH={64}
        rows={[
          ['API', "AWS's own", 'Apache Kafka'],
          ['you manage', 'shard count or none', 'brokers, partitions'],
          ['ecosystem', 'Lambda, Firehose', 'Kafka Connect, tools'],
          ['portable', 'AWS only', 'any Kafka'],
          ['pick for', 'new, AWS-native', 'existing Kafka'],
        ]}
        highlightRows={s === 4 ? { 4: 'accent' } : {}}
        highlightCols={s === 3 ? { 1: 'info', 2: 'accent' } : {}}
        show={s === 3 || s === 4}
      />

      {/* step 5: Amazon MQ */}
      <NetNode kind="server" x={160} y={420} size={90} label="existing app" sub="speaks JMS / AMQP" show={s >= 5} />
      <NetNode kind="queue" x={500} y={420} size={100} label="Amazon MQ" sub="ActiveMQ or RabbitMQ" tone="muted" show={s >= 5} />
      <NetNode kind="server" x={840} y={420} size={90} label="consumer" show={s >= 5} />
      {s === 5 && <Travel key="mq1" path={[[205, 420], [450, 420]]} label="msg" tone="warning" delay={0.4} duration={1} absorb />}
      {s === 5 && <Travel key="mq2" path={[[550, 420], [795, 420]]} label="msg" tone="warning" delay={1.6} duration={1} absorb />}
      <Box x={500} y={600} w={560} h={64} label="consumed = removed; no replay" sub="unchanged messaging code moves to AWS" labelSize="sm" tone="muted" fill="soft" show={s >= 5} delay={2.4} />
    </>
  );
}

export default defineChapter({
  title: 'Same log, two flavours',
  steps: [
    { caption: 'The same producers send events keyed by customer, A and B. Option one is **Kinesis Data Streams**; option two is **Amazon MSK**, Apache Kafka run by AWS. Side by side, they look almost the same.', duration: 11000 },
    { caption: 'The key decides where each record goes: key A to **shard 1** in Kinesis, to **partition 0** in Kafka. Same key, same place, so each customer\'s events stay **in order**.', duration: 11000 },
    { caption: 'Each consumer keeps its own **position**: a **checkpoint** in Kinesis, a committed **offset** in Kafka. Reading deletes nothing, so a consumer can rewind and **replay**. Shard ↔ partition, sequence number ↔ offset.', duration: 12500 },
    { caption: 'The differences: Kinesis uses AWS\'s own API and you manage almost nothing. MSK speaks real **Kafka**, so existing Kafka code and tools work unchanged, but provisioned MSK makes you size brokers and partitions.', duration: 12500 },
    {
      caption: 'So: **new, AWS-native** streaming with the least work → Kinesis. **Existing Kafka** apps, skills or tools, or a need to stay portable → MSK.',
      duration: 9500,
      checkpoint: {
        prompt: 'Your company already runs dozens of Kafka apps using Kafka Connect and wants to move them to AWS. Which service?',
        options: ['Kinesis Data Streams', 'Amazon MSK', 'Amazon MQ'],
        answer: 1,
        explanation: 'MSK runs real Apache Kafka, so the existing clients and Kafka Connect work unchanged. Kinesis would mean rewriting against a different API.',
      },
    },
    { caption: '**Amazon MQ** is a different animal: managed **ActiveMQ** or **RabbitMQ** brokers. A message is removed once consumed, with no replay. Its point is letting older apps that speak standard protocols such as JMS or AMQP move to AWS unchanged.', duration: 13000 },
    { caption: 'The interview answer: Kinesis and MSK are both partitioned, replayable logs. Kinesis for AWS-native, low-ops streaming; MSK for Kafka\'s API and ecosystem. Amazon MQ lifts existing broker-based apps; new apps use SQS and SNS.', duration: 12000 },
  ],
  Scene,
});
