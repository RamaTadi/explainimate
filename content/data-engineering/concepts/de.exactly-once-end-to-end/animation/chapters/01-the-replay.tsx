'use client';
import { Box, Cells, CodeBlock, Counter, Label, Pointer, SceneTitle, Swimlane, Table, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   topic and consumer ink · committed offset info · events in flight warning
 *   append-only sink and duplicates danger · idempotent sink success · crash danger
 */

const PAY = [
  { id: 'p1', amount: 10 },
  { id: 'p2', amount: 25 },
  { id: 'p3', amount: 40 },
];
const TX = 70;
const TY = 200;
const CONSUMER: [number, number] = [760, 200];
const LANE_Y = 330;
const LEFT = { x: 40, cx: 260 };
const RIGHT = { x: 520, cx: 740 };

const IDEMPOTENT = `INSERT INTO payments (payment_id, amount)
VALUES (:id, :amount)
ON CONFLICT (payment_id) DO NOTHING;`;
const UNSTABLE = `# a new id on every replay: duplicates slip in
row_id = uuid4()`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s <= 3;
  const written = s >= 1;
  const replayed = s >= 3;

  const firstRows = written ? PAY.map((p) => [p.id, String(p.amount)]) : [];
  const appendRows = replayed ? [...firstRows, ['p2', '25'], ['p3', '40']] : firstRows;
  const appendTotal = written ? (replayed ? 140 : 75) : 0;

  return (
    <>
      <SceneTitle sub="delivery repeats; the result must not">Effectively once</SceneTitle>

      {/* topic and consumer */}
      <Cells values={PAY.map((p) => p.id)} x={TX} y={TY} indices={false} label="payments topic" show={flow} />
      <Label x={330} y={TY} anchor="start" size="xs" mono tone="faint" show={flow}>
        amounts 10, 25, 40
      </Label>
      <Pointer x={cellX(TX, 1)} y={TY + 40} label="committed" tone="info" show={flow && s >= 1} delay={s === 1 ? 1.6 : 0} />
      <Box x={CONSUMER[0]} y={CONSUMER[1]} w={200} h={70} label={s === 2 ? 'crash' : 'consumer'} tone={s === 2 ? 'danger' : 'ink'} fill={s === 2 ? 'soft' : 'surface'} glow={s === 2} glowTone="danger" show={flow} />
      <Label x={600} y={280} size="sm" tone="muted" show={s === 0} delay={0.6}>
        commits its offset every few messages
      </Label>

      {/* the two sinks */}
      <Swimlane x={LEFT.x} y={LANE_Y} w={440} h={400} tone="danger" title="append-only sink" sub="INSERT every message" show={flow} />
      <Swimlane x={RIGHT.x} y={LANE_Y} w={440} h={400} tone="success" title="idempotent sink" sub="insert if payment_id is new" show={flow} delay={0.1} />

      {/* first pass: p1, p2, p3 */}
      {s === 1 &&
        PAY.map((p, i) =>
          [LEFT.cx, RIGHT.cx].map((tx) => (
            <Travel key={`w${p.id}-${tx}`} path={[[CONSUMER[0], CONSUMER[1] + 35], [CONSUMER[0], 312], [tx, 312], [tx, 420]]} label={p.id} size="xs" tone="warning" absorb delay={0.2 + i * 0.5} duration={1.2} />
          )),
        )}
      {/* replay: p2, p3 again */}
      {s === 3 &&
        PAY.slice(1).map((p, i) =>
          [LEFT.cx, RIGHT.cx].map((tx) => (
            <Travel key={`r${p.id}-${tx}`} path={[[CONSUMER[0], CONSUMER[1] + 35], [CONSUMER[0], 312], [tx, 312], [tx, 420]]} label={p.id} size="xs" tone="warning" absorb delay={0.4 + i * 0.6} duration={1.2} />
          )),
        )}

      <Table
        x={LEFT.x + 40}
        y={420}
        columns={['payment_id', 'amount']}
        colW={[200, 160]}
        rowH={38}
        rows={appendRows}
        rowKeys={appendRows.map((_, i) => `a${i}`)}
        highlightRows={replayed ? { 3: 'danger', 4: 'danger' } : {}}
        show={flow}
        delay={s === 1 ? 1.6 : s === 3 ? 1.8 : 0}
      />
      <Table
        x={RIGHT.x + 40}
        y={420}
        columns={['payment_id', 'amount']}
        colW={[200, 160]}
        rowH={38}
        rows={firstRows}
        rowKeys={firstRows.map((r) => r[0]!)}
        highlightRows={replayed ? { 1: 'success', 2: 'success' } : {}}
        show={flow}
        delay={s === 1 ? 1.6 : s === 3 ? 1.8 : 0}
      />
      <Label x={RIGHT.cx} y={630} size="xs" tone="success" show={s === 3} delay={2.2}>
        p2, p3 already there: skipped
      </Label>
      <Counter x={LEFT.cx} y={675} value={appendTotal} label="total" size="lg" tone={replayed ? 'danger' : 'ink'} show={flow} delay={s === 3 ? 2.2 : 1.8} />
      <Counter x={RIGHT.cx} y={675} value={written ? 75 : 0} label="total" size="lg" tone={replayed ? 'success' : 'ink'} show={flow} delay={1.8} />

      <Label x={600} y={280} size="sm" tone="danger" weight={650} show={s === 2} delay={0.4}>
        p2 and p3 were written, but the offset was not committed
      </Label>
      <Label x={600} y={280} size="sm" tone="info" weight={650} show={s === 3}>
        restart from the committed offset: p2 and p3 again
      </Label>

      {/* step 4: the keyed write, and a stable id */}
      <CodeBlock x={60} y={170} w={880} code={IDEMPOTENT} lang="sql" highlight={[3]} highlightTone="success" title="idempotent write" show={s === 4} />
      <Label x={500} y={400} size="sm" tone="muted" wrap={860} show={s === 4} delay={0.8}>
        payment_id is the primary key; an upsert works the same way
      </Label>
      <CodeBlock x={60} y={460} w={880} code={UNSTABLE} highlight={[2]} highlightTone="danger" show={s === 4} delay={1.6} />
      <Label x={500} y={640} size="sm" tone="danger" wrap={860} show={s === 4} delay={2.2}>
        the id must come from the event, created once by the source
      </Label>

      {/* step 5: offset stored with the output */}
      <Box x={500} y={300} w={640} h={200} tone="success" fill="soft" dashed show={s === 5}>
        <Label y={-70} size="sm" tone="success" weight={650}>
          one database transaction
        </Label>
      </Box>
      <Box x={340} y={320} w={260} h={80} label="rows p2, p3" mono labelSize="sm" tone="ink" show={s === 5} delay={0.4} />
      <Box x={660} y={320} w={260} h={80} label="offset = 3" mono labelSize="sm" tone="info" show={s === 5} delay={0.8} />
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 5} delay={1.4}>
        both saved or neither; on restart, read the offset from the sink
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 5} delay={2}>
        needs a sink with transactions; the keyed write works almost anywhere
      </Label>

      {/* step 6: the two ways */}
      <Table
        x={60}
        y={200}
        columns={['way', 'how', 'needs']}
        colW={[250, 340, 290]}
        rowH={70}
        rows={[
          ['idempotent sink', 'insert-if-new by id', 'a stable event id'],
          ['offset in the sink', 'one transaction', 'a transactional sink'],
        ]}
        highlightRows={{ 0: 'success', 1: 'info' }}
        show={s >= 6}
      />
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s >= 6} delay={0.6}>
        at-least-once delivery + one of these = effectively once
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The replay',
  steps: [
    { caption: 'A consumer reads payments p1, p2 and p3 (amounts 10, 25, 40) and writes each to a database. It commits its offset only every few messages. Two sinks: one **appends** every message, one inserts only if the `payment_id` is new.', duration: 11500 },
    { caption: 'It processes p1, p2 and p3. Both sinks now hold three rows, total 75. The last commit happened after p1, so the committed offset still points at p2.', duration: 9500 },
    { caption: 'The consumer **crashes** before its next commit. p2 and p3 are already in the database, but Kafka does not know that.', duration: 8000 },
    {
      caption: 'On restart it resumes from the committed offset, so p2 and p3 arrive **again**: at-least-once at work. The append sink adds them twice and its total jumps to 140. The idempotent sink finds both ids present and skips them: still **75**.',
      duration: 13000,
      checkpoint: {
        prompt: 'p2 and p3 are replayed. What total does each sink show?',
        options: ['Both 75', 'Append 140, idempotent 75', 'Both 140'],
        answer: 1,
        explanation: 'The append sink inserts the copies (75 + 25 + 40 = 140). The idempotent sink keys on payment_id, so the copies change nothing.',
      },
    },
    { caption: 'The keyed write: `payment_id` is the primary key and `ON CONFLICT DO NOTHING` skips a repeat; an upsert works the same way. The id must come from the event itself; one generated during processing differs on each replay.', duration: 12500 },
    { caption: 'The other way: save the results **and** the offset in one database transaction, so both land or neither does. On restart, the consumer reads its offset from the sink and never re-applies a saved message.', duration: 11500 },
    { caption: 'The interview answer: I assume at-least-once delivery and make the sink idempotent, keyed by a stable event id, or store the offset in the same transaction as the output. Duplicates may arrive; they never change the result.', duration: 11500 },
  ],
  Scene,
});
