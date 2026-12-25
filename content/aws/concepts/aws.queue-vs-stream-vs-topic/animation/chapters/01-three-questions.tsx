'use client';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   questions ink · answers: SQS success, SNS info, EventBridge warning, Kinesis accent
 *   the scenario token travelling through the tree warning · "no" branch muted
 */

const QX = 300;
const AX = 790;
const Q1: Point = [QX, 270];
const Q2: Point = [QX, 420];
const Q3: Point = [QX, 570];
const QW = 420;
const QH = 92;

const ANSWERS = [
  { id: 'kinesis', label: 'Kinesis', sub: 'ordered stream, replay', at: [AX, 270] as Point, tone: 'accent' as Tone },
  { id: 'sqs', label: 'SQS', sub: 'queue, one worker each', at: [AX, 420] as Point, tone: 'success' as Tone },
  { id: 'eb', label: 'EventBridge', sub: 'rules, AWS events, cron', at: [AX, 535] as Point, tone: 'warning' as Tone },
  { id: 'sns', label: 'SNS', sub: 'fan-out (+ SQS each)', at: [AX, 660] as Point, tone: 'info' as Tone },
];

const SCENARIOS: Record<number, { text: string; token: string; answer: string; path: Point[] }> = {
  1: { text: 'resize every uploaded image', token: 'images', answer: 'sqs', path: [[QX, 190], [QX, 420], [AX - 140, 420]] },
  2: { text: 'order placed: email, billing and analytics all need it', token: 'order', answer: 'sns', path: [[QX, 190], [QX, 640], [AX - 140, 660]] },
  3: { text: '"EC2 server stopped" alert, plus a nightly report', token: 'alert', answer: 'eb', path: [[QX, 190], [QX, 570], [AX - 140, 535]] },
  4: { text: 'clickstream read by analytics and fraud, may reprocess', token: 'clicks', answer: 'kinesis', path: [[QX, 190], [QX, 270], [AX - 140, 270]] },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tree = s <= 4;
  const sc = SCENARIOS[s];

  return (
    <>
      <SceneTitle sub="three questions pick the service">Queue, topic, bus or stream?</SceneTitle>

      {sc && (
        <Label key={`t${s}`} x={500} y={175} size="sm" tone="warning" weight={650} wrap={900}>
          {sc.text}
        </Label>
      )}

      {/* questions */}
      <Box x={Q1[0]} y={Q1[1]} w={QW} h={QH} tone="ink" show={tree} />
      <Label x={Q1[0]} y={Q1[1]} size="sm" wrap={380} show={tree}>Several readers, order or replay, high volume?</Label>
      <Box x={Q2[0]} y={Q2[1]} w={QW} h={QH} tone="ink" show={tree} />
      <Label x={Q2[0]} y={Q2[1]} size="sm" wrap={380} show={tree}>Each message to ONE worker?</Label>
      <Box x={Q3[0]} y={Q3[1]} w={QW} h={QH} tone="ink" show={tree} />
      <Label x={Q3[0]} y={Q3[1]} size="sm" wrap={380} show={tree}>Route by content, AWS events or schedules?</Label>

      {/* branches */}
      <Arrow from={[Q1[0] + QW / 2, Q1[1]]} to={[AX - 140, 270]} label="yes" tone="accent" show={tree} />
      <Arrow from={[Q2[0] + QW / 2, Q2[1]]} to={[AX - 140, 420]} label="yes" tone="success" show={tree} />
      <Arrow from={[Q3[0] + QW / 2, Q3[1] - 10]} to={[AX - 140, 535]} label="yes" tone="warning" show={tree} />
      <Arrow from={[Q3[0] + QW / 2 - 40, Q3[1] + QH / 2]} to={[AX - 140, 660]} label="no" tone="muted" show={tree} />
      <Arrow from={[Q1[0], Q1[1] + QH / 2]} to={[Q2[0], Q2[1] - QH / 2]} label="no" tone="muted" show={tree} />
      <Arrow from={[Q2[0], Q2[1] + QH / 2]} to={[Q3[0], Q3[1] - QH / 2]} label="no" tone="muted" show={tree} />

      {ANSWERS.map((a) => (
        <Box key={a.id} x={a.at[0]} y={a.at[1]} w={280} h={84} label={a.label} sub={a.sub} labelSize="sm" tone={a.tone} fill="soft" glow={sc?.answer === a.id} glowTone={a.tone} show={tree} />
      ))}

      {sc && <Travel key={`tok${s}`} path={sc.path} label={sc.token} size="xs" tone="warning" absorb delay={0.6} duration={2.4} />}

      <Table
        x={40}
        y={190}
        columns={['service', 'delivery', 'who gets it', 'kept?']}
        colW={[180, 240, 250, 250]}
        rowH={66}
        rows={[
          ['SQS', 'consumer pulls', 'one consumer', 'until deleted'],
          ['SNS', 'pushed', 'every subscriber', 'no'],
          ['EventBridge', 'pushed by rules', 'matching targets', 'optional archive'],
          ['Kinesis', 'consumer reads', 'every consumer', 'retention period'],
        ]}
        show={s === 5}
      />
      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        Ordered, replayable stream for several readers: Kinesis. One worker per task: SQS. One event to many: EventBridge for content routing, AWS events and schedules, otherwise SNS with an SQS queue per consumer.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three questions',
  steps: [
    { caption: 'Four services, three questions, asked in order. Do several readers need an ordered, high-volume stream they can replay? Does each message go to one worker? Do you need routing by content, AWS events or schedules?', duration: 13000 },
    { caption: 'Resizing uploaded images: no replay needed, and each image should be resized once by one worker. **SQS**: the queue holds each task until a worker takes and deletes it.', duration: 11000 },
    { caption: 'An order event that email, billing and analytics all need: many receivers, no special routing. **SNS** fans it out, and each consumer gets its own SQS queue as a buffer.', duration: 11000 },
    { caption: 'An alert when an EC2 server stops, and a nightly report: the event comes from an AWS service and the job runs on a schedule. **EventBridge** routes it with a rule and runs schedules.', duration: 11000 },
    {
      caption: 'A clickstream of thousands of events per second that analytics and fraud detection both read, and may need to reprocess: **Kinesis**, an ordered log where each reader keeps its own position.',
      duration: 12000,
      checkpoint: {
        prompt: 'Thousands of click events per second; analytics and fraud detection both read all of them and may need to reprocess yesterday\'s data. Which service?',
        options: ['SQS', 'SNS', 'Kinesis Data Streams'],
        answer: 2,
        explanation: 'Several readers that each see every record, per-key order, and replay within the retention period are what a stream provides; queues and topics do not keep messages for replay.',
      },
    },
    { caption: 'The contrast in one table: how a message is delivered, who receives it, and whether it is kept. Real systems combine them hop by hop, for example SNS or EventBridge in front of SQS queues.', duration: 12000 },
    { caption: 'The interview answer: an ordered, replayable stream for several readers is Kinesis; one worker per task is SQS; one event to many is EventBridge when you need content routing, AWS events or schedules, otherwise SNS.', duration: 12000 },
  ],
  Scene,
});
