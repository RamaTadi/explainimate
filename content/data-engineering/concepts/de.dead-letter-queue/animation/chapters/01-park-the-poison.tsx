'use client';
import { Arrow, Box, Cells, Counter, Label, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   main queue ink · the consumer info · the poison message and failures danger
 *   messages stuck behind it warning · the dead-letter queue accent · processed / replayed success
 */

const QX = 110;
const QY = 300;
const CONS = { x: 800, y: 300, w: 200, h: 90 };
const DX = 640;
const DY = 590;
const front = cellX(QX, 0);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s <= 6;
  const main = c.pick<string[]>({
    0: ['m5', 'm6', 'm7', 'm8', 'm9'],
    1: ['m7', 'm8', 'm9', 'm10'],
    3: ['m7', 'm8', 'm9', 'm10', 'm11', 'm12'],
    4: ['m8', 'm9', 'm10', 'm11', 'm12'],
    5: ['m11', 'm12'],
    6: ['m11', 'm12', 'm7'],
  });
  const dlq = s === 4 || s === 5 ? ['m7'] : [];
  const hl: Record<number, Tone> = {};
  main.forEach((m, i) => {
    if (m === 'm7' && s >= 2 && s <= 3) hl[i] = 'danger';
    else if (m === 'm7' && s === 6) hl[i] = 'success';
    else if (s === 3 && i > 0) hl[i] = 'warning';
  });
  const failed = c.pick({ 0: 0, 2: 1, 3: 3, 4: 0 });
  const processed = c.pick({ 0: 0, 1: 2, 5: 5 });

  return (
    <>
      <SceneTitle sub="one bad message must not stop the line">Dead-letter queues</SceneTitle>

      <Cells values={main} keys={main} x={QX} y={QY} indices={false} highlight={hl} label="main queue" show={flow} />
      <Arrow from={[600, QY]} to={[CONS.x - CONS.w / 2 - 6, QY]} tone="muted" show={flow} />
      <Box x={CONS.x} y={CONS.y} w={CONS.w} h={CONS.h} label="consumer" tone="info" fill="soft" show={flow} glow={s === 3} glowTone="danger" />
      <Counter x={CONS.x} y={170} value={processed} size="lg" tone="success" label="PROCESSED" show={flow} delay={s === 1 ? 2.2 : s === 5 ? 3 : 0} />

      {/* step 1: two good messages */}
      {s === 1 &&
        ['m5', 'm6'].map((m, i) => (
          <Travel key={`ok-${m}`} path={[[front, QY - 46], [front, QY - 70], [CONS.x - 60, QY - 70], [CONS.x - 60, QY - 46]]} label={m} size="xs" tone="success" absorb delay={0.3 + i * 1} duration={1.1} />
        ))}

      {/* steps 2-3: m7 fails again and again */}
      {[0, 1, 2].map((i) => (
        <Box
          key={`try-${i}`}
          x={CONS.x - 60 + i * 60}
          y={410}
          w={48}
          h={44}
          label={String(i + 1)}
          mono
          labelSize="sm"
          tone="danger"
          fill="soft"
          show={flow && failed > i}
          delay={s === 3 ? 0.5 + (i - 1) * 1.2 : 0.6}
        />
      ))}
      <Label x={CONS.x} y={462} size="xs" tone="danger" show={flow && failed > 0} delay={0.6}>
        failed attempts
      </Label>
      <Label x={CONS.x} y={515} size="xs" tone="danger" mono show={s === 2} delay={0.9}>
        {'"amount": "abc"'}
      </Label>
      <Label x={350} y={400} size="sm" tone="warning" wrap={480} show={s === 3} delay={2.6}>
        everything behind m7 is stuck
      </Label>

      {/* step 4: park it in the DLQ */}
      <Cells values={dlq} keys={dlq} x={DX} y={DY} indices={false} highlight={{ 0: 'danger' }} label="dead-letter queue" show={flow && s >= 4} delay={s === 4 ? 1.4 : 0} />
      <Box x={DX + 200} y={DY} w={200} h={60} tone="accent" fill="none" dashed label="+ error, time" labelSize="xs" show={s === 4 || s === 5} delay={s === 4 ? 1.8 : 0} />
      {s === 4 && <Travel key="to-dlq" path={[[front, QY + 40], [front, DY], [cellX(DX, 0), DY]]} label="m7" size="xs" tone="danger" absorb delay={0.2} duration={1.3} />}

      {/* step 5: the main flow moves again */}
      {s === 5 &&
        ['m8', 'm9', 'm10'].map((m, i) => (
          <Travel key={`ok2-${m}`} path={[[front, QY - 46], [front, QY - 70], [CONS.x - 60, QY - 70], [CONS.x - 60, QY - 46]]} label={m} size="xs" tone="success" absorb delay={0.3 + i * 0.9} duration={1} />
        ))}

      {/* step 6: alert, fix, replay */}
      <Box x={260} y={DY} w={300} h={64} label="alert: 1 message in DLQ" labelSize="xs" tone="danger" fill="soft" show={s === 6} delay={0.2} />
      <Label x={260} y={DY + 62} size="xs" tone="muted" show={s === 6} delay={0.9}>
        a person fixes the cause
      </Label>
      {s === 6 && <Travel key="redrive" path={[[cellX(DX, 0), DY], [cellX(DX, 0), QY + 80], [cellX(QX, 2), QY + 80], [cellX(QX, 2), QY + 40]]} label="m7" size="xs" tone="success" absorb delay={1.4} duration={1.5} />}
      <Label x={cellX(DX, 0) + 90} y={DY - 100} size="sm" tone="success" show={s === 6} delay={1.4}>
        replay
      </Label>

      <Table
        x={60}
        y={180}
        columns={['rule', 'why']}
        colW={[400, 480]}
        rowH={62}
        rows={[
          ['retry a few times first', 'short-lived errors pass'],
          ['then move to the DLQ', 'the line keeps moving'],
          ['store the error with it', 'the cause is easy to find'],
          ['alert on the DLQ', 'someone looks quickly'],
          ['fix, then replay', 'nothing is lost'],
        ]}
        highlightRows={{ 1: 'accent' }}
        show={s === 7}
      />
      <Label x={500} y={630} size="sm" tone="muted" wrap={860} show={s === 7} delay={0.5}>
        Trade-off: a parked message is now out of order with later messages for the same key.
      </Label>
      <Label x={500} y={360} size="md" wrap={840} show={s === 8} delay={0.2}>
        A poison message fails every time. After a few retries, park it in a dead-letter queue with its error, keep the line moving, alert, fix and replay.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Park the poison message',
  steps: [
    { caption: 'A consumer reads messages from the front of a queue, one after another.', duration: 6000 },
    { caption: 'm5 and m6 are fine: the consumer processes them and moves on.', duration: 7000 },
    { caption: 'm7 has `"amount": "abc"`: text where a number should be. Processing fails. The consumer retries, as it should for a short-lived error.', duration: 9500 },
    { caption: 'Attempts 2 and 3 fail too, because the data itself is broken. A message that fails every time is a **poison message**. Meanwhile new messages pile up behind it: **head-of-line blocking**.', duration: 12000 },
    {
      caption: 'The consumer moves m7 to a **dead-letter queue** (DLQ): a side queue for messages that could not be processed. The error and the time go with it.',
      duration: 10000,
      checkpoint: {
        prompt: 'm7 has failed 3 times with the same data error, and messages are piling up. What should the consumer do now?',
        options: ['Keep retrying until it works', 'Drop m7 and say nothing', 'Move m7 to a side queue with its error, then continue'],
        answer: 2,
        explanation: 'Retrying bad data never succeeds, and dropping it loses data silently. Parking it in a dead-letter queue keeps the line moving and keeps m7 for later.',
      },
    },
    { caption: 'With m7 out of the way, m8, m9 and m10 flow through. The main line is moving again, and nothing was silently lost.', duration: 8500 },
    { caption: 'A DLQ only helps if someone looks at it. An **alert** fires, a person fixes the cause, then m7 is **replayed**: sent back into the main queue, often called a redrive.', duration: 11000 },
    { caption: 'The rules: retry a few times first, then dead-letter; store the error; alert; fix and replay. One trade-off: skipping m7 changes the order of messages for the same key.', duration: 11000 },
    { caption: 'The interview answer: a poison message fails every time and blocks everything behind it. After a few retries, move it to a dead-letter queue with its error, alert, fix the cause and replay it.', duration: 10000 },
  ],
  Scene,
});
