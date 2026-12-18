'use client';
import { Box, Label, NetNode, Queue, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type QueueItem, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source database ink · target copy info · full reload (bulk copy) danger
 *   change events: insert success · update accent · delete warning
 */

const SRC: Point = [110, 300];
const TGT: Point = [890, 300];
const QX = 252;
const QY = 300;
const SLOT = 120;
const qSlotX = (i: number) => QX + 8 + i * SLOT + SLOT / 2;

const BASE = [
  ['1', 'Asha', 'Pune'],
  ['2', 'Ben', 'London'],
  ['3', 'Chen', 'Pune'],
];
const CHANGED = [
  ['1', 'Asha', 'Pune'],
  ['2', 'Ben', 'Paris'],
  ['4', 'Dana', 'Austin'],
];
const ROME = [CHANGED[0]!, ['2', 'Ben', 'Rome'], CHANGED[2]!];

const EVENTS: QueueItem[] = [
  { id: 'e1', label: 'ins 4', tone: 'success' },
  { id: 'e2', label: 'upd 2', tone: 'accent' },
  { id: 'e3', label: 'del 3', tone: 'warning' },
];
const ORDERED: QueueItem[] = [
  { id: 'o1', label: 'Paris', tone: 'accent' },
  { id: 'o2', label: 'Rome', tone: 'accent' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;

  const srcRows = s <= 1 ? BASE : s <= 3 ? [BASE[0]!, CHANGED[1]!, BASE[2]!, CHANGED[2]!] : ROME;
  const srcHl: Record<number, Tone> = s === 2 || s === 3 ? { 1: 'accent', 2: 'warning', 3: 'success' } : s === 4 ? { 1: 'accent' } : {};
  const tgtRows = s <= 2 ? BASE : s === 3 ? CHANGED : ROME;
  const queue = s === 2 ? EVENTS : s === 4 ? ORDERED : [];

  return (
    <>
      <SceneTitle sub="send the changes, in order, not the whole table">Change data capture</SceneTitle>

      <NetNode kind="db" x={SRC[0]} y={SRC[1]} size={84} label="source DB" show={main} />
      <NetNode kind="db" x={TGT[0]} y={TGT[1]} size={84} label="warehouse copy" tone="info" show={main} glow={s === 3} />

      {/* full reload: the whole table, every time */}
      {s === 1 &&
        [0, 1].map((i) => (
          <Travel key={`bulk${i}`} path={[[SRC[0] + 50, 190], [TGT[0] - 50, 190]]} label="all 1,000,000 rows" tone="danger" w={300} absorb delay={i * 1.6} duration={1.8} />
        ))}
      <Label x={500} y={245} size="sm" tone="danger" show={s === 1} delay={0.6}>
        every hour, to pick up 3 changes
      </Label>

      {/* the change log */}
      <Queue items={queue} x={QX} y={QY} slot={SLOT} capacity={4} label={s === 4 ? 'change log: two updates to id 2' : 'change log, in commit order'} show={s >= 2 && s <= 4} />
      {s === 3 &&
        EVENTS.map((e, i) => (
          <Travel key={e.id} path={[[qSlotX(i), QY], [qSlotX(i), QY + 70], [TGT[0] - 60, QY + 70], [TGT[0] - 60, QY]]} label={e.label} tone={e.tone} absorb delay={i * 0.6} duration={1.3} />
        ))}
      {s === 4 &&
        ORDERED.map((e, i) => (
          <Travel key={e.id} path={[[qSlotX(i), QY + 50], [qSlotX(i), QY + 90], [TGT[0] - 60, QY + 90], [TGT[0] - 60, QY]]} label={`${i + 1}. ${e.label}`} tone="accent" absorb delay={0.6 + i * 0.9} duration={1.3} />
        ))}

      <Table x={40} y={460} label="source customers" columns={['id', 'name', 'city']} colW={[60, 100, 130]} rowH={44} rows={srcRows} rowKeys={srcRows.map((r) => r[0]!)} highlightRows={srcHl} dimRows={s === 2 || s === 3 ? [2] : []} show={main} />
      <Label x={355} y={460 + 44 * 3.5} size="sm" tone="warning" show={s === 2 || s === 3} delay={0.4}>
        deleted
      </Label>
      <Table x={630} y={460} label="target customers" columns={['id', 'name', 'city']} colW={[60, 100, 130]} rowH={44} rows={tgtRows} rowKeys={tgtRows.map((r) => r[0]!)} highlightRows={s === 3 ? { 1: 'accent', 2: 'success' } : s === 4 ? { 1: 'accent' } : {}} show={main} delay={s === 3 ? 2 : s === 4 ? 2.6 : 0} />

      {/* trade-offs */}
      <Table
        x={40}
        y={200}
        columns={['', 'full reload', 'CDC']}
        colW={[260, 330, 330]}
        rowH={68}
        rows={[
          ['moves', 'every row, every time', 'only the changes'],
          ['source load', 'a full scan', 'light'],
          ['freshness', 'last reload', 'seconds to minutes'],
          ['each change kept', 'no, latest only', 'yes, deletes too'],
          ['running it', 'simple', 'more parts + snapshot'],
        ]}
        highlightCols={{ 2: 'info' }}
        show={s === 5}
      />

      <Box x={500} y={420} w={860} h={120} label="CDC = every insert, update, delete as an ordered event" sub="start from one snapshot, then apply the changes in order" labelSize="md" tone="info" fill="soft" show={s === 6} />
    </>
  );
}

export default defineChapter({
  title: 'Send the changes, not the table',
  steps: [
    { caption: 'A production database holds `customers`. The warehouse keeps a copy for analysis. The question: how do we keep the copy in sync?', duration: 8000 },
    { caption: 'A **full reload** copies the whole table again, say every hour. With a million rows (illustrative) and three changes, that is a million rows moved to pick up three, plus a heavy scan on the production database.', duration: 11000 },
    { caption: '**Change data capture** (CDC) records each change as a small event, in the order it was committed: insert Dana, update Ben\'s city, delete Chen. Only three events go into the **change log**.', duration: 11000 },
    { caption: 'The target applies the events one by one, in order: add row 4, set row 2 to Paris, remove row 3. The copy now matches the source.', duration: 10000 },
    {
      caption: 'Order matters. Ben\'s city is changed to Paris, then to Rome. Applied in log order, the copy ends with **Rome**, the same as the source. Swapping them would leave Paris: a wrong copy.',
      duration: 11500,
      checkpoint: {
        prompt: 'The log holds two updates to id 2: city = Paris, then city = Rome. Applied in order, what city does the target end with?',
        options: ['Paris', 'Rome', 'London'],
        answer: 1,
        explanation: 'The later change wins when events are applied in commit order. That is why CDC delivers an ordered log.',
      },
    },
    { caption: 'The trade-off. CDC moves far less, loads the source lightly, keeps the copy fresh and sees every change, deletes included. It costs more moving parts, and it needs one full **snapshot** first, then the changes after it.', duration: 12500 },
    { caption: 'The interview answer: CDC captures every insert, update and delete as an ordered event and applies them to the target. It starts from one snapshot and then replays the changes in order.', duration: 9000 },
  ],
  Scene,
});
