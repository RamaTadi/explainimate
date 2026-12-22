'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   order service ink · database ink · broker info · relay accent
 *   events in flight warning · a lost or phantom event danger · committed together success
 */

const SVC: [number, number] = [140, 250];
const DB: [number, number] = [480, 250];
const BRK: [number, number] = [850, 250];
const RELAY: [number, number] = [880, 560];

const DUAL = `db.insert("orders", order)               # write 1: database
# ...the process can crash right here...
broker.publish("OrderPlaced", order.id)  # write 2: broker`;
const SWAP = `broker.publish("OrderPlaced", order.id)  # write 1: broker
# ...the process can crash right here...
db.insert("orders", order)               # write 2: lost`;
const OUTBOX = `with db.transaction():
    db.insert("orders", order)
    db.insert("outbox", {"id": 91, "type": "OrderPlaced"})`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const outbox = s >= 3 && s <= 5;
  const sent = c.pick<string>({ 3: 'no', 4: 'yes', 5: 'no' });
  const brokerMsgs = c.pick<string>({ 0: '', 1: 'nothing', 2: 'OrderPlaced #7', 3: '', 4: 'event 91', 5: 'event 91, 91' });

  return (
    <>
      <SceneTitle sub="save the event with the data, publish it afterwards">Transactional outbox</SceneTitle>

      <Box x={SVC[0]} y={SVC[1]} w={200} h={74} label="order service" tone="ink" fill="surface" show={diagram} />
      <NetNode kind="db" x={DB[0]} y={DB[1]} label="database" size={96} tone={s === 2 ? 'danger' : 'ink'} show={diagram} />
      <Box x={BRK[0]} y={BRK[1]} w={200} h={74} label="broker" tone={s === 2 ? 'danger' : 'info'} fill="soft" show={diagram} />
      <Arrow from={[SVC[0] + 104, SVC[1]]} to={[DB[0] - 54, DB[1]]} tone="ink" show={diagram} />
      <Arrow from={[DB[0] + 54, DB[1] - 20]} to={[BRK[0] - 104, BRK[1] - 20]} tone="info" bend={-0.15} show={s <= 2} label="separate system" labelSize="xs" />
      <Label x={BRK[0]} y={BRK[1] + 60} size="xs" mono tone={s === 1 ? 'danger' : s === 2 ? 'danger' : 'muted'} show={diagram && brokerMsgs !== ''} delay={s === 4 ? 2.6 : 1.4}>
        {brokerMsgs}
      </Label>
      <Label x={DB[0]} y={DB[1] + 102} size="xs" mono tone={s === 2 ? 'danger' : 'success'} show={s === 1 || s === 2} delay={1}>
        {s === 1 ? 'order #7 saved' : 'no order #7'}
      </Label>

      {/* the dual write */}
      <CodeBlock x={40} y={420} w={920} code={s === 2 ? SWAP : DUAL} highlight={c.pick({ 0: [1, 3], 1: [2], 2: [2] })} highlightTone={s === 0 ? 'accent' : 'danger'} focus={s >= 1} show={s <= 2} />
      <Box x={790} y={495} w={130} h={44} label="crash" labelSize="sm" tone="danger" fill="soft" glow glowTone="danger" show={s === 1 || s === 2} delay={0.6} />
      <Label x={500} y={640} size="sm" tone="danger" wrap={880} show={s === 1} delay={1.6}>
        the order exists, but nobody hears about it: no receipt, no shipping
      </Label>
      <Label x={500} y={640} size="sm" tone="danger" wrap={880} show={s === 2} delay={1.6}>
        flip the order and an event announces an order that does not exist
      </Label>

      {/* the outbox: both rows in one transaction */}
      <CodeBlock x={40} y={345} w={920} code={OUTBOX} highlight={[2, 3]} highlightTone="success" show={s === 3} />
      <Swimlane x={30} y={505} w={790} h={165} tone="success" title="one transaction: both rows or neither" show={outbox} />
      <Table x={50} y={560} columns={['id', 'item']} colW={[90, 170]} rowH={46} rows={[['7', 'lamp']]} show={outbox} delay={s === 3 ? 0.8 : 0} />
      <Table x={340} y={560} columns={['id', 'type', 'sent']} colW={[90, 250, 110]} rowH={46} rows={[['91', 'OrderPlaced', sent]]} highlightRows={{ 0: sent === 'yes' ? 'success' : 'warning' }} show={outbox} delay={s === 3 ? 0.8 : 0} />
      <Label x={180} y={695} size="xs" tone="faint" show={outbox}>
        orders table
      </Label>
      <Label x={565} y={695} size="xs" tone="faint" show={outbox}>
        outbox table
      </Label>

      {/* the relay */}
      <Box x={RELAY[0]} y={RELAY[1]} w={150} h={70} label="relay" tone="accent" fill="soft" show={s >= 4 && s <= 5} />
      <Arrow from={[RELAY[0] + 40, RELAY[1] - 38]} to={[BRK[0] + 70, BRK[1] + 40]} tone="accent" label={s === 4 ? 'publish' : undefined} labelSize="xs" show={s >= 4 && s <= 5} />
      {(s === 4 || s === 5) && <Travel key={`read${s}`} path={[[790, 590], [RELAY[0] - 78, RELAY[1]]]} label="91" size="xs" tone="warning" absorb duration={0.8} delay={0.3} />}
      {(s === 4 || s === 5) && <Travel key={`pub${s}`} path={[[RELAY[0] + 40, RELAY[1] - 38], [BRK[0] + 70, BRK[1] + 40]]} label="event 91" size="xs" tone="warning" absorb duration={1} delay={1.3} />}
      {s === 5 && <Travel key="pub-again" path={[[RELAY[0] + 40, RELAY[1] - 38], [BRK[0] + 70, BRK[1] + 40]]} label="event 91 again" size="xs" tone="danger" absorb duration={1} delay={3.4} />}
      <Label x={560} y={410} size="sm" tone="danger" show={s === 5} delay={2.2}>
        relay crashed before "sent = yes"
      </Label>
      <Label x={560} y={460} size="sm" tone="muted" show={s === 5} delay={4.6}>
        consumers skip id 91 the second time
      </Label>

      <Table
        x={40}
        y={170}
        columns={['failure', 'outcome']}
        colW={[420, 500]}
        rowH={66}
        rows={[
          ['crash before commit', 'no order, no event'],
          ['crash after commit', 'relay sends it later'],
          ['relay crashes mid-send', 'sent twice: dedupe by id'],
          ['broker is down', 'rows wait in the outbox'],
        ]}
        highlightRows={{ 2: 'warning' }}
        show={s >= 6}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={880} show={s >= 6} delay={0.2}>
        Never lost, possibly duplicated: at-least-once delivery, made safe by idempotent consumers.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One commit, then relay',
  steps: [
    { caption: 'Placing an order means two writes: save the order in the **database**, then publish `OrderPlaced` to the **broker** so email and shipping react. These are two separate systems; no single transaction covers both. This is the **dual write** problem.', duration: 13000 },
    { caption: 'The database commit succeeds, then the process crashes before the publish. Order #7 exists, but no event was ever sent: no receipt, no shipping, and nothing will ever retry it.', duration: 11500 },
    { caption: 'Flip the order and it fails the other way: the event goes out, then the database insert never happens. Consumers react to an order that does not exist. Any order of two separate writes can be torn in half.', duration: 12000 },
    { caption: 'The **transactional outbox**: write the event as a row in an `outbox` table, in the **same database transaction** as the order. A transaction commits all of its writes or none, so the order and its event can no longer disagree.', duration: 13000 },
    { caption: 'A separate process, the **relay**, reads unsent outbox rows, publishes each to the broker, and only then marks it sent. If the broker is down, rows simply wait in the outbox.', duration: 11500 },
    {
      caption: 'The relay publishes event 91, then crashes before marking it sent. On restart it sees 91 still unsent and publishes it **again**. Nothing is lost, but consumers may see a duplicate, so they skip event ids they have already handled.',
      duration: 14000,
      checkpoint: {
        prompt: 'The relay publishes event 91, then crashes before setting sent = yes. What happens after it restarts?',
        options: ['Event 91 is lost', 'Event 91 is published again', 'The order is rolled back'],
        answer: 1,
        explanation: 'The row still says unsent, so the relay sends it again. That is at-least-once delivery: consumers deduplicate by event id.',
      },
    },
    { caption: 'Every crash point now ends safely: no commit means no order and no event; after the commit the relay always gets the event out eventually. The price is a short delay and possible duplicates.', duration: 11500 },
    { caption: 'The interview answer: you cannot atomically write a database and a broker. Write the event into an outbox table in the same transaction as the data, and let a relay publish it afterwards. Delivery is at-least-once, so consumers deduplicate by event id.', duration: 12500 },
  ],
  Scene,
});
