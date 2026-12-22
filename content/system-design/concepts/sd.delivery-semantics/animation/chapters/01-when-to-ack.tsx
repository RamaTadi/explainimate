'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   queue ink · consumer success · message in flight warning · ack info
 *   crash and lost message danger · duplicate warning · deduplication success
 */

type Ev = { label: string; sub?: string; tone: Tone };
const XS = [135, 315, 495, 675, 855];
const LANES: { title: string; sub: string; tone: Tone; evs: Ev[] }[] = [
  {
    title: 'at-most-once',
    sub: 'ack, then process',
    tone: 'danger',
    evs: [
      { label: 'get m7', tone: 'warning' },
      { label: 'ack', sub: 'm7 deleted', tone: 'info' },
      { label: 'crash', sub: 'mid-work', tone: 'danger' },
      { label: 'restart', sub: 'm7 is gone', tone: 'muted' },
      { label: 'LOST', sub: 'no invoice', tone: 'danger' },
    ],
  },
  {
    title: 'at-least-once',
    sub: 'process, then ack',
    tone: 'warning',
    evs: [
      { label: 'get m7', tone: 'warning' },
      { label: 'send', sub: 'invoice sent', tone: 'success' },
      { label: 'crash', sub: 'before ack', tone: 'danger' },
      { label: 'm7 again', sub: 'redelivered', tone: 'warning' },
      { label: 'TWICE', sub: 'two invoices', tone: 'warning' },
    ],
  },
  {
    title: 'exactly-once effect',
    sub: 'at-least-once + idempotent consumer',
    tone: 'success',
    evs: [
      { label: 'get m7', tone: 'warning' },
      { label: 'send', sub: 'note: m7 done', tone: 'success' },
      { label: 'crash', sub: 'before ack', tone: 'danger' },
      { label: 'm7 again', sub: 'seen: skip', tone: 'success' },
      { label: 'ONCE', sub: 'then ack', tone: 'success' },
    ],
  },
];
const LY = [140, 325, 510];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s >= 1 && s <= 4;
  const laneShown = (l: number) => lanes && (l === 0 || (l === 1 && s >= 2) || (l === 2 && s >= 4));
  const fresh = (l: number) => (l === 0 && s === 1) || (l === 1 && s === 2) || (l === 2 && s === 4);
  const evShown = (l: number, i: number) => laneShown(l) && (l !== 1 || s >= 3 || i <= 2);

  return (
    <>
      <SceneTitle sub="when you ack decides what a crash does">Delivery semantics</SceneTitle>

      {/* step 0: the normal path */}
      <NetNode kind="queue" x={200} y={360} size={100} label="queue" tone="ink" show={s === 0} />
      <NetNode kind="function" x={780} y={360} size={100} label="invoice worker" tone="success" show={s === 0} />
      {s === 0 && <Travel key="d0" path={[[255, 340], [725, 340]]} label="m7" size="xs" tone="warning" absorb delay={0.3} duration={1.2} />}
      {s === 0 && <Travel key="a0" path={[[725, 385], [255, 385]]} label="ack" size="xs" tone="info" absorb delay={2.2} duration={1.2} />}
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.6}>
        the queue deletes a message only after its ack; an unacked message is sent again after a timeout
      </Label>

      {/* steps 1-4: one lane per choice */}
      {LANES.map((ln, l) => (
        <Swimlane key={ln.title} x={40} y={LY[l]!} w={920} h={175} title={ln.title} sub={ln.sub} tone={ln.tone} active={fresh(l)} show={laneShown(l)} />
      ))}
      {LANES.map((ln, l) =>
        ln.evs.map((ev, i) => (
          <Box
            key={`${l}-${i}`}
            x={XS[i]!}
            y={LY[l]! + 122}
            w={150}
            h={66}
            label={ev.label}
            sub={ev.sub}
            labelSize="sm"
            tone={ev.tone}
            fill={i === 4 ? 'soft' : 'surface'}
            glow={i === 4 && fresh(l) && (l !== 1 || s === 3)}
            glowTone={ev.tone}
            show={evShown(l, i)}
            delay={fresh(l) || (l === 1 && s === 3 && i > 2) ? 0.3 + (l === 1 && s === 3 ? (i - 3) * 0.7 : i * 0.7) : 0}
          />
        )),
      )}
      {LANES.map((ln, l) =>
        [0, 1, 2, 3].map((i) => (
          <Arrow key={`a${l}-${i}`} from={[XS[i]! + 77, LY[l]! + 122]} to={[XS[i + 1]! - 77, LY[l]! + 122]} tone="faint" show={evShown(l, i + 1)} delay={fresh(l) || (l === 1 && s === 3 && i >= 2) ? 0.6 + (l === 1 && s === 3 ? (i - 2) * 0.7 : i * 0.7) : 0} />
        )),
      )}

      <Table
        x={60}
        y={170}
        columns={['semantics', 'ack', 'after a crash', 'good for']}
        colW={[290, 180, 210, 200]}
        rowH={66}
        rows={[
          ['at-most-once', 'before work', 'maybe lost', 'metrics'],
          ['at-least-once', 'after work', 'maybe twice', 'the default'],
          ['exactly-once effect', 'after work', 'counted once', 'payments'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'warning', 2: 'success' }}
        show={s === 5}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.6}>
        exactly-once delivery is not possible; exactly-once effect is built from retries plus deduplication
      </Label>
      <Label x={500} y={380} size="md" wrap={840} show={s === 6} delay={0.2}>
        Ack before processing and a crash loses the message: at-most-once. Ack after and a crash repeats it: at-least-once. Exactly-once is at-least-once plus an idempotent consumer.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'When to ack',
  steps: [
    { caption: 'A queue hands message m7, "send invoice 7", to a worker. When the worker is done it sends an **ack** (acknowledgement): "done, delete it". A message that is not acked within a timeout is delivered again.', duration: 12000 },
    { caption: '**At-most-once:** the worker acks as soon as it receives m7, then starts work, and crashes halfway. The queue already deleted m7, so the invoice is never sent. The message is **lost**, but it can never run twice.', duration: 13000 },
    {
      caption: '**At-least-once:** the worker sends the invoice first and acks after. This time it crashes after sending, but before the ack.',
      duration: 9500,
      checkpoint: {
        prompt: 'The invoice was sent, but the ack never reached the queue. What happens to m7?',
        options: ['Nothing: the work is done', 'It is redelivered and the invoice is sent again', 'It is lost'],
        answer: 1,
        explanation: 'The queue only knows a message is done when the ack arrives. No ack means it delivers m7 again after the timeout.',
      },
    },
    { caption: 'With no ack, the queue **redelivers** m7 and the restarted worker sends a second invoice. Nothing is ever lost, but **duplicates** happen.', duration: 10000 },
    { caption: 'A queue cannot deliver **exactly once**: after a lost ack it cannot know whether the work happened. So aim for exactly-once **effect**: deliver at least once, and make the worker **idempotent**. It notes "m7 done", so the repeat is skipped and then acked.', duration: 14500 },
    { caption: 'Choosing: at-most-once suits data you can afford to lose, like frequent metrics. At-least-once is the usual default. Add an idempotent consumer where a duplicate costs money.', duration: 11000 },
    { caption: 'The interview answer: ack before processing and a crash loses the message; ack after and a crash repeats it. Exactly-once delivery is not possible, so exactly-once effect is at-least-once delivery plus an idempotent consumer.', duration: 12000 },
  ],
  Scene,
});
