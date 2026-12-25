'use client';
import { Arrow, Box, Cells, Label, NetNode, Pointer, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   producers ink · Kafka and the topic accent · events in flight warning
 *   consumers info · tangle / problem danger · replay success
 */

const PROD = [
  { id: 'shop', y: 250 },
  { id: 'payments', y: 410 },
  { id: 'app', y: 570 },
];
const CONS = [
  { id: 'fraud', y: 250 },
  { id: 'loader', y: 410 },
  { id: 'report', y: 570 },
];
const PX = 110;
const KX = 500;
const KY = 410;
const KW = 460;
const KH = 330;
const CX = 860;
const LX = 300; // topic cells left edge
const LY = 380;
const CELL = 54;
const GAP = 6;
const at = (i: number) => cellX(LX, i, CELL, GAP);
const EVENTS = ['e0', 'e1', 'e2', 'e3', 'e4', 'e5'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const live = s <= 5;
  const tangle = s === 0;
  const logVals = s === 1 ? EVENTS.slice(0, 3) : EVENTS;
  const pointers = s >= 3 && live;
  const loaderAt = s === 4 ? 0 : 3;

  return (
    <>
      <SceneTitle sub="a durable event log between the systems">What Kafka is</SceneTitle>

      {PROD.map((p) => (
        <NetNode key={p.id} kind="client" x={PX} y={p.y} size={56} label={p.id} show={live} />
      ))}
      {CONS.map((k) => (
        <NetNode key={k.id} kind="server" x={CX} y={k.y} size={56} label={k.id} tone="info" show={live} />
      ))}

      {/* step 0: every producer wired to every consumer */}
      {PROD.flatMap((p, i) =>
        CONS.map((k, j) => <Arrow key={`t-${p.id}-${k.id}`} from={[PX + 34, p.y]} to={[CX - 34, k.y]} tone="danger" width="hair" show={tangle} delay={0.2 + (i * 3 + j) * 0.12} />),
      )}
      <Label x={500} y={690} size="sm" tone="danger" show={tangle} delay={1.6}>
        9 connections, and every new system adds more
      </Label>

      {/* Kafka in the middle */}
      <Box x={KX} y={KY} w={KW} h={KH} tone="accent" fill="none" tag="Kafka cluster" show={live && !tangle} />
      {PROD.map((p) => (
        <Arrow key={`p-${p.id}`} from={[PX + 34, p.y]} to={[KX - KW / 2 - 4, p.y]} show={live && !tangle} />
      ))}
      {CONS.map((k) => (
        <Arrow key={`c-${k.id}`} from={[KX + KW / 2 + 4, k.y]} to={[CX - 34, k.y]} tone="info" show={live && !tangle} />
      ))}
      {s === 1 &&
        PROD.map((p, i) => (
          <Travel key={`in-${p.id}`} path={[[PX + 34, p.y], [KX - KW / 2 + 10, p.y], [at(i), LY]]} label={`e${i}`} size="xs" tone="warning" absorb delay={0.3 + i * 0.7} duration={1.2} />
        ))}
      <Label x={LX} y={LY - 58} size="sm" tone="accent" mono anchor="start" show={live && !tangle}>
        topic: orders
      </Label>
      <Cells values={logVals} keys={logVals} x={LX} y={LY} cell={CELL} gap={GAP} show={live && !tangle} delay={s === 1 ? 1 : 0} stagger={s === 1 ? 0.7 : 0.04} highlight={s === 2 ? { 5: 'accent' } : s === 4 ? { 0: 'success', 1: 'success', 2: 'success' } : {}} />
      <Label x={KX} y={LY + 100} size="xs" tone="muted" show={s === 2} delay={0.5}>
        append-only: new events go on the end
      </Label>

      {/* consumers pull at their own pace */}
      <Pointer x={at(6)} y={LY + 66} dir="up" length={18} label="fraud" tone="info" show={pointers} />
      <Pointer x={at(loaderAt)} y={LY + 66} dir="up" length={18} label="loader" tone={s === 4 ? 'success' : 'info'} show={pointers} delay={s === 4 ? 0.8 : 0.3} />
      <Pointer x={at(0)} y={LY + 66} dir="up" length={18} label="report" tone="info" show={pointers && s !== 4} delay={0.6} />
      {s === 3 && <Travel key="pull-fraud" path={[[at(5), LY - 34], [at(5), CONS[0]!.y], [CX - 40, CONS[0]!.y]]} label="e5" size="xs" tone="warning" absorb delay={0.6} duration={1.2} />}
      <Label x={KX} y={KY + 128} size="xs" tone="success" wrap={420} show={s === 4} delay={1.4}>
        kept for 7 days (retention), so it can be read again
      </Label>

      {/* step 5: a cluster of brokers */}
      {[0, 1, 2].map((i) => (
        <Box key={`b-${i}`} x={KX - 125 + i * 125} y={KY + 130} w={110} h={46} label={`broker ${i + 1}`} labelSize="xs" tone="accent" fill="soft" show={s === 5} delay={0.3 + i * 0.3} />
      ))}

      <Table
        x={60}
        y={180}
        columns={['Kafka is', 'Kafka is not']}
        colW={[440, 440]}
        rowH={62}
        rows={[
          ['a durable, ordered event log', 'a database you query'],
          ['many readers, each at its pace', 'a one-worker job queue'],
          ['replayable for a retention time', 'kept forever by default'],
          ['used for pipelines and CDC', ''],
        ]}
        highlightCols={{ 0: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.4}>
        CDC (change data capture): a stream of every change made to a database.
      </Label>
      <Label x={500} y={360} size="md" wrap={840} show={s === 7} delay={0.2}>
        Kafka is a distributed, durable event log. Producers append to topics; consumers pull at their own pace by offset and can replay.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Kafka in the middle',
  steps: [
    { caption: 'Three systems produce events and three need them. Wiring each producer to each consumer makes 9 connections, and every new system adds more.', duration: 9000 },
    { caption: '**Kafka** sits in the middle. Each **producer** (a program that writes) sends an event once, to a **topic**: a named stream, here `orders`. Kafka runs as a group of servers, a **cluster**.', duration: 10500 },
    { caption: 'A topic is an append-only list stored on disk. Every new event goes on the end and gets the next position number, its **offset**: 0, 1, 2 and so on.', duration: 9500 },
    { caption: 'Each **consumer** (a program that reads) **pulls** events at its own pace and remembers its offset. Fraud is live, the loader is a bit behind, the nightly report has not run yet. Reading deletes nothing.', duration: 12000 },
    {
      caption: 'The loader had a bug and loaded e0 to e2 wrongly. After the fix it moves its offset back to 0 and reads them again: a **replay**. Events stay for a set time, called **retention**.',
      duration: 11500,
      checkpoint: {
        prompt: 'The loader already read e0 to e2 but loaded them wrongly. After fixing the bug, can it get those events again from Kafka?',
        options: ['No, reading removed them', 'Yes, it moves its offset back and re-reads', 'Only if the producers send them again'],
        answer: 1,
        explanation: 'Kafka keeps events for the retention period whether or not they were read, so a consumer can rewind its offset and replay.',
      },
    },
    { caption: 'The cluster is several servers called **brokers**. They share the work and keep copies of the data, so one broker failing loses no events. Later lessons show how.', duration: 9500 },
    { caption: 'What Kafka is, and is not. It is a durable event log that many systems read and replay. It is not a database you query with SQL, and not a job queue where one worker takes and deletes each task.', duration: 11000 },
    { caption: 'The interview answer: Kafka is a distributed, durable event log. Producers append events to topics; consumers pull them at their own pace by offset, so many systems read the same stream independently and can replay it.', duration: 11000 },
  ],
  Scene,
});
