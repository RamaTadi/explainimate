'use client';
import { Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   disks ink · data blocks info · mirror copies info (dashed) · parity warning
 *   failed disk / lost data danger · rebuilt block success
 * Bit values in the RAID 5 rebuild are illustrative.
 */

type Blk = { key: string; label: string; tone: Tone; copy?: boolean };
type Layout = { title: string; disks: Blk[][]; failed?: number; note: string; noteTone: Tone };

const b = (label: string, tone: Tone = 'info', copy = false, key = label): Blk => ({ key, label, tone, copy });

const LAYOUTS: Record<number, Layout | null> = {
  0: null,
  1: { title: 'one disk', disks: [[b('A1'), b('A2'), b('A3'), b('A4')]], note: 'A file split into blocks A1 to A4', noteTone: 'muted' },
  2: { title: 'RAID 0: striping', disks: [[b('A1'), b('A3')], [b('A2'), b('A4')]], note: 'Both disks work at once: fast, all the space', noteTone: 'muted' },
  3: { title: 'RAID 0: striping', disks: [[b('A1'), b('A3')], [b('A2', 'danger'), b('A4', 'danger')]], failed: 1, note: 'Half of every file is gone: everything is lost', noteTone: 'danger' },
  4: { title: 'RAID 1: mirroring', disks: [[b('A1'), b('A2')], [b('A1', 'info', true, 'A1m'), b('A2', 'info', true, 'A2m')]], note: 'Every block written twice: half the space', noteTone: 'muted' },
  5: { title: 'RAID 1: mirroring', disks: [[b('A1', 'danger'), b('A2', 'danger')], [b('A1', 'info', true, 'A1m'), b('A2', 'info', true, 'A2m')]], failed: 0, note: 'The mirror still has everything', noteTone: 'success' },
  6: { title: 'RAID 5: striping + parity', disks: [[b('A1'), b('A3')], [b('A2'), b('P34', 'warning', false, 'P2')], [b('P12', 'warning', false, 'P1'), b('A4')]], note: 'Each row: data + one parity block. Lose one disk of space.', noteTone: 'muted' },
  7: { title: 'RAID 5: striping + parity', disks: [[b('A1'), b('A3')], [b('A2', 'danger'), b('P34', 'danger', false, 'P2')], [b('P12', 'warning', false, 'P1'), b('A4')]], failed: 1, note: '', noteTone: 'muted' },
  8: null,
};

const DISK_Y = 360;
const xsFor = (n: number) => (n === 1 ? [500] : n === 2 ? [370, 630] : [260, 500, 740]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lay = c.pick(LAYOUTS);
  const xs = lay ? xsFor(lay.disks.length) : [];
  const rebuild = s === 7;

  return (
    <>
      <SceneTitle sub="where the blocks live decides what survives">HDD, SSD and RAID</SceneTitle>

      {/* HDD vs SSD */}
      <Box x={270} y={390} w={420} h={330} tone="muted" fill="surface" show={s === 0} />
      <Label x={270} y={260} size="md" show={s === 0}>HDD</Label>
      <Label x={270} y={400} size="sm" tone="muted" wrap={360} show={s === 0} delay={0.3}>
        Spinning platters, a head on a moving arm. Random reads wait for the arm: slow. Cheap per gigabyte.
      </Label>
      <Box x={730} y={390} w={420} h={330} tone="success" fill="soft" show={s === 0} delay={0.5} />
      <Label x={730} y={260} size="md" tone="success" show={s === 0} delay={0.5}>SSD</Label>
      <Label x={730} y={400} size="sm" tone="muted" wrap={360} show={s === 0} delay={0.8}>
        Flash chips, no moving parts. Any block almost instantly: much faster. Costs more; cells wear with writes.
      </Label>

      {/* the disks and their blocks */}
      {lay && (
        <Label x={500} y={160} size="md" tone="ink">
          {lay.title}
        </Label>
      )}
      {lay &&
        lay.disks.map((blocks, d) => {
          const failed = lay.failed === d;
          return (
            <Box key={`disk${d}`} x={xs[d]!} y={DISK_Y + (failed ? 30 : 0)} w={180} h={270} tag={failed ? `disk ${d + 1}: FAILED` : `disk ${d + 1}`} tone={failed ? 'danger' : 'ink'} fill="surface" dashed={failed} opacity={failed ? 0.55 : 1} />
          );
        })}
      {lay &&
        lay.disks.flatMap((blocks, d) =>
          blocks.map((blk, j) => {
            const failed = lay.failed === d;
            const n = blocks.length;
            const y0 = DISK_Y + (failed ? 30 : 0) - ((n - 1) * 62) / 2;
            return <Box key={blk.key} x={xs[d]!} y={y0 + j * 62} w={130} h={50} label={blk.label} mono labelSize="sm" tone={blk.tone} fill={blk.copy ? 'surface' : 'soft'} dashed={blk.copy} opacity={failed ? 0.5 : 1} />;
          }),
        )}
      {lay && lay.note && (
        <Label x={500} y={560} size="sm" tone={lay.noteTone} wrap={860} delay={lay.failed !== undefined ? 0.8 : 0.3}>
          {lay.note}
        </Label>
      )}

      {/* RAID 5 rebuild with XOR */}
      {rebuild && (
        <>
          <Travel key="r1" path={[[xs[0]!, 300], [xs[0]!, 240], [xs[1]!, 240], [xs[1]!, 290]]} label="A1" tone="info" size="xs" delay={0.6} duration={1.4} absorb />
          <Travel key="r2" path={[[xs[2]!, 300], [xs[2]!, 240], [xs[1]!, 240], [xs[1]!, 290]]} label="P12" tone="warning" size="xs" delay={0.6} duration={1.4} absorb />
          <Box x={xs[1]!} y={DISK_Y + 230} w={180} h={50} tag="rebuilt" label="A2" mono labelSize="sm" tone="success" fill="soft" glow glowTone="success" delay={2.2} />
          <Label x={500} y={665} size="sm" mono tone="muted" delay={1.6}>
            A1 0101 XOR P12 0110 = 0011 = A2
          </Label>
        </>
      )}

      {/* not a backup */}
      <Box x={500} y={330} w={760} h={170} label="RAID is not a backup" sub="delete a file, or ransomware encrypts it: every disk gets the change" labelSize="lg" tone="danger" fill="soft" show={s === 8} />
      <Label x={500} y={490} size="sm" tone="muted" wrap={820} show={s === 8} delay={0.6}>
        RAID protects against a disk dying. Keep separate backups for everything else.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 9} delay={0.2}>
        SSDs beat HDDs because nothing moves. RAID 0 stripes for speed with no safety, RAID 1 mirrors, RAID 5 uses parity to survive one disk. RAID is not a backup.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pull a disk',
  steps: [
    { caption: 'Two kinds of disk. An **HDD** (hard disk drive) reads spinning platters with a head on a moving arm, so scattered reads are slow. An **SSD** (solid-state drive) uses flash chips with no moving parts, so it is much faster.', duration: 13500 },
    { caption: 'Any disk can die. **RAID** (redundant array of independent disks) makes several disks act as one, for speed, safety or both. A file is stored as **blocks**: A1 to A4.', duration: 10500 },
    { caption: '**RAID 0, striping**: blocks alternate between disks. Reading uses both disks at once, so it is fast, and you keep all the space.', duration: 9500 },
    { caption: 'Now disk 2 fails. A2 and A4 are gone, so **every** file is missing pieces. RAID 0 has no redundancy: one failure loses **everything**.', duration: 10500 },
    { caption: '**RAID 1, mirroring**: every block is written to both disks. Dashed boxes are the copies. The cost is half the space.', duration: 9000 },
    { caption: 'Disk 1 fails. Disk 2 still holds A1 and A2: **nothing is lost**. Replace the disk and copy the mirror back.', duration: 9000 },
    { caption: '**RAID 5, striping with parity**: across three disks, each row holds data blocks plus one **parity** block: P12 = A1 **XOR** A2 (exclusive or: 1 where the bits differ), P34 = A3 XOR A4. The parity moves between disks, and only one disk\'s worth of space is spent on it.', duration: 14500 },
    {
      caption: 'Disk 2 fails, taking A2. XOR can be undone: **A1 XOR P12** gives back A2. Any one disk can be rebuilt from the others. A second failure before the rebuild finishes would lose data.',
      duration: 14000,
      checkpoint: {
        prompt: 'RAID 5: disk 2 (holding A2) fails. A1 = 0101 and the parity P12 = 0110 survive. Can A2 be recovered?',
        options: ['No, A2 was only on disk 2', 'Yes: A2 = A1 XOR P = 0011', 'Only from a backup'],
        answer: 1,
        explanation: 'P12 was computed as A1 XOR A2, so A1 XOR P12 = A2: 0101 XOR 0110 = 0011.',
      },
    },
    { caption: 'The trap: **RAID is not a backup**. It survives a dead disk, but if you delete a file or ransomware encrypts it, RAID faithfully applies that change to every disk.', duration: 11000 },
    { caption: 'The interview answer: SSDs are faster because nothing moves. RAID 0 stripes for speed with no safety, RAID 1 mirrors, RAID 5 uses parity to survive one disk failure. And RAID is not a backup.', duration: 12000 },
  ],
  Scene,
});
