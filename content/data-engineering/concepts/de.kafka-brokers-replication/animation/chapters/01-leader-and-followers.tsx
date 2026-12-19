'use client';
import { Box, Cells, Label, SceneTitle, Swimlane, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the leader replica accent · followers info · an out-of-sync follower warning
 *   a dead broker danger · events in flight warning · acknowledgements success
 */

const LANE_X = [45, 355, 665];
const LANE_W = 290;
const LANE_Y = 220;
const LANE_H = 390;
const ROLE_Y = 330;
const CELL_Y = 430;
const CELL = 36;
const GAP = 4;
const cx = (b: number) => LANE_X[b]! + LANE_W / 2;
const cellsX = (b: number) => LANE_X[b]! + 7;
const ev = (n: number) => Array.from({ length: n }, (_, i) => `e${i}`);
const PROD_Y = 680;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const live = s <= 5;
  const leader = s >= 4 ? 1 : 0;
  const data = c.pick<number[]>({ 0: [2, 2, 2], 1: [3, 3, 3], 2: [5, 5, 3], 3: [6, 6, 3], 4: [6, 6, 3], 5: [6, 7, 7] });
  const isr = c.pick<string>({ 0: '{1, 2, 3}', 2: '{1, 2}', 4: '{2}', 5: '{2, 3}' });
  const role = (b: number) => (s >= 4 && b === 0 ? 'down' : b === leader ? 'leader' : s >= 2 && s <= 4 && b === 2 ? 'behind' : 'follower');
  const tone = (b: number): Tone => ({ down: 'danger', leader: 'accent', behind: 'warning', follower: 'info' } as const)[role(b)];
  const top = (b: number): [number, number] => [cellX(cellsX(b), data[b]! - 1, CELL, GAP), CELL_Y - 30];
  const lx = cx(leader);

  return (
    <>
      <SceneTitle sub="partition 0, replication factor 3">Brokers and replication</SceneTitle>
      <Label x={940} y={168} size="sm" anchor="end" mono tone="success" show={live}>
        {`ISR = ${isr}`}
      </Label>

      {[0, 1, 2].map((b) => (
        <Swimlane key={`l${b}`} x={LANE_X[b]!} y={LANE_Y} w={LANE_W} h={LANE_H} title={`broker ${b + 1}`} tone={tone(b)} active={role(b) === 'leader'} dim={role(b) === 'down'} show={live} focusDelay={s === 4 ? 0.8 : 0} />
      ))}
      {[0, 1, 2].map((b) => (
        <Label key={`r${b}`} x={cx(b)} y={ROLE_Y} size="sm" tone={tone(b)} weight={650} show={live} delay={s === 4 ? 0.8 : 0}>
          {role(b) === 'down' ? 'crashed' : role(b) === 'behind' ? 'follower, behind' : role(b)}
        </Label>
      ))}
      {[0, 1, 2].map((b) => (
        <Cells key={`c${b}`} values={ev(data[b]!)} keys={ev(data[b]!)} x={cellsX(b)} y={CELL_Y} cell={CELL} gap={GAP} indices={false} show={live} dim={role(b) === 'down' ? ev(data[b]!).map((_, i) => i) : []} delay={s >= 1 && s <= 3 && b > 0 ? 1.4 : s >= 1 ? 0.9 : 0} />
      ))}

      {/* producer writes to the leader */}
      <Box x={lx} y={PROD_Y} w={170} h={52} label="producer" labelSize="sm" show={live} delay={s === 4 ? 1.6 : 0} />
      {(s === 1 || s === 2 || s === 3) && <Travel key={`w${s}`} path={[[cx(0), PROD_Y - 28], [cx(0), CELL_Y + 40]]} label={s === 2 ? 'e3, e4' : `e${data[0]! - 1}`} size="xs" tone="warning" absorb delay={0.2} duration={0.7} />}
      {(s === 1 || s === 2 || s === 3) &&
        [1, 2].map((b) =>
          b === 2 && s >= 2 ? null : (
            <Travel key={`f${s}-${b}`} path={[[cx(0) + 60, CELL_Y - 30], [cx(0) + 60, 280], [cx(b), 280], [top(b)[0], top(b)[1]]]} label="copy" size="xs" tone="info" absorb delay={1} duration={1} />
          ),
        )}
      {s === 3 && <Travel key="ack" path={[[cx(0) - 60, CELL_Y + 40], [cx(0) - 60, PROD_Y - 28]]} label="stored" size="xs" tone="success" absorb delay={2.3} duration={0.7} />}
      <Label x={cx(2)} y={540} size="xs" tone="warning" wrap={250} show={s === 2 || s === 3} delay={1.6}>
        slow: drops out of the ISR
      </Label>
      <Label x={600} y={PROD_Y} size="xs" tone="success" show={s === 3} delay={2.6}>
        acks=all: reply only when every ISR replica has e5
      </Label>
      <Label x={cx(1)} y={540} size="xs" tone="accent" wrap={250} show={s === 4} delay={1}>
        in sync, so chosen as leader
      </Label>
      {s === 5 && <Travel key="catchup" path={[[cx(1), CELL_Y + 40], [cx(1), 560], [cx(2), 560], [cx(2), CELL_Y + 30]]} label="e3 … e6" size="xs" tone="info" absorb delay={0.3} duration={1.4} />}
      <Label x={cx(2)} y={540} size="xs" tone="success" wrap={250} show={s === 5} delay={1.8}>
        caught up: back in the ISR
      </Label>

      <Table
        x={60}
        y={190}
        columns={['producer acks', 'leader replies after', 'if the leader dies']}
        colW={[240, 320, 320]}
        rowH={70}
        rows={[
          ['acks=all', 'every ISR replica has it', 'nothing acked is lost'],
          ['acks=1', 'the leader has it', 'recent events can be lost'],
        ]}
        highlightRows={{ 0: 'success', 1: 'danger' }}
        show={s === 6}
      />
      <Label x={500} y={470} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        Pair acks=all with a minimum ISR size, often 2, so writes are refused rather than kept on one copy.
      </Label>
      <Label x={500} y={360} size="md" wrap={840} show={s === 7} delay={0.2}>
        Each partition is replicated across brokers: one leader takes writes, followers copy it. If the leader dies, an in-sync replica takes over.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Leader and followers',
  steps: [
    { caption: 'Kafka runs on several servers, each called a **broker**. Partition 0 of a topic is stored on three of them: its **replication factor** is 3. Each copy is a **replica**.', duration: 10000 },
    { caption: 'One replica is the **leader**: the producer writes e2 to it. The other two are **followers**: they keep fetching new events from the leader and append them to their own copy.', duration: 11000 },
    { caption: 'Broker 3 is slow and stops keeping up: e3 and e4 reach broker 2 but not broker 3. The **ISR** (in-sync replicas) is the set of copies that are caught up, so broker 3 drops out of it.', duration: 12500 },
    { caption: 'With the producer setting `acks=all`, the leader replies "stored" only after **every replica in the ISR** has the event. Here that means brokers 1 and 2 both have e5.', duration: 11000 },
    {
      caption: 'Broker 1 crashes. Kafka picks a new leader **from the ISR**: broker 2, which has every acknowledged event. The producer switches to it. Broker 3 is not chosen, because it is missing events.',
      duration: 13000,
      checkpoint: {
        prompt: 'The leader on broker 1 dies. Broker 2 is in sync; broker 3 is behind. Which one becomes the new leader?',
        options: ['Broker 3, it is least busy', 'Broker 2, it is in the ISR', 'Neither, the partition waits for broker 1'],
        answer: 1,
        explanation: 'The new leader comes from the ISR, so it has every acknowledged event. Broker 3 is missing e3 to e5.',
      },
    },
    { caption: 'The producer writes e6 to broker 2, and broker 3 fetches everything it is missing from the new leader. Once caught up, it rejoins the ISR. When broker 1 comes back, it will return as a follower.', duration: 10500 },
    { caption: 'The `acks` setting decides what is safe. With `acks=all`, acknowledged events survive a leader crash. With `acks=1`, the leader replies at once, so events the followers had not copied yet can be lost.', duration: 12000 },
    { caption: 'The interview answer: a broker is one Kafka server. Each partition is replicated to several brokers; one leader takes writes and followers copy it. The ISR is the caught-up set, and when a leader dies an ISR member takes over.', duration: 12000 },
  ],
  Scene,
});
