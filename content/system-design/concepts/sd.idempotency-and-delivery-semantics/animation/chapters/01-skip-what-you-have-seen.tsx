'use client';
import { Box, CodeBlock, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   queue ink · consumer code accent (current line) · message in flight warning
 *   duplicate effect danger · processed-ids table and a skipped repeat success · ack info
 */

const CODE = `def handle(msg):
    with db:  # one transaction
        if not seen(msg.id):
            add_points(msg.user, 10)
            mark_seen(msg.id)
    queue.ack(msg)`;
const QUEUE: Point = [850, 200];
const IN: Point = [640, 200];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;
  const total = c.pick({ 0: '20', 1: '0', 2: '10' });
  const ids: string[][] = s >= 2 ? [['m7']] : [];

  return (
    <>
      <SceneTitle sub="remember ids, skip repeats">Idempotent consumer</SceneTitle>

      <NetNode kind="queue" x={QUEUE[0]} y={QUEUE[1]} size={72} label="queue" tone="ink" show={main} />
      {s === 0 && [0, 1].map((k) => <Travel key={`dup${k}`} path={[[QUEUE[0] - 48, QUEUE[1]], IN]} label="m7 +10" size="xs" tone="warning" absorb delay={0.3 + k * 1.4} duration={1} />)}
      {(s === 2 || s === 3) && <Travel key={`m7-${s}`} path={[[QUEUE[0] - 48, QUEUE[1]], IN]} label="m7 +10" size="xs" tone="warning" absorb delay={0.2} duration={1} />}
      {(s === 2 || s === 4) && <Travel key={`ack${s}`} path={[IN, [QUEUE[0] - 48, QUEUE[1] + 30]]} label="ack" size="xs" tone="info" absorb delay={2.6} duration={1} />}

      <Box x={150} y={300} w={220} h={90} label="naive consumer" sub="adds on every delivery" labelSize="sm" tone="danger" show={s === 0} />
      <Label x={500} y={560} size="sm" tone="danger" wrap={860} show={s === 0} delay={2.8}>
        one message, two deliveries: Ana gets 20 points instead of 10
      </Label>

      <CodeBlock
        x={40}
        y={290}
        w={600}
        code={CODE}
        highlight={c.pick({ 1: [], 2: [3, 4, 5], 3: [], 4: [3, 6] })}
        highlightTone={s === 4 ? 'success' : 'accent'}
        focus={s === 2 || s === 4}
        show={s >= 1 && main}
      />

      <Table x={680} y={340} columns={['user', 'points']} colW={[120, 150]} rowH={56} rows={[['ana', total]]} highlightRows={s === 0 ? { 0: 'danger' } : s === 4 ? { 0: 'success' } : {}} label="points" show={main} delay={s === 0 ? 2.4 : 0} />
      <Table x={680} y={500} columns={['processed id']} colW={[270]} rowH={56} rows={ids} highlightRows={s === 4 ? { 0: 'success' } : {}} label="processed ids" show={s >= 1 && main} delay={s === 2 ? 1.6 : 0} />

      <Label x={320} y={600} size="sm" tone="muted" wrap={560} show={s === 2} delay={1.8}>
        new id: add the points and record m7, then ack
      </Label>
      <Label x={320} y={600} size="sm" tone="success" weight={650} wrap={560} show={s === 4} delay={1.2}>
        m7 already recorded: skip the work, still ack
      </Label>

      {/* step 5: why one transaction */}
      <Label x={60} y={190} anchor="start" size="sm" tone="danger" weight={650} show={s === 5}>
        separate commits
      </Label>
      {[['add points', 'committed'], ['crash', ''], ['m7', 'never recorded'], ['redelivered', '+10 again']].map(([t, sb], i) => (
        <Box key={`bad${i}`} x={160 + i * 225} y={260} w={205} h={70} label={t} sub={sb || undefined} labelSize="sm" tone={i === 1 || i === 3 ? 'danger' : 'muted'} show={s === 5} delay={0.3 + i * 0.5} />
      ))}
      <Label x={60} y={400} anchor="start" size="sm" tone="success" weight={650} show={s === 5} delay={2.4}>
        one transaction
      </Label>
      {[['add + record', 'together'], ['crash', ''], ['both', 'undone'], ['redelivered', '+10 once']].map(([t, sb], i) => (
        <Box key={`good${i}`} x={160 + i * 225} y={470} w={205} h={70} label={t} sub={sb || undefined} labelSize="sm" tone={i === 1 ? 'danger' : 'success'} show={s === 5} delay={2.7 + i * 0.5} />
      ))}

      <Table
        x={60}
        y={170}
        columns={['detail', 'why']}
        colW={[420, 460]}
        rowH={66}
        rows={[
          ['a stable id per message', 'the producer sets it, retries keep it'],
          ['id column unique', 'two racing copies cannot both insert'],
          ['ack after commit, duplicates too', 'or the repeat comes back forever'],
          ['delete old ids later', 'only the redelivery window matters'],
        ]}
        highlightRows={{ 0: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        An idempotent consumer records each processed message id in the same transaction as its work, skips ids it has seen, and acks either way, turning at-least-once delivery into exactly-once effects.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Skip what you have seen',
  steps: [
    { caption: 'The queue delivers **at least once**, so message m7, "add 10 points for Ana", sometimes arrives twice. A naive consumer adds both times: Ana gets 20 points instead of 10.', duration: 11000 },
    { caption: 'Make the consumer **idempotent**: next to the points, it keeps a table of **processed message ids** in the same database. Every message carries a unique id set by the producer.', duration: 10500 },
    { caption: 'm7 arrives. Its id is not in the table, so inside **one transaction** the consumer adds 10 points and records `m7`. After the commit it acks.', duration: 11000 },
    {
      caption: 'The queue redelivers m7, for example because the first ack was lost.',
      duration: 7500,
      checkpoint: {
        prompt: 'm7 arrives again. What does handle() do?',
        options: ['Adds 10 more points', 'Finds m7 recorded, skips the work, and acks', 'Skips it and never acks'],
        answer: 1,
        explanation: 'seen(m7) is true, so the points are untouched. It still acks, otherwise the queue would keep redelivering m7.',
      },
    },
    { caption: '`seen(m7)` is true, so the work is **skipped** and Ana keeps 10 points. The consumer still **acks**, so the queue stops sending m7. The duplicate has no effect.', duration: 11000 },
    { caption: 'Why one transaction? With separate commits, a crash after adding the points but before recording m7 means the redelivery adds them again. In one transaction a crash undoes **both**, so the retry does both exactly once.', duration: 14000 },
    { caption: 'Details: the producer gives each message a stable id; make the id column unique so two racing copies cannot both insert; ack duplicates too; delete ids older than any possible redelivery.', duration: 12000 },
    { caption: 'The interview answer: deduplicate in the consumer. Record each message id in the same transaction as the work, skip ids already recorded, and ack either way. At-least-once delivery then gives exactly-once effects.', duration: 11500 },
  ],
  Scene,
});
