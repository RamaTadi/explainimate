'use client';
import { Box, Label, LineChart, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the process and its pages accent · OS handler info · other programs muted
 *   the fault danger · a page moving from disk warning · success = fixed
 */

const PT = { x: 260, y: 225, rowH: 50 };
const ptRow = (p: number) => PT.y + PT.rowH * (p + 1) + PT.rowH / 2;
const FX = 820;
const FY = (f: number) => 235 + f * 44;
const DISK = (p: number): [number, number] => [700 + p * 62, 575];
const OS = { x: 400, y: 640 };

// CPU use vs number of processes (illustrative shape)
const CPU_USE: [number, number][] = [
  [1, 20],
  [2, 38],
  [3, 55],
  [4, 70],
  [5, 80],
  [6, 85],
  [7, 72],
  [8, 42],
  [9, 18],
  [10, 8],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const loaded = s >= 4;
  const os = s >= 2 && s <= 4;
  const handler = c.pick<string>({ 0: '', 2: 'legal address? yes. free frame: 2', 3: 'read page 3 from disk (slow)', 4: 'entry 3: frame 2, valid 1' });

  if (s >= 6 && s <= 7)
    return (
      <>
        <SceneTitle sub="too many pages needed at once">Thrashing</SceneTitle>
        <LineChart x={130} y={210} w={600} h={330} xDomain={[1, 10]} yDomain={[0, 100]} xLabel="processes running at once →" yLabel="CPU doing useful work (illustrative)" series={[{ id: 'cpu', points: CPU_USE, tone: 'accent' }]} />
        <Box x={860} y={470} w={220} h={64} label="thrashing" sub="faults never stop" tone="danger" fill="soft" delay={1.4} />
        <Label x={430} y={620} size="sm" tone="muted" wrap={800} show={s === 6} delay={1}>
          past this point, each page loaded pushes out one needed moments later
        </Label>
        <Label x={430} y={610} size="sm" tone="success" wrap={800} show={s === 7}>
          fix: fewer processes · more RAM · better locality
        </Label>
      </>
    );
  if (s === 8)
    return (
      <>
        <SceneTitle sub="load a page only when it is touched">Demand paging and page faults</SceneTitle>
        {['trap into the OS', 'find a frame (evict if full)', 'read the page from disk', 'update the page table', 're-run the instruction'].map((t, i) => (
          <Box key={t} x={500} y={220 + i * 82} w={560} h={64} label={`${i + 1}. ${t}`} labelSize="sm" tone={i === 0 ? 'danger' : i === 4 ? 'success' : 'info'} fill="soft" delay={i * 0.25} />
        ))}
      </>
    );

  return (
    <>
      <SceneTitle sub="load a page only when it is touched">Demand paging and page faults</SceneTitle>

      {/* the process touches page 3 */}
      <Box x={115} y={300} w={190} h={90} label="load x" sub="x on page 3" mono tone="accent" fill="soft" glow={s === 1 || s === 5} glowTone={s === 5 ? 'success' : 'danger'} />
      <Label x={110} y={380} size="sm" tone={s === 5 ? 'success' : 'danger'} show={s === 1 || s === 5} delay={s === 1 ? 1.2 : 0.8}>
        {s === 5 ? 'works now' : 'page fault!'}
      </Label>
      <Label x={110} y={420} size="xs" tone="faint" show={s >= 2 && s <= 4}>
        process waits
      </Label>

      {/* the page table with valid bits */}
      <Table
        x={PT.x}
        y={PT.y}
        columns={['page', 'frame', 'valid']}
        colW={[95, 95, 95]}
        rowH={PT.rowH}
        rows={[0, 1, 2, 3, 4].map((p) => (p === 0 ? [0, 0, 1] : p === 3 && loaded ? [3, 2, 1] : [p, '—', 0]))}
        highlightRows={s === 1 ? { 3: 'danger' } : s === 4 ? { 3: 'success' } : {}}
        label="page table"
      />
      {(s === 1 || s === 5) && <Travel key={`a${s}`} path={[[195, 300], [PT.x, ptRow(3)]]} label="page 3?" size="xs" tone="warning" absorb duration={0.9} delay={0.2} />}
      {s === 1 && <Travel key="trap" path={[[PT.x + 140, ptRow(3) + 20], [PT.x + 140, OS.y - 40]]} label="trap" size="xs" tone="danger" duration={0.8} delay={1.2} />}

      {/* the OS page-fault handler */}
      <Box x={OS.x} y={OS.y} w={420} h={84} label="OS page-fault handler" sub={handler} tone="info" fill="soft" show={os} glow={os} glowTone="info" />

      {/* RAM */}
      <Swimlane x={640} y={160} w={340} h={240} title="RAM" tone="ink" />
      {['P page 0', 'other program', 'free', 'other program'].map((name, f) => (
        <Box key={`f${f}`} x={FX} y={FY(f)} w={260} h={36} label={f === 2 && s >= 4 ? undefined : name} labelSize="sm" tone={f === 0 ? 'accent' : name === 'free' ? 'faint' : 'muted'} fill={name === 'free' ? 'none' : 'soft'} dashed={name === 'free'} glow={f === 2 && s === 2} glowTone="info" />
      ))}

      <Box x={FX} y={FY(2)} w={260} h={36} label="P page 3" labelSize="sm" tone="accent" fill={s === 3 ? 'solid' : 'soft'} show={s >= 3} delay={s === 3 ? 2.6 : 0} glow={s === 4} glowTone="info" />

      {/* disk holds every page */}
      <Swimlane x={640} y={430} w={340} h={210} title="disk" sub="every page of P" tone="muted" />
      {[0, 1, 2, 3, 4].map((p) => (
        <Box key={`d${p}`} x={DISK(p)[0]} y={DISK(p)[1]} w={52} h={44} label={`p${p}`} mono labelSize="xs" tone="accent" fill="none" dashed glow={p === 3 && s === 3} glowTone="warning" />
      ))}
      {s === 3 && <Travel key="io" path={[DISK(3), [DISK(3)[0], FY(2)], [FX - 130, FY(2)]]} label="page 3" size="xs" tone="warning" duration={2.2} delay={0.4} />}

      <Label x={400} y={620} size="sm" tone="muted" wrap={380} show={s === 0}>
        at start only page 0 is in RAM; the rest load when touched
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Fault, load, retry',
  steps: [
    { caption: '**Demand paging**: when program P starts, the OS loads almost nothing. Each page-table entry has a **valid bit**: 1 if the page is in RAM, 0 if not. Only page 0 is in RAM; every page also sits on disk.', duration: 13000, notes: 'Page and frame numbers are illustrative.' },
    { caption: 'P runs `load x`, and x is on page 3. The MMU (memory management unit) finds valid = 0: it cannot translate. It raises a **page fault**, a trap that forces a jump into the OS.', duration: 12500 },
    { caption: 'The OS **page-fault handler** checks that the address is legal for P (if not, P is ended with a segmentation fault). It is, so the OS finds a free frame: frame 2. If RAM were full, it would first evict a page not used lately.', duration: 14000 },
    { caption: 'The OS reads page 3 from disk into frame 2. Disk is very slow compared with RAM, so P waits and the CPU runs other processes meanwhile.', duration: 11500 },
    { caption: 'The OS updates P\'s page-table entry: page 3 is in frame 2, valid = 1.', duration: 8500 },
    {
      caption: 'The OS **restarts the same instruction**. This time the MMU finds frame 2 and `load x` succeeds. A page fault is not an error: it is how pages normally arrive.',
      duration: 12000,
      checkpoint: {
        prompt: 'The OS has loaded page 3 and fixed the page table. What happens to the `load x` that faulted?',
        options: ['It is skipped; the program moves on', 'The program starts over from the beginning', 'The same instruction runs again and now succeeds'],
        answer: 2,
        explanation: 'The faulting instruction never finished, so the OS re-runs it. Now the entry is valid, translation works and the load completes.',
      },
    },
    { caption: '**Thrashing**: run more and more processes, and at some point the pages they all need right now (their **working sets**) no longer fit in RAM. Each page loaded pushes out one needed moments later, faults never stop, and the CPU sits idle waiting for the disk.', duration: 15000 },
    { caption: 'The fix is to reduce demand for RAM: run fewer processes at once (suspend some), add RAM, or make programs touch fewer pages at a time through better locality.', duration: 11000 },
    { caption: 'The interview answer: on a page fault the OS traps in, finds a frame (evicting if needed), reads the page from disk, updates the page table and re-runs the instruction. Thrashing is nonstop faulting when working sets exceed RAM.', duration: 12000 },
  ],
  Scene,
});
