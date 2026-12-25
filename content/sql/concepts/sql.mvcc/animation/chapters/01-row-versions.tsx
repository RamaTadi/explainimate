'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOTTOM = 722;
const VX = 300;
const V1Y = 270;
const V2Y = 400;
const VW = 440;
const TX = 790;
const READER_Y = 250;
const WRITER_Y = 420;
const NEW_Y = 560;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const v2 = s >= 1;
  const committed = s >= 4;
  const dead = s >= 5;

  const v1Sub = s === 0 ? 'made by T0, committed' : dead ? 'dead row: nobody can see it' : 'made by T0 · replaced by T2';
  const v2Sub = committed ? 'made by T2, committed' : 'made by T2, not committed';
  const v1Tone: Tone = dead ? 'faint' : s === 2 || s === 4 ? 'accent' : 'ink';
  const v2Tone: Tone = s === 1 ? 'accent' : committed ? 'success' : 'warning';

  return (
    <>
      <SceneTitle sub="multi-version concurrency control">MVCC: one row, several versions</SceneTitle>

      <Label x={VX - VW / 2} y={195} anchor="start" size="sm" weight={650} tone="muted">
        versions of Asha&apos;s row (on disk)
      </Label>
      <Box x={VX} y={V1Y} w={VW} h={84} label="Asha · 500" labelSize="md" mono sub={v1Sub} tone={v1Tone} fill={v1Tone === 'accent' ? 'soft' : 'surface'} dashed={dead} opacity={dead ? 0.6 : 1} glow={s === 2} />
      <Box x={VX} y={V2Y} w={VW} h={84} label="Asha · 400" labelSize="md" mono sub={v2Sub} tone={v2Tone} fill="soft" show={v2} />

      <Box x={TX} y={READER_Y} w={300} h={64} label="T1: reader" sub="snapshot taken before T2" labelSize="sm" tone="info" fill="surface" show={s >= 0 && s <= 4} />
      <Box x={TX} y={WRITER_Y} w={300} h={64} label={committed ? 'T2: committed' : 'T2: UPDATE → 400'} labelSize="sm" tone={committed ? 'success' : 'warning'} fill="soft" show={s >= 1 && s <= 4} />
      <Box x={TX} y={NEW_Y} w={300} h={64} label="T3: new SELECT" sub="snapshot after T2 commit" labelSize="sm" tone="success" fill="surface" show={s === 4} />

      <Arrow from={[TX - 150, WRITER_Y]} to={[VX + VW / 2, V2Y]} trim={[6, 8]} tone="warning" label="writes" show={s >= 1 && s <= 3} />
      <Arrow from={[TX - 150, READER_Y]} to={[VX + VW / 2, V1Y]} trim={[6, 8]} tone="accent" label="sees 500" labelOffset={-26} show={s >= 2 && s <= 4} />
      <Arrow from={[TX - 150, NEW_Y]} to={[VX + VW / 2, V2Y + 20]} trim={[6, 8]} tone="success" label="sees 400" labelOffset={40} show={s === 4} />

      <Label x={500} y={NEW_Y + 30} size="sm" tone="accent" wrap={880} show={s === 2}>
        nobody waited: readers don&apos;t block writers, writers don&apos;t block readers
      </Label>
      <Label x={VX} y={NEW_Y} size="sm" tone="warning" wrap={460} show={s === 3}>
        another UPDATE of Asha would wait for T2&apos;s row lock
      </Label>
      <Label x={VX} y={NEW_Y + 70} size="sm" tone="muted" wrap={460} show={s === 3}>
        MVCC frees readers, not two writers of one row
      </Label>
      <Label x={VX} y={NEW_Y + 10} size="sm" tone="muted" wrap={460} show={s === 4}>
        two snapshots, two answers, both correct
      </Label>
      <Label x={VX} y={NEW_Y - 10} size="sm" tone="muted" wrap={460} show={s === 5}>
        T1 has finished, so no snapshot needs the 500 version
      </Label>
      <Label x={VX} y={NEW_Y + 60} size="sm" tone="accent" wrap={460} show={s === 5}>
        vacuum reclaims dead rows later
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        overwrite in place, and a reader must wait or see uncommitted data
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 6}>
        price: extra versions that must be cleaned up
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Every update writes a new version',
  steps: [
    { caption: 'Asha\'s row holds 500. If an `UPDATE` overwrote it in place, a reader arriving mid-update would have to **wait** for the writer, or see a value that is not committed. **MVCC**, multi-version concurrency control, avoids both.', duration: 9500 },
    { caption: 'T2 runs `UPDATE ... SET balance = 400`. It does **not** touch the old row. It writes a **new version** (400, made by T2, not committed) and marks the old one "replaced by T2".', duration: 9000 },
    {
      caption: 'T1 reads Asha now. Every transaction reads through a **snapshot**: which transactions had committed when it was taken. T2 had not, so T1 gets the **500** version, immediately. Nobody waits.',
      checkpoint: {
        prompt: 'T2 has written a new version (400) but not committed. T1 reads Asha. What happens?',
        options: ['T1 waits until T2 commits or rolls back', 'T1 reads 400', 'T1 reads 500 immediately'],
        answer: 2,
        explanation: 'T1 picks the version that was committed in its snapshot, 500, without waiting. Readers and writers do not block each other under MVCC.',
      },
      duration: 10500,
    },
    { caption: 'What MVCC does **not** remove: two **writers** of the same row. A second `UPDATE` of Asha would wait for T2\'s row lock. MVCC frees readers, not concurrent writers.', duration: 8500 },
    { caption: 'T2 commits. A new `SELECT` takes a fresh snapshot and sees **400**. T1, a repeatable-read transaction whose snapshot is older, still sees 500. Two answers, each correct for its snapshot. (Read committed takes a new snapshot per statement.)', duration: 11000 },
    { caption: 'When T1 finishes, no snapshot can need the 500 version any more. It becomes a **dead row**, still taking space, until a background cleanup called **vacuum** reclaims it.', duration: 8500 },
    { caption: 'Interview line: MVCC keeps several versions of a row; an update writes a new one and each transaction reads the version matching its snapshot, so readers and writers don\'t block each other. Judgment: always add the price, dead rows that vacuum must clean.', duration: 11000 },
  ],
  Scene,
});
