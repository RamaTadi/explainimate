'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Timeline, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   process A info · process B accent · CPU core ink
 *   saved register values in flight warning · switch overhead danger · timer interrupt muted
 */

const REG_Y = [268, 322, 376];
const REG_MID = 322;
const A_REGS = ['PC = line 12', "SP = A's stack", 'x = 7'];
const B_REGS = ['PC = line 40', "SP = B's stack", 'y = 2'];
const PCB_Y = 590;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cpu = s <= 4;
  const aRegs = s <= 2;
  const bRegs = s >= 3 && s <= 4;
  const cpuSub = c.pick<string>({ 0: 'running: A', 1: 'kernel takes over', 3: 'loading B', 4: 'running: B' });

  return (
    <>
      <SceneTitle sub="pause one process, resume another">Context switch</SceneTitle>

      {/* the CPU core and its registers */}
      <Swimlane x={320} y={160} w={360} h={265} title="CPU core" sub={cpuSub} tone={s === 1 || s === 2 || s === 3 ? 'danger' : 'ink'} active={s === 0 || s === 4} show={cpu} />
      {A_REGS.map((r, i) => (
        <Box key={`a${i}`} x={500} y={REG_Y[i]} w={300} h={44} label={r} mono labelSize="sm" tone="info" fill="soft" show={cpu && aRegs} />
      ))}
      {B_REGS.map((r, i) => (
        <Box key={`b${i}`} x={500} y={REG_Y[i]} w={300} h={44} label={r} mono labelSize="sm" tone="accent" fill="soft" show={cpu && bRegs} delay={s === 3 ? 1.5 + i * 0.1 : 0} />
      ))}
      <Label x={500} y={448} size="xs" tone="faint" show={s === 0}>
        registers: the CPU&apos;s tiny, fast slots · PC = next instruction
      </Label>

      {/* step 1: the timer interrupt */}
      {s === 1 && <Travel key="timer" path={[[60, 268], [310, 268]]} label="timer: time is up" size="xs" tone="muted" absorb delay={0.3} duration={1.2} />}

      {/* the two process control blocks */}
      <Box x={190} y={PCB_Y} w={320} h={150} tag="PCB of A" label={s === 0 ? 'running' : 'ready'} labelSize="sm" tone="info" fill={s === 0 ? 'soft' : 'surface'} show={cpu} glow={s === 2} glowTone="warning" />
      <Label x={190} y={PCB_Y + 36} size="xs" tone="muted" mono show={cpu && s >= 2} delay={s === 2 ? 1.5 : 0}>
        saved: PC=12 · x=7
      </Label>
      <Box x={810} y={PCB_Y} w={320} h={150} tag="PCB of B" label={s === 4 ? 'running' : 'ready'} labelSize="sm" tone="accent" fill={s === 4 ? 'soft' : 'surface'} show={cpu} glow={s === 3} glowTone="warning" />
      <Label x={810} y={PCB_Y + 36} size="xs" tone="muted" mono show={cpu && s <= 3}>
        saved: PC=40 · y=2
      </Label>
      <Label x={500} y={710} size="xs" tone="faint" show={s === 0}>
        PCB = process control block, the kernel&apos;s record of each process
      </Label>

      {/* step 2: save A, step 3: load B */}
      {s === 2 && <Travel key="save" path={[[350, REG_MID], [190, REG_MID], [190, PCB_Y - 80]]} label="A's registers" size="xs" tone="warning" absorb delay={0.3} duration={1.2} />}
      {s === 3 && <Travel key="load" path={[[810, PCB_Y - 80], [810, REG_MID], [650, REG_MID]]} label="B's registers" size="xs" tone="warning" absorb delay={0.3} duration={1.2} />}
      <Label x={500} y={710} size="sm" tone="accent" show={s === 4} delay={0.4}>
        B carries on from line 40, as if it never stopped
      </Label>

      {/* step 5: the overhead on a time line */}
      <Timeline
        x={70}
        y={260}
        w={860}
        laneH={90}
        domain={[0, 100]}
        lanes={[
          {
            id: 'cpu',
            label: 'CPU core',
            segments: [
              { start: 0, end: 30, tone: 'info', label: 'A runs' },
              { start: 30, end: 37, tone: 'danger', label: 'sw' },
              { start: 37, end: 67, tone: 'accent', label: 'B runs' },
              { start: 67, end: 74, tone: 'danger', label: 'sw' },
              { start: 74, end: 100, tone: 'info', label: 'A runs' },
            ],
          },
        ]}
        show={s === 5}
      />
      <Label x={500} y={420} size="sm" tone="danger" wrap={820} show={s === 5} delay={1}>
        sw = switch: the kernel saves, picks and loads; no user code runs
      </Label>
      <Label x={500} y={480} size="xs" tone="faint" show={s === 5} delay={1}>
        segment lengths are illustrative
      </Label>

      {/* step 6: cold caches */}
      <Box x={500} y={300} w={460} h={90} tag="cache: small fast memory next to the CPU" label="still full of A's data" labelSize="sm" tone="info" fill="soft" show={s === 6} />
      <Box x={500} y={560} w={460} h={90} label="main memory (much slower)" labelSize="sm" tone="muted" show={s === 6} delay={0.2} />
      {s === 6 && <Travel key="refill" path={[[500, 512], [500, 348]]} label="B's data" size="xs" tone="accent" absorb delay={0.8} duration={1.8} />}
      <Label x={500} y={430} size="sm" tone="muted" show={s === 6} delay={2.6}>
        B runs slowly at first, waiting for its data
      </Label>

      {/* step 7: thread vs process switch */}
      <Table
        x={70}
        y={190}
        columns={['what changes', 'thread switch', 'process switch']}
        colW={[300, 290, 290]}
        rowH={68}
        rows={[
          ['registers, stack', 'yes', 'yes'],
          ['memory map', 'no (shared)', 'yes'],
          ['cached data useful', 'mostly', 'little'],
        ]}
        highlightCols={{ 1: 'success' }}
        show={s === 7}
      />
      <Label x={500} y={510} size="sm" tone="success" show={s === 7} delay={0.6}>
        same process, same memory: a thread switch is cheaper
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        A context switch saves the running process&apos;s registers into its PCB and loads the next one&apos;s. The CPU does no useful work meanwhile, and caches start cold.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Save A, load B',
  steps: [
    { caption: 'Process A is running on a CPU core. Its progress lives in the CPU\'s **registers**: tiny, fast slots holding the **program counter** (PC, the next instruction), the stack pointer (SP) and working values. Together they are A\'s **context**.', duration: 13000 },
    { caption: 'A\'s time slice is up: a timer **interrupt** stops A and hands the core to the kernel. (A process that has to wait, for example for a disk read, gives up the core the same way.)', duration: 11000 },
    { caption: 'The kernel **saves** A\'s registers into A\'s **process control block** (PCB), the kernel\'s record of each process. A becomes ready: it will need the core again later.', duration: 11000 },
    {
      caption: 'The kernel picks B and **loads** B\'s registers from B\'s PCB, where they were saved the last time B stopped. It also switches to B\'s memory.',
      duration: 11000,
      checkpoint: {
        prompt: 'The kernel wants to run B next. Where do B\'s register values come from?',
        options: ['B starts again from its first line', 'From B\'s process control block, saved when B last stopped', 'They are copied from A'],
        answer: 1,
        explanation: 'Every switch saves the outgoing process\'s registers in its PCB. Loading them back lets B resume exactly where it was.',
      },
    },
    { caption: 'The CPU jumps to B\'s saved program counter, line 40. B continues exactly where it stopped, unaware it was ever paused. Later the same steps in reverse resume A at line 12.', duration: 11000 },
    { caption: 'Why it is costly, part one: during each switch the kernel saves, picks and loads, and **no user code runs**. That time is pure overhead, and it grows with how often you switch.', duration: 11000 },
    { caption: 'Part two, hidden: the CPU\'s **cache**, a small fast memory next to it, still holds A\'s data. B\'s data must come from slower main memory first, so B runs slowly right after the switch.', duration: 12000 },
    { caption: 'Thread vs process. Threads of one process share memory, so a **thread switch** only swaps registers and stacks, and much cached data stays useful. A process switch also changes the whole memory map, so it costs more.', duration: 12500 },
    { caption: 'The interview answer: a context switch saves the running process\'s registers into its PCB and loads the next one\'s. It costs CPU time with no useful work plus cold caches; thread switches are cheaper.', duration: 10000 },
  ],
  Scene,
});
