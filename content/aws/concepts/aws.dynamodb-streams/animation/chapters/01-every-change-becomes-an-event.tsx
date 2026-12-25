'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app ink · table rows ink (changed row accent) · stream records info
 *   Lambda accent · downstream systems success · failures danger · records in flight warning
 */

const APP: Point = [120, 250];
const TBL_X = 280;
const TBL_Y = 170;
const ROW_H = 54;
const REC_Y = 530;
const REC_X = [155, 355, 555];
const FN: Point = [845, 520];
const EMAIL: Point = [850, 205];
const SEARCH: Point = [850, 315];

const RECORDS = [
  { id: 'r1', label: 'INSERT u1', sub: 'new: Asha', at: 2 },
  { id: 'r2', label: 'MODIFY u1', sub: 'free → pro', at: 3 },
  { id: 'r3', label: 'REMOVE u2', sub: 'old: Ben', at: 4 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 6;

  const rows: string[][] = [];
  const keys: string[] = [];
  if (s >= 0 && s <= 6) {
    rows.push(['u1', 'Asha', s >= 3 ? 'pro' : 'free']);
    keys.push('u1');
  }
  if (s <= 3) {
    rows.push(['u2', 'Ben', 'free']);
    keys.push('u2');
  }
  const changedRow = s === 0 || s === 2 ? 0 : s === 3 ? 0 : -1;

  const recTone = (i: number): Tone => (s === 6 && i < 2 ? 'danger' : s === 6 ? 'muted' : 'info');
  const streamOn = s >= 2 && diagram;

  return (
    <>
      <SceneTitle sub="every item change becomes an ordered record">DynamoDB Streams</SceneTitle>

      {/* the app and the table */}
      <NetNode kind="client" x={APP[0]} y={APP[1]} size={80} label="app" show={diagram} />
      <Arrow from={[APP[0] + 44, APP[1]]} to={[TBL_X - 8, APP[1]]} tone="faint" label="write" labelSize="xs" show={diagram} />
      <Table
        x={TBL_X}
        y={TBL_Y}
        columns={['userId', 'name', 'plan']}
        colW={[140, 150, 130]}
        rowH={ROW_H}
        rows={rows}
        rowKeys={keys}
        highlightRows={changedRow >= 0 ? { [changedRow]: 'accent' } : {}}
        label="users table"
        show={diagram}
      />

      {/* steps 0-1: the dual write */}
      <Box x={EMAIL[0]} y={EMAIL[1]} w={200} h={70} label="email service" labelSize="sm" tone="success" fill="surface" show={diagram} />
      <Box x={SEARCH[0]} y={SEARCH[1]} w={200} h={70} label="search index" labelSize="sm" tone="success" fill="surface" show={s >= 5 && diagram} />
      <Arrow from={[APP[0] + 30, APP[1] + 45]} to={[EMAIL[0] - 100, EMAIL[1] + 25]} bend={0.5} tone="danger" show={s === 1} delay={0.4} />
      <Label x={EMAIL[0]} y={EMAIL[1] + 60} size="xs" tone="danger" show={s === 1} delay={1.4}>
        ✕ call failed
      </Label>
      <Label x={500} y={480} size="sm" tone="muted" wrap={760} show={s === 0} delay={0.8}>
        A new user is saved. Who sends the welcome email?
      </Label>
      <Label x={500} y={480} size="sm" tone="danger" wrap={760} show={s === 1} delay={1.8}>
        Dual write: the user exists, the email never goes out, and nothing retries it.
      </Label>

      {/* the stream */}
      <Swimlane x={50} y={REC_Y - 80} w={640} h={160} title="stream: ordered log, kept 24 h" tone="info" active={s >= 2 && s <= 5} show={streamOn} />
      <Arrow from={[TBL_X + 210, TBL_Y + 50 + 2 * ROW_H + 30]} to={[TBL_X + 210, REC_Y - 92]} tone="info" show={streamOn} />
      {RECORDS.map((r, i) => (
        <Box
          key={r.id}
          x={REC_X[i]!}
          y={REC_Y + 12}
          w={188}
          h={78}
          label={r.label}
          sub={r.sub}
          mono
          labelSize="xs"
          tone={recTone(i)}
          fill="soft"
          glow={s === r.at}
          glowTone="info"
          show={streamOn && s >= r.at}
          delay={s === r.at ? 1.1 : 0}
        />
      ))}
      {RECORDS.map((r, i) =>
        s === r.at ? <Travel key={`fly-${r.id}`} path={[[TBL_X + 210, TBL_Y + 50 + 2 * ROW_H + 30], [TBL_X + 210, REC_Y - 60], [REC_X[i]!, REC_Y - 60]]} label="change" size="xs" tone="warning" duration={1.1} absorb /> : null,
      )}

      {/* Lambda reads the stream */}
      <NetNode kind="function" x={FN[0]} y={FN[1]} size={90} label="Lambda" tone="accent" show={s >= 5 && diagram} glow={s === 5} />
      <Arrow from={[700, REC_Y + 12]} to={[FN[0] - 54, FN[1]]} tone="faint" label="polls" labelSize="xs" show={s >= 5 && diagram} />
      {s === 5 && <Travel key="batch" path={[[700, REC_Y + 12], [FN[0] - 54, FN[1]]]} label="batch: r1 r2 r3" size="xs" tone="warning" duration={1.3} delay={0.4} absorb />}
      {s === 5 && <Travel key="mail" path={[[FN[0] - 20, FN[1] - 52], [EMAIL[0] - 20, EMAIL[1] + 38]]} label="welcome" size="xs" tone="success" duration={1.1} delay={2} absorb />}
      {s === 5 && <Travel key="idx" path={[[FN[0] + 20, FN[1] - 52], [SEARCH[0] + 20, SEARCH[1] + 38]]} label="reindex" size="xs" tone="success" duration={0.9} delay={2.6} absorb />}

      {/* step 6: a failing batch blocks */}
      <Label x={FN[0]} y={FN[1] + 95} size="xs" tone="danger" show={s === 6} delay={0.3}>
        error: retrying batch
      </Label>
      <Label x={370} y={REC_Y + 125} size="xs" tone="danger" wrap={600} show={s === 6} delay={1}>
        Later records wait behind the failing batch. Set a retry limit and a failure destination.
      </Label>

      <Label x={500} y={390} size="md" wrap={860} show={s === 7} delay={0.2}>
        A stream turns every item change into an ordered record that Lambda reads in batches: one write, many reactions, no dual write.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Every change becomes an event',
  steps: [
    { caption: 'The app saves a new user, Asha, to the `users` table. We also want to send her a welcome email. Where should that code run?', duration: 8500 },
    { caption: 'The obvious way is a **dual write**: the app saves to the table and then calls the email service. If that second call fails, the two systems disagree and nothing retries it.', duration: 11000 },
    { caption: 'Turn on a **DynamoDB stream**. Now every change to an item appends one **record** to an ordered log. Saving Asha produces an `INSERT` record.', duration: 10000 },
    { caption: 'Asha upgrades to the pro plan. The update produces a `MODIFY` record, which can carry the **old and new values** of the item.', duration: 9000 },
    { caption: 'Ben\'s item is deleted: a `REMOVE` record. The stream keeps these records for 24 hours, in the order they happened for each item.', duration: 9500 },
    {
      caption: 'Lambda **polls** the stream and gets the records in a batch, in order. Its code sends the welcome email and updates the search index. The app only ever wrote to the table.',
      duration: 12000,
      checkpoint: {
        prompt: 'Asha was inserted, then upgraded. When Lambda reads the stream, in what order does it see her two changes?',
        options: ['In any order', 'INSERT first, then MODIFY: the order they happened', 'Only the latest change'],
        answer: 1,
        explanation: 'Records for the same item appear in the stream in the order the changes happened, and each change appears once.',
      },
    },
    { caption: 'If the function throws, Lambda retries the **same batch**, and later records from that part of the stream wait. Set a retry limit and a failure destination, and make the code **idempotent** because retried records run twice.', duration: 13000 },
    { caption: 'The interview answer: a DynamoDB stream is an ordered, 24-hour log of item changes. Lambda polls it, so you react to writes without dual writes.', duration: 9000 },
  ],
  Scene,
});
