'use client';
import { Box, Brace, Cells, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   page number accent · offset info · frame number success
 *   page table ink · not-valid entry / trap danger
 */

const ROWS: (string | number)[][] = [
  [0, 2, 1, 'r-x'],
  [1, 7, 1, 'r-x'],
  [2, 0, 1, 'rw-'],
  [3, 6, 1, 'rw-'],
  [4, '—', 0, '—'],
  [5, 3, 1, 'rw-'],
];
const T = { x: 380, y: 200, rowH: 52 };
const rowY = (i: number) => T.y + T.rowH * (i + 1) + T.rowH / 2;
const FRAME_Y = (f: number) => 236 + f * 50;
const RAM_X = 905;
const BITS = '0011101011010101'.split('');

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const bad = s === 5;
  const addr = bad ? '4100' : '3725';
  const page = bad ? '4' : '3';
  const offset = bad ? '100' : '725';
  const row = bad ? 4 : 3;

  if (s === 6)
    return (
      <>
        <SceneTitle sub="split, look up, recombine">Page-table translation</SceneTitle>
        <Label x={500} y={230} size="sm" tone="muted" wrap={860}>
          Real pages are a power of two (commonly 4 KB), so the split is just cutting bits
        </Label>
        <Cells x={100} y={360} cell={46} gap={4} values={BITS} highlight={Object.fromEntries(BITS.map((_, i) => [i, (i < 4 ? 'accent' : 'info') as Tone]))} indices={false} stagger={0.03} />
        <Brace x1={102} x2={296} y={395} label="page 3" tone="accent" delay={0.8} />
        <Brace x1={302} x2={896} y={395} label="offset (low 12 bits)" tone="info" delay={1.1} />
        <Label x={500} y={560} size="sm" tone="faint" wrap={860} delay={1.4}>
          a 16-bit example: no division needed, the hardware just reads the two pieces
        </Label>
      </>
    );
  if (s === 7)
    return (
      <>
        <SceneTitle sub="split, look up, recombine">Page-table translation</SceneTitle>
        <Box x={190} y={360} w={260} h={120} label="split" sub="page number | offset" tone="accent" fill="soft" />
        <Box x={500} y={360} w={260} h={120} label="look up" sub="page table[page] → frame" tone="ink" fill="soft" delay={0.3} />
        <Box x={810} y={360} w={260} h={120} label="recombine" sub="frame | same offset" tone="success" fill="soft" delay={0.6} />
        <Label x={500} y={500} size="sm" tone="danger" delay={1}>
          not valid or not allowed → trap into the OS
        </Label>
      </>
    );

  return (
    <>
      <SceneTitle sub="split, look up, recombine">Page-table translation</SceneTitle>

      {/* the virtual address and its two parts */}
      <Box x={180} y={230} w={220} h={70} label={addr} sub="virtual address" mono tone="warning" fill="soft" />
      <Box x={120} y={350} w={110} h={66} label={page} sub="page" mono tone="accent" fill="soft" show={s >= 1} delay={0.3} />
      <Box x={250} y={350} w={130} h={66} label={offset} sub="offset" mono tone="info" fill="soft" show={s >= 1} delay={0.5} glow={s === 3} glowTone="info" />
      <Label x={180} y={420} size="xs" tone="faint" show={s === 1} delay={0.8}>
        pages of 1000 (illustrative)
      </Label>

      {/* the process's page table */}
      <Table x={T.x} y={T.y} columns={['page', 'frame', 'valid', 'rights']} colW={[95, 95, 95, 115]} rowH={T.rowH} rows={ROWS} highlightRows={s >= 2 && s !== 4 ? { [row]: bad ? 'danger' : 'accent' } : s === 4 ? { 3: 'success' } : {}} highlightCols={s === 4 ? { 2: 'success', 3: 'success' } : {}} label="page table (in RAM)" show={s >= 2} />
      {s === 2 && <Travel key="idx" path={[[120, 383], [120, rowY(3)], [T.x, rowY(3)]]} label="3" size="xs" tone="accent" absorb duration={1} delay={0.3} />}
      {bad && <Travel key="idx4" path={[[120, 383], [120, rowY(4)], [T.x, rowY(4)]]} label="4" size="xs" tone="danger" absorb duration={1} delay={0.3} />}

      {/* recombine */}
      {s === 3 && <Travel key="fr" path={[[T.x + 140, rowY(3)], [T.x + 140, 640], [120, 640]]} label="frame 6" size="xs" tone="success" absorb duration={1.1} delay={0.2} />}
      <Box x={120} y={640} w={110} h={66} label="6" sub="frame" mono tone="success" fill="soft" show={s === 3} delay={1.2} />
      <Box x={250} y={640} w={130} h={66} label="725" sub="offset" mono tone="info" fill="soft" show={s === 3} delay={1.2} />
      <Label x={190} y={720} size="sm" mono tone="success" show={s === 3} delay={1.6}>
        physical 6725
      </Label>

      {/* physical RAM frames */}
      <Label x={RAM_X} y={202} size="sm">RAM</Label>
      {Array.from({ length: 8 }, (_, f) => (
        <Box key={f} x={RAM_X} y={FRAME_Y(f)} w={120} h={42} label={`frame ${f}`} labelSize="xs" tone={f === 6 && s === 3 ? 'success' : 'faint'} fill={f === 6 && s === 3 ? 'soft' : 'none'} glow={f === 6 && s === 3} glowTone="success" delay={s === 3 ? 1.6 : 0} />
      ))}

      {/* what an entry holds */}
      <Table x={T.x - 40} y={630} columns={['frame', 'valid', 'rights', 'dirty', 'accessed']} colW={[90, 90, 100, 90, 120]} rowH={46} rows={[[6, 1, 'rw-', 0, 1]]} label="one entry, in full" show={s === 4} delay={0.3} />

      {/* not valid → trap */}
      <Label x={500} y={600} size="sm" tone="danger" show={bad} delay={1.4} wrap={500}>
        valid = 0: no frame, the MMU traps into the OS
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Split, look up, recombine',
  steps: [
    { caption: 'The program reads virtual address **3725**. The MMU (memory management unit, the translating hardware) must find where that byte really is in RAM.', duration: 9000, notes: 'Pages of 1000 are illustrative so the split is visible in decimal; real page sizes are powers of two.' },
    { caption: 'Step 1, **split**. With pages of 1000, 3725 is **page 3**, **offset 725**: the distance from the start of that page.', duration: 9500 },
    { caption: 'Step 2, **look up**. The page number is an index into the process\'s **page table**, an array in RAM with one entry per page. Entry 3 says: frame 6, valid.', duration: 11000 },
    {
      caption: 'Step 3, **recombine**. The frame number replaces the page number; the offset stays as it is, because a page and a frame are the same size. Physical address: **6725**.',
      duration: 12000,
      checkpoint: {
        prompt: 'Virtual 3725 is page 3, offset 725, and entry 3 says frame 6. What is the physical address?',
        options: ['3725', '6725', '6000 + 3725 = 9725'],
        answer: 1,
        explanation: 'The frame number replaces the page number and the offset is kept: frame 6, offset 725 → 6725.',
      },
    },
    { caption: 'A full **page-table entry** holds more than the frame: a **valid** bit (is the page in RAM?), **rights** (read, write, run; user or OS only), a **dirty** bit (written since loaded?) and an **accessed** bit (used recently?).', duration: 13500 },
    { caption: 'Now address 4100: page 4. Its entry has valid = 0, so there is no frame to use. The MMU produces no address and **traps** into the OS, which loads the page or ends the program. The same happens if the rights forbid the access.', duration: 13000 },
    { caption: 'Real page sizes are powers of two, commonly 4 KB. Then the split needs no division at all: the low 12 bits are the offset and the bits above them are the page number.', duration: 11000 },
    { caption: 'The interview answer: split the virtual address into page number and offset, index the page table with the page number, then join the entry\'s frame number with the same offset. An invalid or forbidden entry traps into the OS.', duration: 11500 },
  ],
  Scene,
});
