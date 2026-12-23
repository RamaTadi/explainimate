'use client';
import { Box, Cells, Label, Pointer, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the shell info · the new process (child, then a.out) accent · the kernel / loader muted
 *   data read from disk warning · a page fault danger · pages in RAM, running code, exit 0 success
 * PIDs are illustrative.
 */

const STAGES = ['shell reads ./a.out', 'fork: copy the shell', 'exec: swap in a.out', 'map file + libraries', 'set up stack, jump', 'page fault: load code', 'main runs', 'exit; shell wakes'];
// which stage is lit at each step
const STAGE_AT: Record<number, number> = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 3, 5: 4, 6: 5, 7: 6, 8: 7 };

const MX = 390;
const MCELL = 108;
const MGAP = 6;
const MY = 450;
const REGIONS = ['code', 'data', 'libc', 'heap', 'stack'];
const mx = (i: number) => cellX(MX, i, MCELL, MGAP);
const SHELL: [number, number] = [520, 230];
const CHILD: [number, number] = [830, 230];
const DISK: [number, number] = [520, 640];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chain = s <= 8;
  const lit = STAGE_AT[s] ?? -1;
  const execd = s >= 2 && s <= 8;
  const mapped = s >= 3 && s <= 7;

  // memory map: which regions are mapped (exist) and which are actually in RAM
  const inRam = new Set<number>();
  if (s >= 5 && s <= 8) inRam.add(4); // stack built by the kernel
  if (s >= 6 && s <= 8) inRam.add(0); // code page faulted in
  if (s >= 7 && s <= 8) {
    inRam.add(1);
    inRam.add(2);
  }
  const shown = s >= 4 ? REGIONS : REGIONS.map((r, i) => (i === 2 ? '' : r));
  const hl: Record<number, Tone> = {};
  inRam.forEach((i) => (hl[i] = 'success'));
  if (s === 6) hl[0] = 'danger';
  const dim = [0, 1, 2, 3, 4].filter((i) => !inRam.has(i) && !(s === 6 && i === 0));

  return (
    <>
      <SceneTitle sub="shell, kernel and hardware hand the job along">running ./a.out</SceneTitle>

      {/* the chain of stages */}
      {STAGES.map((t, i) => (
        <Box key={t} x={160} y={175 + i * 64} w={270} h={50} label={t} labelSize="sm" tone={i === lit ? 'accent' : i < lit ? 'success' : 'muted'} fill={i === lit ? 'soft' : 'none'} show={chain} delay={s === 0 ? i * 0.08 : 0} glow={i === lit} />
      ))}

      {/* processes */}
      <Box x={SHELL[0]} y={SHELL[1]} w={230} h={90} tag="PID 100" label="shell" sub={s >= 1 && s <= 7 ? 'waiting in wait()' : s === 8 ? 'prints the next prompt' : 'reads your command'} labelSize="sm" tone="info" fill="soft" show={chain} glow={s === 8} glowTone="info" />
      {s === 1 && <Travel key="fork" path={[[SHELL[0] + 115, SHELL[1]], [CHILD[0] - 115, CHILD[1]]]} label="fork" size="xs" tone="accent" absorb duration={1} delay={0.3} />}
      <Box x={CHILD[0]} y={CHILD[1]} w={230} h={90} tag="PID 101" label={s === 8 ? 'a.out exited' : execd ? 'a.out' : 'copy of shell'} sub={s === 8 ? 'memory freed' : execd ? (s >= 7 ? 'running main()' : 'same PID, new program') : 'made by fork'} labelSize="sm" tone={s === 8 ? 'muted' : s >= 7 ? 'success' : 'accent'} fill="soft" dashed={s === 8} show={s >= 1 && chain} delay={s === 1 ? 1.2 : 0} glow={s === 2 || s === 7} glowTone={s === 7 ? 'success' : 'accent'} />

      {/* the address space */}
      <Label x={MX} y={MY - 70} size="xs" tone="faint" anchor="start" show={mapped}>
        address space of PID 101 (dim = mapped, not in RAM)
      </Label>
      <Cells x={MX} y={MY} cell={MCELL} gap={MGAP} values={shown} indices={false} highlight={hl} dim={dim} show={mapped} delay={s === 3 ? 0.4 : 0} stagger={0.15} />
      <Label x={mx(2)} y={MY + 70} size="xs" tone="muted" show={s === 4} delay={0.4}>
        dynamic loader maps the C library too
      </Label>
      <Label x={mx(4) - 40} y={MY + 70} size="xs" tone="success" show={s === 5} delay={0.6}>
        arguments on the stack
      </Label>
      <Pointer x={mx(0)} y={MY + 40} dir="up" label="CPU starts here" tone="accent" show={s >= 5 && s <= 7} delay={s === 5 ? 1.2 : 0} />

      {/* disk */}
      <Box x={DISK[0]} y={DISK[1]} w={300} h={70} label="disk" sub="a.out, libc.so" labelSize="sm" tone="muted" fill="surface" show={s >= 2 && chain} />
      {s === 3 && <Label x={800} y={DISK[1]} size="xs" tone="faint" wrap={300} delay={1.4}>
        mapped, but nothing read yet
      </Label>}
      {s === 6 && <Label x={820} y={MY + 95} size="sm" tone="danger" wrap={280} delay={0.3}>
        page fault: code page not in RAM
      </Label>}
      {s === 6 && <Travel key="pf" path={[[DISK[0] + 150, DISK[1] - 20], [mx(0), DISK[1] - 20], [mx(0), MY + 40]]} label="read page" size="xs" tone="warning" absorb duration={1.4} delay={1.4} />}
      {s === 7 && <Label x={800} y={DISK[1]} size="sm" tone="success" mono delay={1}>
        hi
      </Label>}

      {/* exit */}
      {s === 8 && <Travel key="exit" path={[[CHILD[0] - 115, CHILD[1] + 20], [SHELL[0] + 115, SHELL[1] + 20]]} label="exit status 0" size="xs" tone="success" absorb duration={1.2} delay={0.4} />}
      <Label x={680} y={330} size="sm" tone="info" show={s === 8} delay={1.8}>
        wait() returns with status 0
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 9} delay={0.2}>
        The shell forks; the child execs a.out; the kernel maps the file and libraries without reading them; page faults load code on demand; main runs; exit wakes the shell.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From Enter to main()',
  steps: [
    { caption: 'You type `./a.out` and press Enter. Eight hand-offs happen before you see the next prompt. Watch the list on the left light up. First, the **shell** reads the line and finds the file.', duration: 11000 },
    { caption: 'The shell calls **fork()**: the kernel makes a child process, PID 101, a copy of the shell. The parent shell calls **wait()** and sleeps until the child is done.', duration: 11000 },
    { caption: 'The child calls **exec("./a.out")**. The kernel checks the file may be run, throws away the copied shell\'s memory and starts a fresh, empty **address space**. Same PID, new program.', duration: 12000 },
    { caption: 'The kernel reads the file\'s header and **maps** code and data into the address space: page-table entries now point at the file, but are marked "not in RAM". Nothing is read from disk yet.', duration: 12500 },
    { caption: 'a.out calls `printf`, which lives in a **shared library**, the C library. A small **dynamic loader** maps that library the same way and connects the calls to it.', duration: 11000 },
    { caption: 'The kernel builds the **stack**, putting the command-line arguments on it, switches to user mode and points the CPU at the program\'s first instruction.', duration: 10500 },
    {
      caption: 'The CPU fetches that instruction, but its page is not in RAM: a **page fault**. The OS reads the page from disk into a free frame, fixes the page table, and re-runs the instruction. Each new page loads the first time it is touched.',
      duration: 14500,
      checkpoint: {
        prompt: 'The CPU jumps to a.out\'s first instruction. Has the code already been read from disk into RAM?',
        options: ['Yes, exec read the whole file', 'No: the first touch causes a page fault, and the OS loads that page then', 'Yes, fork copied it'],
        answer: 1,
        explanation: 'exec only mapped the file. Pages are loaded on demand: the first access to each one faults, and the OS reads it from disk.',
      },
    },
    { caption: 'Start-up code from the C library calls **main()**. Your program finally runs and prints `hi`, faulting in more pages as it touches them.', duration: 10000 },
    { caption: '`main` returns 0. The process **exits**: the kernel frees its memory and hands the exit status to the parent. The shell\'s wait() returns, and it prints the next prompt.', duration: 11500 },
    { caption: 'The interview answer: the shell forks; the child execs a.out; the kernel maps the file and its libraries without reading them and jumps in; page faults load code on demand; main runs; exit wakes the waiting shell.', duration: 11500 },
  ],
  Scene,
});
