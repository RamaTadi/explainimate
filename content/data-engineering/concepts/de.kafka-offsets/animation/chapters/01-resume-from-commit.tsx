'use client';
import { Cells, Label, NetNode, Pointer, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the partition ink · the consumer's in-memory position info · the committed offset success
 *   Kafka's stored offsets accent · commits in flight warning · the crash and duplicates danger
 */

const LX = 130;
const LY = 290;
const EVENTS = ['e0', 'e1', 'e2', 'e3', 'e4', 'e5', 'e6', 'e7'];
const CONS = { x: 900, y: 290 };
const PX = 190; // processed row
const PY = 660;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const live = s <= 5;
  const next = c.pick<number | undefined>({ 0: undefined, 1: 3, 3: 5, 4: undefined, 5: 5 });
  const committed = c.pick<number | undefined>({ 0: undefined, 2: 3 });
  const processed = c.pick<number[]>({ 0: [], 1: [0, 1, 2], 3: [0, 1, 2, 3, 4], 5: [0, 1, 2, 3, 4, 3, 4] });
  const dupHl: Record<number, Tone> = s === 5 ? { 3: 'warning', 4: 'warning', 5: 'danger', 6: 'danger' } : {};
  const crashed = s === 4;
  const readHl: Record<number, Tone> = {};
  if (s === 1) [0, 1, 2].forEach((i) => (readHl[i] = 'info'));
  if (s === 3) [3, 4].forEach((i) => (readHl[i] = 'info'));
  if (s === 5) [3, 4].forEach((i) => (readHl[i] = 'danger'));

  return (
    <>
      <SceneTitle sub="a consumer's place is just a number">Offsets</SceneTitle>

      <Cells values={EVENTS} x={LX} y={LY} label="partition 0" highlight={readHl} show={live} />
      <Label x={LX + 330} y={LY - 66} size="xs" tone="muted" anchor="start" show={s === 0} delay={0.6}>
        the numbers under the events are offsets
      </Label>
      <NetNode kind="server" x={CONS.x} y={CONS.y} size={60} label="consumer" sub={crashed ? 'crashed' : s === 5 ? 'restarted' : undefined} tone={crashed ? 'danger' : 'info'} show={live && s >= 1} />

      {/* the consumer's position (in memory) and the committed offset (in Kafka) */}
      <Pointer x={cellX(LX, next ?? 0)} y={LY - 44} dir="down" length={22} label="next" tone="info" show={live && next !== undefined} delay={s === 5 ? 1.6 : 0.3} />
      <Pointer x={cellX(LX, committed ?? 0)} y={LY + 66} dir="up" length={20} label="committed" tone="success" show={live && committed !== undefined} delay={s === 2 ? 1.4 : 0} />
      <Label x={CONS.x} y={CONS.y + 135} size="xs" tone="danger" wrap={180} show={crashed} delay={0.4}>
        its memory, and "next", are gone
      </Label>

      {/* Kafka stores committed offsets per group and partition */}
      <Table
        x={300}
        y={485}
        columns={['group', 'partition', 'next offset']}
        colW={[170, 170, 200]}
        rowH={50}
        rows={committed === undefined ? [] : [['billing', '0', String(committed)]]}
        highlightRows={s === 2 || s === 5 ? { 0: 'accent' } : {}}
        label="stored in Kafka"
        show={live && s >= 2}
      />
      {s === 2 && <Travel key="commit" path={[[CONS.x, CONS.y + 40], [CONS.x, 535], [845, 535]]} label="commit 3" size="xs" tone="warning" absorb delay={0.2} duration={1.1} />}
      {s === 5 && <Travel key="ask" path={[[845, 535], [CONS.x, 535], [CONS.x, CONS.y + 40]]} label="3" size="xs" tone="success" absorb delay={0.3} duration={1.1} />}

      {/* what has been processed */}
      <Cells values={processed} keys={processed.map((v, i) => `${v}-${i}`)} x={PX} y={PY} cell={50} indices={false} label="processed" highlight={dupHl} show={live && s >= 1} stagger={0.4} delay={s === 5 ? 2.2 : 0.3} />
      <Label x={PX + 7 * 56 + 30} y={PY} size="sm" tone="danger" anchor="start" show={s === 5} delay={3.4}>
        3 and 4 twice
      </Label>

      <Table
        x={60}
        y={200}
        columns={['commit…', 'a crash causes', 'use when']}
        colW={[280, 300, 300]}
        rowH={70}
        rows={[
          ['after processing', 'duplicates', 'usually'],
          ['before processing', 'skipped events', 'loss is fine'],
        ]}
        highlightRows={{ 0: 'success', 1: 'danger' }}
        show={s === 6}
      />
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        Commit after processing, and make processing safe to repeat (for example an upsert keyed on the event id).
      </Label>
      <Label x={500} y={360} size="md" wrap={840} show={s === 7} delay={0.2}>
        An offset is a position in a partition. Kafka stores each group's committed offset; a restart resumes there, so work after the last commit is redone.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Resume from the commit',
  steps: [
    { caption: 'A partition is an append-only log. Each event has a position number, its **offset**, counting from 0. Offsets only grow and are never reused.', duration: 8500 },
    { caption: 'A consumer reads offsets 0, 1 and 2. Kafka marks nothing as read. The consumer just remembers, in its own memory, "next I read offset 3".', duration: 9500 },
    { caption: 'Now it **commits**: it tells Kafka "next for me is 3". Kafka stores that number itself, per consumer group and partition. The committed value is the **next** offset to read, not the last one read.', duration: 12000 },
    { caption: 'The consumer reads 3 and 4. Its position is now 5, but it has not committed again, so Kafka still has 3.', duration: 8500 },
    { caption: 'The consumer **crashes**. Its memory, including "next is 5", is gone. Only the committed offset, stored in Kafka, survives.', duration: 8500 },
    {
      caption: 'On restart the consumer asks Kafka where to begin, gets **3**, and reads 3 and 4 again. Everything after the last commit is processed twice.',
      duration: 11500,
      checkpoint: {
        prompt: 'The consumer committed 3, then processed 3 and 4, then crashed. Where does it start after the restart?',
        options: ['At 5, after the last event it read', 'At 3, the committed offset', 'At 0, from the beginning'],
        answer: 1,
        explanation: 'Only the committed offset survives a crash. The consumer resumes at 3, so events 3 and 4 are processed again.',
      },
    },
    { caption: 'When to commit is a choice. After processing: a crash can cause duplicates, but nothing is skipped. Before processing: a crash can skip events, which is data loss.', duration: 10500 },
    { caption: 'The interview answer: an offset is an event\'s position in a partition. Consumers commit the next offset to read, and Kafka stores it per group. A restart resumes from there, so committing after processing gives duplicates, not loss.', duration: 11500 },
  ],
  Scene,
});
