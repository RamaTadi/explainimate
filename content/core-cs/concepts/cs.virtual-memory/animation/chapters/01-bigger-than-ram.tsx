'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   process A's pages accent · process B info · RAM frames ink
 *   disk muted · a page moving between RAM and disk warning
 */

const NAMES = ['code', 'code', 'data', 'data', 'heap', 'heap', 'library', 'stack'];
const PY = (i: number) => 240 + i * 55;
const PX = 130;
const FY = (f: number) => 240 + f * 44;
const FX = 795;
const DISK_SLOTS = [
  [690, 560],
  [770, 560],
  [850, 560],
  [930, 560],
  [690, 620],
] as const;

interface State {
  frames: number[]; // frame f holds page frames[f]
  disk: number[]; // pages stored on disk, in slot order
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = c.pick<State>({ 0: { frames: [0, 2, 4, 7], disk: [1, 3, 5, 6] }, 4: { frames: [0, 5, 4, 7], disk: [1, 3, 2, 6] } });
  const resident = s >= 2;
  const where = (p: number) => {
    const f = st.frames.indexOf(p);
    return f >= 0 ? `frame ${f}` : 'disk';
  };
  const pageTone = (p: number) => (s === 4 && (p === 5 || p === 2) ? 'warning' : 'accent');

  if (s === 6)
    return (
      <>
        <SceneTitle sub="each process sees its own memory; the OS decides what backs it">Virtual memory</SceneTitle>
        <Box x={500} y={250} w={820} h={90} label="bigger than RAM: only pages in use are resident" tone="accent" fill="soft" labelSize="sm" />
        <Box x={500} y={360} w={820} h={90} label="isolated: own page table, own frames" tone="info" fill="soft" labelSize="sm" delay={0.3} />
        <Box x={500} y={470} w={820} h={90} label="shared: two tables may point at one frame" tone="success" fill="soft" labelSize="sm" delay={0.6} />
        <Label x={500} y={580} size="sm" tone="muted" wrap={820} delay={0.9}>
          not the same as swap: swap is just where the not-resident pages wait
        </Label>
      </>
    );

