'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOTTOM = 722;
const MEM = { y: 250, h: 140 };
const DISK = { y: 520, h: 270 };
const PAGE = { x: 250, y: MEM.y + 6, w: 340, h: 76 };
const FILE = { x: 250, y: 600, w: 340, h: 76 };
const REC_Y = 478;
const recX = (i: number) => 170 + i * 220;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const crashed = s === 4;
  const page = c.pick<string>({ 0: 'Asha 500 · Ben 200', 1: 'Asha 400 · Ben 200', 2: 'Asha 400 · Ben 250', 5: 'Asha 400 · Ben 200' });
  const file = s >= 6 ? 'Asha 400 · Ben 200' : 'Asha 500 · Ben 200';
  const oldLog = s >= 6;
  const recTone = (i: number): Tone => {
    if (oldLog) return 'faint';
    if (s === 5 && i === 1) return 'faint';
    if (i === 0) return s === 1 ? 'accent' : 'ink';
    if (i === 1) return s === 2 ? 'info' : 'ink';
    return s === 3 ? 'success' : 'ink';
  };
  const RECS = ['T1 Asha→400', 'T2 Ben→250', 'T1 COMMIT'];

  return (
    <>
      <SceneTitle sub="log first, data pages later">The write-ahead log</SceneTitle>

      {/* memory */}
      <Box x={500} y={MEM.y} w={920} h={MEM.h} fill="none" dashed tone={crashed ? 'danger' : 'muted'} tag="memory: fast, wiped by a crash" />
      <Box x={PAGE.x} y={PAGE.y} w={PAGE.w} h={PAGE.h} label={page} labelSize="sm" mono sub="page in the buffer pool" tone={s === 1 || s === 2 ? 'accent' : s === 5 ? 'success' : 'ink'} fill={s === 1 || s === 2 || s === 5 ? 'soft' : 'surface'} show={!crashed} />
      <Box x={640} y={PAGE.y} w={180} h={56} label={s >= 3 ? 'T1 committed' : 'T1 running'} labelSize="sm" tone={s >= 3 ? 'success' : 'ink'} show={s >= 1 && s <= 3} />
      <Box x={840} y={PAGE.y} w={180} h={56} label="T2 running" labelSize="sm" tone="info" show={s >= 2 && s <= 3} />
      <Label x={500} y={MEM.y + 6} size="md" weight={650} tone="danger" show={crashed}>
        power cut: memory wiped
      </Label>
      <Label x={720} y={PAGE.y} size="sm" tone="success" wrap={380} show={s === 5}>
        restart: replay the log
      </Label>

      {/* disk */}
      <Box x={500} y={DISK.y} w={920} h={DISK.h} fill="none" dashed tone="muted" tag="disk: slow, survives a crash" />
      <Label x={60} y={428} anchor="start" size="sm" mono tone="muted">
        write-ahead log (append only) →
      </Label>
      {RECS.map((r, i) => (
        <Box key={r} x={recX(i)} y={REC_Y} w={200} h={50} label={r} labelSize="sm" mono tone={recTone(i)} fill={recTone(i) === 'faint' || recTone(i) === 'ink' ? 'surface' : 'soft'} glow={(s === 3 && i === 2)} show={s >= i + 1} opacity={recTone(i) === 'faint' ? 0.5 : 1} />
      ))}
      <Label x={recX(1)} y={REC_Y + 44} size="xs" tone="muted" show={s === 5}>
        no COMMIT: ignored
      </Label>
      <Label x={recX(2) + 120} y={REC_Y - 50} size="xs" tone="success" wrap={300} show={s === 3}>
        flushed to disk, then COMMIT returns
      </Label>
      <Label x={recX(1)} y={REC_Y + 44} size="xs" tone="muted" show={oldLog}>
        older than the checkpoint: not needed
      </Label>

      <Box x={FILE.x} y={FILE.y} w={FILE.w} h={FILE.h} label={file} labelSize="sm" mono sub="data file" tone={s === 3 || crashed ? 'warning' : s === 6 ? 'success' : 'ink'} fill={s === 6 ? 'soft' : 'surface'} />
      <Label x={450} y={FILE.y} anchor="start" size="sm" tone="warning" wrap={460} show={s === 3 || crashed}>
        still old: pages are written later
      </Label>
      <Label x={450} y={FILE.y} anchor="start" size="sm" tone="success" wrap={460} show={s === 6}>
        checkpoint: changed pages written in bulk
      </Label>

      <Arrow from={[recX(0), REC_Y - 25]} to={[PAGE.x, PAGE.y + PAGE.h / 2]} tone="success" dashed show={s === 5} trim={[4, 6]} draw />
      <Arrow from={[PAGE.x - 200, PAGE.y]} to={[FILE.x - 200, FILE.y]} bend={0.25} tone="success" dashed show={s === 6} trim={[40, 40]} draw />

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        changes happen to pages in memory; memory does not survive a crash
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 5}>
        committed work comes back; uncommitted work never counted
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 7}>
        one sequential log flush per COMMIT: batch work into fewer transactions
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Log first, data pages later',
  steps: [
    { caption: 'Durability: once `COMMIT` returns, the change must survive a crash. But changes are made to **pages** (blocks of rows) in **memory**, and a crash wipes memory. Writing every changed page to the data files at each commit would be slow.', duration: 10000 },
    { caption: 'T1 runs `UPDATE accounts SET balance = 400 WHERE id = 1`. The page in memory changes, and a small **log record** describing the change is appended to the end of the **write-ahead log**.', duration: 8500 },
    { caption: 'T2 changes Ben to 250 and has **not** committed. Its change is also in the page in memory, and its log record goes on the end of the same log.', duration: 7500 },
    { caption: 'T1 runs `COMMIT`. A commit record is appended and the log is **flushed**: forced onto disk. Only then does `COMMIT` return. The data file on disk still says 500, and that is fine.', duration: 9500 },
    { caption: 'The power is cut. Memory is gone, including the changed page. The data file is out of date: it still says Asha 500.', duration: 6500 },
    {
      caption: 'On restart the database **replays** the log: it re-applies each change. T1 has a commit record, so Asha is **400** again. T2 has no commit record, so it never committed: Ben stays **200**.',
      checkpoint: {
        prompt: 'After the restart, what are Asha and Ben? (T1 committed Asha 400; T2 had set Ben 250 without committing.)',
        options: ['Asha 500, Ben 200: the data file wins', 'Asha 400, Ben 200', 'Asha 400, Ben 250'],
        answer: 1,
        explanation: 'Replaying the log restores every committed change. T2 has no commit record in the log, so its change is treated as never having happened.',
      },
      duration: 11000,
    },
    { caption: 'In normal running, a **checkpoint** now and then writes the changed pages to the data files in bulk. Log records older than the checkpoint are no longer needed for recovery. **Write-ahead** is the rule: the log reaches disk before the page it describes.', duration: 10500 },
    { caption: 'Interview line: changes go to an append-only log first; `COMMIT` returns once the log is on disk; pages are written later; a crash is repaired by replaying the log. Judgment: each commit waits for a flush, so batch many small writes into one transaction.', duration: 11000 },
  ],
  Scene,
});
