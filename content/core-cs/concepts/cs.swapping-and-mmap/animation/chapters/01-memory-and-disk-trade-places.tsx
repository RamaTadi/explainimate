'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   running processes ink · idle process muted · new process P4 info
 *   swap space and disk warning (dashed) · page fault danger · page in RAM success · data in flight warning
 */

const CODE = `m = mmap.mmap(f.fileno(), 0)   # map the whole file
print(m[0:5])                  # b'hello'
print(m[6:11])                 # b'world' (same page)
m[0:5] = b"HELLO"              # this changes the file`;

const SLOT: Point[] = [
  [270, 285],
  [270, 405],
  [270, 525],
];
const SWAP: Point[] = [
  [760, 345],
  [760, 465],
];
const WAIT: Point = [760, 640];

type Proc = { id: string; sub: Record<number, string>; tone: Record<number, Tone>; at: Record<number, Point> };
const PROCS: Proc[] = [
  { id: 'P1', sub: { 0: 'running' }, tone: { 0: 'ink' }, at: { 0: SLOT[0]! } },
  { id: 'P2', sub: { 0: 'idle for an hour', 1: 'swapped out', 3: 'running again' }, tone: { 0: 'muted', 3: 'ink' }, at: { 0: SLOT[1]!, 1: SWAP[0]!, 3: SLOT[2]! } },
  { id: 'P3', sub: { 0: 'running', 3: 'idle: swapped out' }, tone: { 0: 'ink', 3: 'muted' }, at: { 0: SLOT[2]!, 3: SWAP[1]! } },
  { id: 'P4', sub: { 0: 'new: needs room', 2: 'running' }, tone: { 0: 'info' }, at: { 0: WAIT, 2: SLOT[1]! } },
];