  return (
    <>
      <SceneTitle sub="each process sees its own memory; the OS decides what backs it">Virtual memory</SceneTitle>

      {/* process A's virtual address space */}
      <Swimlane x={30} y={160} w={210} h={520} title="process A" tone="accent" dim={s === 5} />
      {NAMES.map((n, p) => (
        <Box key={`p${p}`} x={PX} y={PY(p)} w={170} h={44} label={`${p} ${n}`} labelSize="sm" tone={pageTone(p)} fill={resident && st.frames.includes(p) ? 'soft' : 'none'} dashed={resident && !st.frames.includes(p)} glow={s === 4 && p === 5} glowTone="warning" />
      ))}

      {/* page table: where each page really is */}
      <Table x={270} y={190} columns={['page', 'where']} colW={[90, 150]} rowH={52} rows={NAMES.map((_, p) => [p, where(p)])} highlightRows={s === 4 ? { 5: 'warning', 2: 'warning' } : {}} label="A's page table" show={s >= 3 && s <= 4} />

      {/* physical RAM: only 4 frames */}
      <Swimlane x={620} y={160} w={350} h={250} title="RAM: only 4 frames" tone="ink" active={s === 0} />
      {[0, 1, 2, 3].map((f) => (
        <g key={`f${f}`}>
          <Label x={650} y={FY(f)} size="xs" tone="faint" mono>
            {String(f)}
          </Label>
          <Box x={FX} y={FY(f)} w={240} h={36} label={resident ? `A page ${s === 4 && f === 1 ? 2 : st.frames[f]}` : 'free'} labelSize="sm" tone={resident ? 'accent' : 'faint'} fill={resident ? 'soft' : 'none'} dashed={!resident} delay={s === 2 ? 0.8 + f * 0.2 : 0} />
          {f === 1 && <Box x={FX} y={FY(f)} w={240} h={36} label="A page 5" labelSize="sm" tone={s === 4 ? 'warning' : 'accent'} fill={s === 4 ? 'solid' : 'soft'} show={s >= 4 && s <= 5} delay={s === 4 ? 2.2 : 0} />}
        </g>
      ))}

      {/* disk */}
      <Swimlane x={620} y={450} w={350} h={230} title="disk" sub="pages not in RAM" tone="muted" />
      {st.disk.map((p, i) => (
        <Box key={`d${p}`} x={DISK_SLOTS[i]?.[0] ?? 0} y={DISK_SLOTS[i]?.[1] ?? 0} w={66} h={44} label={`p${p}`} mono labelSize="sm" tone={pageTone(p)} fill="none" dashed show={resident} delay={s === 2 ? 1.4 : s === 4 && p === 2 ? 2.2 : 0} />
      ))}

      {/* step 4: page 5 comes in, page 2 goes out */}
      {s === 4 && <Travel key="out" path={[[FX, FY(1)], [FX - 100, FY(1) + 60], [DISK_SLOTS[2][0], DISK_SLOTS[2][1]]]} label="p2" size="xs" tone="warning" absorb duration={1} delay={0.4} />}
      {s === 4 && <Travel key="in" path={[[DISK_SLOTS[2][0], DISK_SLOTS[2][1]], [FX + 60, FY(1) + 80], [FX, FY(1)]]} label="p5" size="xs" tone="warning" absorb duration={1} delay={1.3} />}

      <Label x={430} y={330} size="sm" tone="muted" wrap={330} show={s <= 1}>
        {s === 0 ? '8 pages, 4 frames: can A run?' : 'A uses virtual addresses; the OS picks what backs each page'}
      </Label>

      {/* step 5: process B has its own page table */}
      <Box x={430} y={330} w={300} h={110} label="B's page table" sub="B page 0 → a frame of B's own" tone="info" fill="soft" show={s === 5} />
      <Label x={430} y={450} size="sm" tone="muted" wrap={320} show={s === 5} delay={0.4}>
        A cannot even name B's frames
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A program bigger than RAM',
  steps: [
    { caption: 'Process A\'s memory is 8 pages: code, data, heap, a library and its stack. RAM has only 4 frames, and other programs want RAM too. Can A run at all?', duration: 10500, notes: 'Sizes are tiny and illustrative; real programs have many thousands of pages.' },
    { caption: '**Virtual memory**: A gets its own private range of addresses, its **virtual address space**, and only ever uses those addresses. Behind each page, the OS decides what really holds it.', duration: 11000 },
    {
      caption: 'A program rarely needs all its memory at once. Only the pages A uses right now (here 0, 2, 4 and 7) go into RAM. The rest wait on **disk** (dashed).',
      duration: 11500,
      checkpoint: {
        prompt: 'A has 8 pages but RAM has only 4 frames. Can A run?',
        options: ['No: a program must fit entirely in RAM', 'Yes: only the pages it is using need to be in RAM', 'Only if the OS compresses it'],
        answer: 1,
        explanation: 'With virtual memory, pages not in use can stay on disk. At any moment only the working part of the program must be resident in RAM.',
      },
    },
    { caption: 'A\'s **page table** records, for every page, where it really is: in a frame, or on disk. The MMU (memory management unit) consults it on every access.', duration: 10500 },
    { caption: 'A touches page 5, which is on disk. The hardware stops A and calls the OS, which moves page 2 (not used lately) out to disk and loads page 5 into the freed frame. Then A carries on.', duration: 14000 },
    { caption: 'Process B has **its own** page table. B\'s page 0 maps to a frame of B\'s, so A and B can both use the same virtual address and still reach different memory. Neither can see the other\'s.', duration: 12000 },
    { caption: 'The interview answer: virtual memory gives each process its own address space, translated page by page. Pages in use live in RAM and the rest on disk, so programs can be bigger than RAM, stay isolated and share frames.', duration: 11500 },
  ],
  Scene,
});
