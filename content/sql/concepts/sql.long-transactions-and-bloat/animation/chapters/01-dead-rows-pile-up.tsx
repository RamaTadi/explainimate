'use client';
import { Box, Counter, Label, SceneTitle, Timeline, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

type VState = 'live' | 'dead' | 'kept' | 'free' | 'none';
const AMOUNTS = ['30.00', '31.00', '32.00', '33.00', '34.00', '35.00'];
// state of versions v1..v6 at each step
const STATES: VState[][] = [
  ['dead', 'live', 'none', 'none', 'none', 'none'],
  ['free', 'live', 'none', 'none', 'none', 'none'],
  ['free', 'live', 'none', 'none', 'none', 'none'],
  ['free', 'dead', 'dead', 'dead', 'dead', 'live'],
  ['free', 'kept', 'kept', 'kept', 'kept', 'live'],
  ['free', 'free', 'free', 'free', 'free', 'live'],
];
const UNTIL = [1, 2, 3.2, 7, 7.9, 10];
const TONE: Record<VState, Tone> = { live: 'success', dead: 'faint', kept: 'warning', free: 'faint', none: 'faint' };
const SUB: Record<VState, string> = { live: 'live', dead: 'dead', kept: 'kept', free: 'free space', none: '' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = STATES[Math.min(s, 5)]!;
  const stored = st.filter((v) => v === 'live' || v === 'dead' || v === 'kept').length;
  return (
    <>
      <SceneTitle sub="dead row versions wait for VACUUM, and VACUUM waits for old transactions">Long transactions and bloat</SceneTitle>

      <Timeline
        x={40}
        y={150}
        w={920}
        laneH={58}
        labelW={150}
        domain={[0, 10]}
        until={UNTIL[Math.min(s, 5)]}
        cursor={UNTIL[Math.min(s, 5)]}
        lanes={[
          { id: 'r', label: 'report', segments: [{ start: 2.2, end: 8, tone: 'accent', label: 'open' }] },
          { id: 'a', label: 'app', segments: [0.3, 3.2, 4.2, 5.2, 6.2].map((t) => ({ start: t, end: t + 0.6, tone: 'info' as Tone, label: 'UPD' })) },
          {
            id: 'v',
            label: 'VACUUM',
            segments: [
              { start: 1.1, end: 1.9, tone: 'success', label: 'ok' },
              { start: 7.1, end: 7.7, tone: 'warning', label: '0' },
              { start: 8.6, end: 9.6, tone: 'success', label: 'ok' },
            ],
          },
        ]}
        show={s <= 5}
      />

      <Label x={40} y={395} anchor="start" size="sm" tone="muted" show={s <= 5}>
        order 101: its row versions on disk
      </Label>
      {st.map((v, i) => (
        <Box
          key={i}
          x={115 + i * 150}
          y={495}
          w={136}
          h={86}
          mono
          tone={TONE[v]}
          fill={v === 'live' ? 'soft' : v === 'kept' ? 'soft' : v === 'free' ? 'none' : 'surface'}
          dashed={v === 'free'}
          label={v === 'free' ? '' : AMOUNTS[i]}
          sub={SUB[v]}
          tag={v === 'free' ? undefined : `v${i + 1}`}
          show={v !== 'none' && s <= 5}
        />
      ))}

      <Counter x={170} y={640} value={stored} tone={s === 4 ? 'warning' : 'ink'} label="VERSIONS STORED" show={s <= 5} />
      <Label x={330} y={635} anchor="start" size="sm" tone="muted" wrap={620} show={s === 0}>
        UPDATE wrote v2; v1 is dead once no transaction needs it
      </Label>
      <Label x={330} y={635} anchor="start" size="sm" tone="success" wrap={620} show={s === 1}>
        VACUUM freed v1: new rows can reuse that space
      </Label>
      <Label x={330} y={635} anchor="start" size="sm" tone="accent" wrap={620} show={s === 2}>
        the report reads the table as it was when it began
      </Label>
      <Label x={330} y={635} anchor="start" size="sm" tone="muted" wrap={620} show={s === 3}>
        each UPDATE leaves one more dead version
      </Label>
      <Label x={330} y={615} anchor="start" size="sm" mono tone="warning" show={s === 4}>
        4 dead but not yet removable
      </Label>
      <Label x={330} y={665} anchor="start" size="sm" tone="warning" wrap={620} show={s === 4}>
        they died after the report began, so VACUUM keeps them
      </Label>
      <Label x={330} y={635} anchor="start" size="sm" tone="success" wrap={620} show={s === 5}>
        report ended → VACUUM frees all four. The file stays the same size; the space is reused.
      </Label>

      {/* step 6 */}
      <Label x={60} y={220} anchor="start" size="md" weight={650} show={s === 6}>
        Why long transactions hurt
      </Label>
      <Label x={60} y={300} anchor="start" size="sm" wrap={880} show={s === 6}>
        Bloat: dead rows cannot be cleaned while an old transaction is open, so tables and indexes grow and scans slow down.
      </Label>
      <Label x={60} y={380} anchor="start" size="sm" wrap={880} show={s === 6}>
        Locks: the open transaction keeps holding its locks, and other sessions wait.
      </Label>
      <Label x={60} y={470} anchor="start" size="sm" tone="success" wrap={880} show={s === 6}>
        Fix: keep transactions short, do slow work outside them, time out idle-in-transaction sessions, run long reports on a replica.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'How one open transaction makes a table grow',
  steps: [
    {
      caption: 'Under MVCC an `UPDATE` writes a **new row version** and leaves the old one on disk. Once no transaction can still need the old version, it is a **dead row**.',
      duration: 9000,
    },
    {
      caption: '**VACUUM** is the cleanup job, run automatically in the background. It finds dead versions and marks their space **free**, so new rows reuse it and the table stays the same size.',
      duration: 9500,
    },
    {
      caption: 'Now a long **report** begins a transaction. MVCC lets it keep reading the table as it was when it started, for as long as it stays open.',
      duration: 8500,
    },
    {
      caption: 'Meanwhile the app keeps updating order 101. Every update leaves another dead version behind.',
      duration: 7500,
    },
    {
      caption: 'VACUUM runs, and removes **nothing**: it keeps every version that died after the oldest open transaction began. The dead rows pile up and the table grows: **bloat**.',
      duration: 10500,
      checkpoint: {
        prompt: 'The report is still open. VACUUM runs now. How many of the four dead versions of order 101 can it remove?',
        options: ['All four', 'Three: only v2 is needed by the report', 'None'],
        answer: 2,
        explanation: 'VACUUM keeps every version that died after the oldest still-open transaction began. All four died after the report started, so none can be removed yet.',
      },
    },
    {
      caption: 'The report commits. The next VACUUM frees all four at once. The space is reused for new rows, but the file usually does **not shrink** back.',
      duration: 9000,
    },
    {
      caption: 'Interview line: a long transaction blocks cleanup of dead rows, so tables and indexes bloat and queries slow down, and it holds its locks. Keep transactions **short**.',
      duration: 10000,
    },
  ],
  Scene,
});