// mmap part
const DX = 728;
const DY = 545;
const MX = 98;
const MY = 580;
const FRAME: Point = [500, 560];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const swap = s <= 4;
  const map = s >= 5;

  return (
    <>
      <SceneTitle sub={swap ? 'idle memory goes to disk' : 'a file that looks like memory'}>{swap ? 'Swapping' : 'Memory-mapped files'}</SceneTitle>

      {/* ── swapping ── */}
      <Box x={270} y={405} w={400} h={380} tone="ink" fill="none" dashed tag="RAM" show={swap} />
      <Box x={760} y={405} w={340} h={260} tone="warning" fill="none" dashed tag="disk: swap space" show={swap} />
      {PROCS.map((p) => {
        const at = c.pick(p.at);
        const moving = (p.id === 'P2' && (s === 1 || s === 3)) || (p.id === 'P4' && s === 2) || (p.id === 'P3' && s === 3);
        return <Box key={p.id} x={at[0]} y={at[1]} w={300} h={90} label={p.id} sub={c.pick(p.sub)} tone={c.pick(p.tone)} fill="soft" glow={moving} glowTone={c.pick(p.tone)} show={swap} delay={p.id === 'P2' && s === 3 ? 1.2 : 0} />;
      })}
      {s === 4 && <Travel key="page" path={[[420, 285], [510, 285], [510, 345], [690, 345]]} label="1 page of P1" size="xs" tone="warning" duration={1.6} delay={0.4} />}
      <Label x={760} y={640} size="sm" tone="muted" show={s === 4} delay={1.8}>
        paging: one page, not a whole process
      </Label>

      {/* ── mmap ── */}
      <CodeBlock x={60} y={140} w={880} lineH={38} code={CODE} highlight={c.pick<number[]>({ 5: [1], 6: [2], 7: [3, 4], 8: [] })} show={map} />

      <Box x={180} y={540} w={260} h={300} tone="ink" fill="none" tag="process address space" show={map} />
      <Box x={180} y={430} w={210} h={42} label="code, heap" labelSize="sm" tone="muted" show={map} />
      <Label x={180} y={500} size="xs" tone="muted" show={map && s !== 6}>
        mapped: data.bin
      </Label>
      <Cells x={MX} y={MY} cell={52} gap={8} values={['p0', 'p1', 'p2']} indices={false} highlight={s === 6 ? { 0: 'danger' } : s >= 7 ? { 0: 'success' } : {}} show={map} />
      <Box x={180} y={650} w={210} h={42} label="stack" labelSize="sm" tone="muted" show={map} />

      <Box x={500} y={550} w={190} h={180} tone="ink" fill="none" dashed tag="RAM" show={map} />
      <Label x={500} y={550} size="xs" tone="faint" wrap={160} show={s === 5} delay={1}>
        nothing loaded yet
      </Label>
      <Box x={FRAME[0]} y={FRAME[1]} w={110} h={64} label="p0" mono labelSize="sm" sub={s >= 7 ? 'changed' : undefined} tone={s >= 7 ? 'warning' : 'success'} fill="soft" show={map && s >= 6} delay={s === 6 ? 2.2 : 0} glow={s === 7} glowTone="success" />

      <Box x={820} y={545} w={240} h={200} tone="warning" fill="none" dashed tag="disk: data.bin" show={map} />
      <Cells x={DX} y={DY} cell={56} gap={8} values={['p0', 'p1', 'p2']} indices={false} show={map} />

      <Arrow from={[cellX(MX, 2, 52, 8) + 30, MY]} to={[DX - 6, DY]} bend={0.28} dashed tone="muted" show={s === 5} delay={0.6} draw />
      <Label x={180} y={500} size="sm" tone="danger" show={s === 6} delay={0.4}>
        page fault
      </Label>
      {s === 6 && <Travel key="fault" path={[[cellX(DX, 0, 56, 8), DY - 34], [cellX(DX, 0, 56, 8), 405], [FRAME[0], 405], [FRAME[0], FRAME[1] - 34]]} label="p0" size="xs" tone="warning" absorb delay={1} duration={1.2} />}
      <Arrow from={[cellX(MX, 0, 52, 8), MY - 28]} to={[FRAME[0] - 56, FRAME[1] - 10]} bend={-0.3} tone="success" show={s >= 6} delay={s === 6 ? 2.4 : 0} />
      {s === 7 && <Travel key="writeback" path={[[FRAME[0] + 56, FRAME[1] + 10], [cellX(DX, 0, 56, 8), FRAME[1] + 10], [cellX(DX, 0, 56, 8), DY + 30]]} label="later" size="xs" tone="warning" absorb delay={2} duration={1.2} />}
      <Label x={500} y={690} size="sm" tone="success" show={s === 7} delay={0.4}>
        plain memory reads
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Memory and disk trade places',
  steps: [
    { caption: 'RAM is full: P1, P2 and P3 fill it. A new program, P4, needs room. P2 has sat **idle** for an hour.', duration: 8500 },
    { caption: '**Swapping**: the operating system copies P2\'s whole memory to **swap space**, a reserved area on disk, and frees its RAM.', duration: 9000 },
    { caption: 'P4 moves into the freed RAM and runs. P2 is parked on disk, costing no RAM.', duration: 7500 },
    { caption: 'The user returns to P2. Now P3 is idle, so it goes out, and P2 is copied back in before it can run. That copy is the pause you feel when you reopen an app you have not used for a while.', duration: 11500 },
    { caption: 'Classic swapping moves a **whole process**. **Paging** moves small fixed-size pieces, pages, one at a time, and only those needed. Modern systems mostly page out single pages, and people often call that "swapping" too.', duration: 12000 },
    { caption: 'The other direction: **memory mapping**. `mmap` maps the file `data.bin` into the process\'s **address space**, its range of usable memory addresses. The call returns at once: nothing has been read yet.', duration: 11000 },
    {
      caption: 'The program reads `m[0:5]`. Page p0 is not in RAM, so a **page fault** happens. The OS loads p0 from the file into RAM, points the address at it, and the read returns `hello`.',
      duration: 12000,
      checkpoint: {
        prompt: 'mmap has returned but nothing is loaded. The program reads m[0:5] for the first time. What happens?',
        options: ['The read fails: the file was never read', 'A page fault loads that page of the file into RAM', 'The whole file is copied into RAM first'],
        answer: 1,
        explanation: 'The address is mapped but its page is not in RAM yet, so the access faults and the OS loads just that page on demand.',
      },
    },
    { caption: 'Reading `m[6:11]` hits the same page: an ordinary memory read, no system call, no copy. Writing `HELLO` changes the page in RAM, and the OS writes it back to the file **later**.', duration: 11500 },
    { caption: 'The interview answer: swapping moves idle memory to swap space on disk to free RAM, classically a whole process, while paging moves single pages. mmap maps a file into the address space so it is read and written like memory, pages loaded on demand by page faults.', duration: 13000 },
  ],
  Scene,
});
