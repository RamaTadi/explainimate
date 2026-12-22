'use client';
import { Counter, Label, NetNode, Queue, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   producer info · queue ink · consumers success · message in flight warning
 *   a crashed consumer danger · hidden (in-progress) message muted
 * Rates are illustrative.
 */

const PROD: Point = [110, 380];
const QX = 220;
const QY = 380;
const SLOT = 80;
const CX = 830;
const CY = [230, 380, 530];
const FRONT: Point = [QX + 8 + SLOT / 2, QY - 50];

const q = (...ids: string[]) => ids.map((id) => ({ id, label: id, tone: 'warning' as Tone }));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5;
  const consumers = s === 0 ? 1 : 3;
  const items = c.pick({ 0: q('m1', 'm2', 'm3', 'm4', 'm5'), 1: q('m4', 'm5', 'm6'), 2: q('m4', 'm5'), 3: q('m4', 'm5'), 4: q('m5', 'm6'), 5: q('m4', 'm7') });
  const cTone = (i: number): Tone => (s === 5 && i === 1 ? 'danger' : 'success');
  const to = (i: number): Point[] => [FRONT, [FRONT[0], 170], [CX - 120, 170], [CX - 120, CY[i]!], [CX - 55, CY[i]!]];

  return (
    <>
      <SceneTitle sub="each message goes to exactly one consumer">Competing consumers</SceneTitle>

      <NetNode kind="server" x={PROD[0]} y={PROD[1]} size={90} label="producer" sub="30 msg/s" tone="info" show={main} />
      <Queue items={items} x={QX} y={QY} slot={SLOT} capacity={5} label="one queue" show={main} />
      {CY.map((y, i) => (
        <NetNode key={`c${i}`} kind="function" x={CX} y={y} size={84} tone={cTone(i)} show={main && i < consumers} delay={s === 1 && i > 0 ? 0.2 * i : 0} />
      ))}
      {CY.map((y, i) => (
        <Label key={`cl${i}`} x={CX + 55} y={y - 14} anchor="start" size="sm" weight={650} show={main && i < consumers} delay={s === 1 && i > 0 ? 0.2 * i : 0}>
          {`C${i + 1}`}
        </Label>
      ))}
      {CY.map((y, i) => (
        <Label key={`cs${i}`} x={CX + 55} y={y + 16} anchor="start" size="xs" mono tone={cTone(i) === 'danger' ? 'danger' : 'faint'} show={main && i < consumers} delay={s === 1 && i > 0 ? 0.2 * i : 0}>
          {s === 5 && i === 1 ? 'crashed' : '10 msg/s'}
        </Label>
      ))}

      <Label x={500} y={640} size="sm" tone="danger" wrap={860} show={s === 0} delay={0.6}>
        30 in, 10 out every second: the backlog grows by 20 each second
      </Label>

      {/* step 1: three consumers share the queue */}
      {s === 1 && [0, 1, 2].map((i) => <Travel key={`t1-${i}`} path={to(i)} label={`m${i + 1}`} size="xs" tone="warning" absorb delay={0.8 + i * 0.45} duration={1.4} />)}
      <Counter x={500} y={630} value={s >= 2 && s <= 4 ? 30 : 10} size="lg" tone={s >= 2 ? 'success' : 'muted'} format={(v) => `${Math.round(v)} msg/s processed`} show={s >= 1 && s <= 4} delay={s === 2 ? 0.3 : 0} />
      <Label x={500} y={690} size="sm" tone="success" show={s === 2} delay={1}>
        3 × 10 = 30: the backlog stops growing
      </Label>

      {/* steps 3-4: a taken message is hidden from the others */}
      {s === 3 && <Travel key="m4" path={to(1)} label="m4" size="xs" tone="warning" until={0.35} delay={0.4} duration={1.4} />}
      {s === 4 && <Travel key="m4b" path={to(1)} label="m4" size="xs" tone="warning" absorb delay={0} duration={1.2} />}
      <Label x={QX} y={QY + 100} anchor="start" size="sm" tone="muted" show={s === 4} delay={1.2}>
        m4 hidden from C1 and C3 until C2 acks
      </Label>

      {/* step 5: crash before ack, the message comes back */}
      {s === 5 && <Travel key="m4c" path={to(2)} label="m4" size="xs" tone="warning" absorb delay={2} duration={1.4} />}
      <Label x={500} y={640} size="sm" tone="danger" wrap={860} show={s === 5} delay={0.4}>
        C2 died before acking: after a timeout m4 is visible again
      </Label>
      <Label x={500} y={695} size="sm" tone="warning" wrap={860} show={s === 5} delay={2.8}>
        C3 picks it up: m4 may now run twice
      </Label>

      <Table
        x={60}
        y={170}
        columns={['competing consumers', 'so']}
        colW={[440, 440]}
        rowH={66}
        rows={[
          ['each message to one consumer', 'add consumers, add throughput'],
          ['taken message hidden until ack', 'a crash makes it reappear'],
          ['any consumer may take any message', 'keep consumers stateless'],
          ['work finishes in any order', 'no global ordering'],
        ]}
        highlightRows={{ 0: 'success', 3: 'warning' }}
        show={s === 6}
      />
      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        To scale a queue, run more consumers on it: each message goes to exactly one of them, a crashed consumer&apos;s message returns for another, and you trade away strict ordering.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Share the queue',
  steps: [
    { caption: 'A producer adds 30 messages a second, but one consumer handles only 10 (illustrative rates). The **backlog**, the messages waiting, grows by 20 every second.', duration: 9500 },
    { caption: 'Start two more consumers on the **same queue**. They are **competing consumers**: each pulls the next message from the front, so m1 goes to C1, m2 to C2, m3 to C3.', duration: 11000 },
    { caption: 'Three consumers at 10 each handle 30 a second, matching the producer. **Adding consumers adds throughput**, with no change to the producer.', duration: 9500 },
    {
      caption: 'C2 takes m4 from the front of the queue.',
      duration: 7000,
      checkpoint: {
        prompt: 'C2 has taken m4. Do C1 and C3 also receive m4?',
        options: ['Yes, every consumer gets a copy', 'No, only C2 handles it', 'Only if they ask at the same moment'],
        answer: 1,
        explanation: 'In a queue each message goes to exactly one consumer. That is what lets three consumers split the work instead of repeating it.',
      },
    },
    { caption: 'Only C2 handles m4. While C2 works, the queue **hides** m4 from the others; when C2 acknowledges it, m4 is deleted. C1 and C3 move on to m5 and m6.', duration: 11000 },
    { caption: 'C2 crashes before acknowledging m4. After a timeout the queue makes m4 visible again and C3 takes it. Nothing is lost, but if C2 had already done the work, m4 now runs **twice**.', duration: 12500 },
    { caption: 'So: each message goes to one consumer, a crash makes a message reappear, any consumer may get any message so consumers keep no local state, and messages finish in no particular order.', duration: 11500 },
    { caption: 'The interview answer: scale a queue by adding competing consumers. Each message goes to exactly one of them; unacknowledged messages come back for another consumer; strict ordering is lost.', duration: 10500 },
  ],
  Scene,
});
