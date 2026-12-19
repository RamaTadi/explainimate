'use client';
import { Cells, Label, NetNode, SceneTitle, Table, Timeline, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   producer info · broker and its log ink · message in flight warning
 *   ack (the "got it" reply) muted · loss and duplicates danger · deduplication success
 *   consumer commit info · consumer processing success
 */

const PROD: [number, number] = [170, 290];
const BROKER: [number, number] = [830, 290];
const LOG_X = 640;
const LOG_Y = 500;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const net = s <= 2 || s === 5;

  const log = s === 2 ? ['41', '42', '42'] : ['41', '42'];
  const logKeys = s === 2 ? ['a', 'b', 'dup'] : ['a', 'b'];
  const logTone: Record<number, 'danger' | 'success'> = s === 2 ? { 2: 'danger' } : s === 5 ? { 1: 'success' } : {};

  return (
    <>
      <SceneTitle sub="when the reply is lost, the sender has to guess">Delivery semantics</SceneTitle>

      {/* producer and broker */}
      <NetNode kind="client" x={PROD[0]} y={PROD[1]} size={100} label="producer" tone="info" show={net} />
      <NetNode kind="server" x={BROKER[0]} y={BROKER[1]} size={100} label="Kafka broker" tone="ink" show={net} />
      <Cells values={log} keys={logKeys} x={LOG_X} y={LOG_Y} highlight={logTone} indices={false} label="partition log" show={net} delay={s === 0 ? 1.4 : s === 2 ? 1.4 : 0} />

      {/* step 0: the send and the lost ack */}
      <Travel key="send0" path={[[PROD[0] + 60, 270], [BROKER[0] - 60, 270]]} label="#42" tone="warning" absorb show={s === 0} delay={0.2} duration={1.2} />
      <Travel key="ack0" path={[[BROKER[0] - 60, 320], [PROD[0] + 60, 320]]} label="ack" tone="muted" until={0.5} show={s <= 1} delay={1.8} duration={1.4} />
      <Label x={500} y={370} size="sm" tone="danger" weight={650} show={s <= 1} delay={2.6}>
        lost on the network
      </Label>
      <Label x={PROD[0]} y={180} size="sm" tone="info" show={s === 0} delay={3.1}>
        did #42 arrive?
      </Label>

      {/* step 1: at-most-once, do not resend */}
      <Label x={PROD[0]} y={180} size="sm" tone="info" weight={650} show={s === 1}>
        choice A: don't resend
      </Label>
      <Label x={330} y={500} size="sm" tone="muted" wrap={520} show={s === 1} delay={0.6}>
        here #42 happened to arrive, so all is well
      </Label>
      <Label x={330} y={600} size="sm" tone="danger" wrap={520} show={s === 1} delay={1.4}>
        had #42 itself been lost, it is gone for good: at-most-once
      </Label>

      {/* step 2: at-least-once, resend */}
      <Label x={PROD[0]} y={180} size="sm" tone="info" weight={650} show={s === 2}>
        choice B: resend
      </Label>
      <Travel key="send2" path={[[PROD[0] + 60, 270], [BROKER[0] - 60, 270]]} label="#42" tone="warning" absorb show={s === 2} delay={0.2} duration={1.2} />
      <Label x={330} y={600} size="sm" tone="danger" wrap={520} show={s === 2} delay={1.8}>
        never lost, but now stored twice: at-least-once
      </Label>

      {/* steps 3-4: the same choice on the consumer side */}
      <Label x={60} y={175} anchor="start" size="sm" tone="muted" show={s === 3 || s === 4}>
        a consumer reads message 42, then crashes and restarts
      </Label>
      <Timeline
        x={60}
        y={240}
        w={880}
        labelW={240}
        laneH={80}
        domain={[0, 5]}
        lanes={[
          {
            id: 'amo',
            label: 'at-most-once',
            segments: [
              { start: 0, end: 1, label: 'read 42' },
              { start: 1, end: 2, tone: 'info', label: 'commit' },
              { start: 2, end: 2.7, tone: 'danger', label: 'crash' },
              { start: 3, end: 5, tone: 'danger', label: 'restart at 43' },
            ],
          },
        ]}
        show={s === 3 || s === 4}
      />
      <Label x={500} y={360} size="sm" tone="danger" wrap={860} show={s === 3 || s === 4} delay={1.2}>
        committed before processing: 42 is skipped, never processed
      </Label>
      <Timeline
        x={60}
        y={430}
        w={880}
        labelW={240}
        laneH={80}
        domain={[0, 5]}
        lanes={[
          {
            id: 'alo',
            label: 'at-least-once',
            segments: [
              { start: 0, end: 1, label: 'read 42' },
              { start: 1, end: 2, tone: 'success', label: 'process' },
              { start: 2, end: 2.7, tone: 'danger', label: 'crash' },
              { start: 3, end: 5, tone: 'warning', label: '42 again' },
            ],
          },
        ]}
        show={s === 4}
      />
      <Label x={500} y={550} size="sm" tone="warning" wrap={860} show={s === 4} delay={1.2}>
        processed before committing: 42 is processed twice
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 4} delay={2}>
        a restart resumes from the last committed offset
      </Label>

      {/* step 5: exactly-once = retry + deduplicate */}
      <Label x={PROD[0]} y={180} size="sm" tone="info" weight={650} show={s === 5}>
        resend, numbered
      </Label>
      <Travel key="send5" path={[[PROD[0] + 60, 270], [BROKER[0] - 60, 270]]} label="#42 seq 7" tone="warning" absorb show={s === 5} delay={0.2} duration={1.2} />
      <Label x={BROKER[0]} y={180} size="sm" tone="success" weight={650} show={s === 5} delay={1.4}>
        seq 7 already stored: drop
      </Label>
      <Label x={330} y={520} size="sm" tone="success" wrap={520} show={s === 5} delay={1.8}>
        retry, then make the copy harmless: still one #42
      </Label>
      <Label x={330} y={620} size="sm" tone="muted" wrap={520} show={s === 5} delay={2.6}>
        consumers: save output and offset together, in one transaction
      </Label>

      {/* steps 6-7: summary */}
      <Table
        x={60}
        y={180}
        columns={['semantics', 'lost?', 'duplicated?', 'how']}
        colW={[240, 130, 190, 320]}
        rowH={64}
        rows={[
          ['at-most-once', 'maybe', 'never', 'commit, then process'],
          ['at-least-once', 'never', 'maybe', 'process, then commit'],
          ['exactly-once', 'never', 'never', 'at-least-once + dedup'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'warning', 2: 'success' }}
        show={s >= 6}
      />
      <Label x={500} y={510} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.6}>
        most pipelines run at-least-once with consumers that tolerate duplicates
      </Label>
      <Label x={500} y={580} size="sm" tone="muted" wrap={860} show={s >= 6} delay={1}>
        exactly-once where a duplicate costs money, such as payments
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The lost ack',
  steps: [
    { caption: 'A producer sends order #42 to Kafka. The broker stores it and replies with an **ack**, a "got it" message, but the ack is lost on the network. The producer cannot tell a lost message from a lost reply.', duration: 11000 },
    { caption: 'Choice A: **don\'t resend**. Here #42 happened to arrive, but if the message itself had been lost, it would be gone for good. That is **at-most-once**: never duplicated, possibly lost.', duration: 10500 },
    {
      caption: 'Choice B: **resend** until an ack arrives. Nothing can be lost now, but in this case the broker already had #42, so the log holds it **twice**. That is **at-least-once**.',
      duration: 10500,
      checkpoint: {
        prompt: 'The broker stored #42 but the ack was lost. The producer resends. What does the log hold?',
        options: ['One #42: Kafka ignores repeats automatically', 'Two copies of #42', 'Nothing, the first write is rolled back'],
        answer: 1,
        explanation: 'The first send was stored; only the reply was lost. A plain resend writes a second copy, which is why at-least-once means duplicates are possible.',
      },
    },
    { caption: 'Consumers face the same choice about when to **commit** the offset, that is, save "done up to here". Commit first, then crash before processing: the restart resumes at 43, and 42 is **never processed**.', duration: 11500 },
    { caption: 'Process first, then crash before the commit: the restart resumes from the last committed offset, so 42 is **processed again**. Commit before processing gives at-most-once; after gives at-least-once.', duration: 11500 },
    { caption: '**Exactly-once** is at-least-once plus deduplication. The producer numbers each message, so the broker recognises the resent copy and drops it. Consumers save their output and offset together in one transaction.', duration: 12000 },
    { caption: 'Side by side: at-most-once may lose, at-least-once may duplicate, exactly-once retries and then removes the duplicate. Most pipelines run at-least-once with consumers that can handle a repeat.', duration: 10000 },
    { caption: 'The interview answer: at-most-once can lose but never duplicates; at-least-once never loses but can duplicate; exactly-once is at-least-once plus deduplication. On a consumer it is commit before or after processing.', duration: 11000 },
  ],
  Scene,
});
