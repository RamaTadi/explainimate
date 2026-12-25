'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock} from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   process P and its pages accent · other programs in RAM info
 *   free frames faint (dashed) · page table ink · a lookup in flight warning
 */

const FRAME_Y = (i: number) => 250 + i * 54;
const FRAME_X = 830;
const PAGE_Y = [300, 370, 440] as const;
const PAGE_X = 160;
const PLACE = [5, 2, 7] as const; // page i -> frame PLACE[i]
const OTHERS: Record<number, string> = { 0: 'OS', 1: 'program Q', 3: 'program Q', 6: 'program R' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const split = s >= 1;
  const placed = s >= 2;
  const table = s >= 3;
  const lookup = s === 4;

  const frame = (i: number) => {
    const page = (PLACE as readonly number[]).indexOf(i);
    const other = OTHERS[i];
    const free = !other && (page < 0 || !placed);
    const hot = (s === 0 && free) || (s === 5 && free);
    return (
      <g key={`f${i}`}>
        <Box x={FRAME_X} y={FRAME_Y(i)} w={220} h={44} label={page >= 0 && placed ? undefined : other ?? 'free'} labelSize="sm" tone={other ? 'info' : 'faint'} fill={other ? 'soft' : 'none'} dashed={!other} glow={hot} glowTone="accent" />
        {page >= 0 && (
          <Box x={FRAME_X} y={FRAME_Y(i)} w={220} h={44} label={`P page ${page}`} labelSize="sm" tone="accent" fill="soft" show={placed} delay={s === 2 ? 1.3 + page * 0.35 : 0} glow={lookup && i === 7} glowTone="warning" />
        )}
      </g>
    );
  };

  return (
    <>
      <SceneTitle sub="fixed-size pieces that can go anywhere">Paging: pages and frames</SceneTitle>

      <Swimlane x={30} y={160} w={260} h={510} title="process P" sub="logical view" tone="accent" />
      <Swimlane x={650} y={160} w={330} h={510} title="physical RAM" tone="ink" />

      {/* the process: one block, then cut into pages */}
      <Box x={PAGE_X} y={370} w={200} h={210} label="P" sub="code, data, stack" tone="accent" fill="soft" show={!split} />
      {PAGE_Y.map((y, i) => (
        <Box key={`p${i}`} x={PAGE_X} y={y} w={200} h={62} label={`page ${i}`} tone="accent" fill="soft" show={split} glow={lookup && i === 2} glowTone="warning" />
      ))}
      <Label x={PAGE_X} y={520} size="xs" tone="faint" show={split} wrap={220}>
        every page is the same size
      </Label>

      {Array.from({ length: 8 }, (_, i) => (
        <Label key={`n${i}`} x={696} y={FRAME_Y(i)} size="xs" tone="faint" mono>
          {String(i)}
        </Label>
      ))}
      {Array.from({ length: 8 }, (_, i) => frame(i))}

      {/* pages travel into scattered free frames */}
      {s === 2 &&
        PAGE_Y.map((y, i) => (
          <Travel key={`t${i}`} path={[[PAGE_X + 100, y], [450, y], [450, FRAME_Y(PLACE[i] ?? 0)], [FRAME_X - 110, FRAME_Y(PLACE[i] ?? 0)]]} label={`page ${i}`} size="xs" tone="accent" absorb duration={1.1} delay={0.3 + i * 0.35} />
        ))}

      {/* the page table */}
      <Table
        x={340}
        y={250}
        columns={['page', 'frame']}
        colW={[120, 120]}
        rowH={56}
        rows={PLACE.map((f, i) => [i, f])}
        highlightRows={lookup ? { 2: 'warning' } : {}}
        label="P's page table"
        show={table}
      />
      {lookup && <Travel key="look" path={[[PAGE_X + 100, PAGE_Y[2]], [340, 250 + 56 * 3 + 28], [580, 250 + 56 * 3 + 28], [FRAME_X - 110, FRAME_Y(7)]]} label="page 2?" size="xs" tone="warning" duration={1.8} delay={0.3} />}
      <Label x={460} y={530} size="sm" tone="muted" wrap={290} show={lookup} delay={1.9}>
        the MMU looks up the frame on every access
      </Label>

      <Label x={460} y={560} size="sm" tone="success" wrap={300} show={s === 5} delay={0.3}>
        any free frame fits any page: no hole is ever too small
      </Label>

      <Label x={460} y={640} size="xs" tone="faint" wrap={330} show={s === 0}>
        4 free frames, but no 3 side by side
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pages into any free frame',
  steps: [
    { caption: 'Process P needs room in RAM for three blocks\' worth of memory. RAM has four free spots (dashed), but they are scattered between other programs: no three sit side by side.', duration: 11000 },
    { caption: '**Paging** cuts the process into fixed-size pieces called **pages**: page 0, 1, 2. RAM is cut into **frames** of exactly the same size, numbered 0 to 7.', duration: 10000 },
    {
      caption: 'Each page goes into *any* free frame: page 0 into frame 5, page 1 into frame 2, page 2 into frame 7. The pages do not need to be neighbours.',
      duration: 11000,
      checkpoint: {
        prompt: 'RAM has four free frames, but no three are next to each other. Can the 3-page process P be loaded?',
        options: ['No: it needs three adjacent frames', 'Yes: each page can go into any free frame', 'Only after other programs are moved'],
        answer: 1,
        explanation: 'With paging, a page fits any free frame because all frames are the same size. The pages of one process can be scattered across RAM.',
      },
    },
    { caption: 'To remember where each page went, the OS keeps a **page table** for P: row 0 says frame 5, row 1 says frame 2, row 2 says frame 7. Every process has its own.', duration: 10000 },
    { caption: 'The program never sees frames. It uses **logical addresses**, as if its memory started at 0 in one line. On each access the **MMU** (memory management unit, hardware in the CPU) looks up the page, here page 2 → frame 7, giving the **physical address** in RAM.', duration: 14000 },
    { caption: 'Since every frame is the same size, any free frame fits any page. Free memory is never "too small" or "in the wrong place", so scattered holes (**external fragmentation**) stop being a problem. Frame 4 is ready for the next page anyone needs.', duration: 12500 },
    { caption: 'The interview answer: paging splits a process into fixed-size pages and RAM into same-size frames. A per-process page table maps pages to frames, and the MMU uses it to turn logical addresses into physical ones.', duration: 10500 },
  ],
  Scene,
});
