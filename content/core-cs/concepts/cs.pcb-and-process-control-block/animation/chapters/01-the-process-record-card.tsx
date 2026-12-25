'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   process A info · process B success · the CPU ink · the kernel's process table accent
 *   register values being saved or loaded (in flight) warning
 * PIDs, line numbers and register values are illustrative.
 */

const CPU = { x: 500, y: 205 };
const TY = 375;
const AX = 32;
const BX = 590;
const COLW = [235, 145];

function pcbRows(name: 'A' | 'B', state: string) {
  return name === 'A'
    ? [['PID', '412'], ['state', state], ['program counter', 'line 7'], ['registers', 'r1=42 …'], ['memory info', "A's map"], ['open files', 'notes.txt']]
    : [['PID', '587'], ['state', state], ['program counter', 'line 3'], ['registers', 'r1=9 …'], ['memory info', "B's map"], ['open files', 'log.txt']];
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const aState = s >= 4 ? 'ready' : 'running';
  const bState = s >= 5 ? 'running' : 'ready';
  const cpu = c.pick<{ label: string; tone: Tone }>({ 0: { label: 'A: line 7, r1=42 …', tone: 'info' }, 4: { label: '(saved)', tone: 'faint' }, 5: { label: 'B: line 3, r1=9 …', tone: 'success' } });
  const saveRows: Record<number, Tone> = s === 4 ? { 1: 'warning', 2: 'warning', 3: 'warning' } : {};
  const loadRows: Record<number, Tone> = s === 5 ? { 1: 'warning', 2: 'warning', 3: 'warning' } : {};

  return (
    <>
      <SceneTitle sub="what the kernel remembers about each process">The process control block</SceneTitle>

      <Box x={CPU.x} y={CPU.y} w={440} h={96} tag="CPU registers (one core)" label={cpu.label} labelSize="sm" mono tone={cpu.tone} fill="soft" show={diagram} delay={s === 4 ? 1.2 : s === 5 ? 1.4 : 0} glow={s === 0 || s === 5} glowTone={cpu.tone} />

      {/* step 0: two processes, one core */}
      <Box x={250} y={470} w={340} h={90} label="process A" sub="running now" tone="info" fill="soft" show={s === 0} delay={0.3} />
      <Box x={750} y={470} w={340} h={90} label="process B" sub="waiting for its turn" tone="success" fill="soft" show={s === 0} delay={0.6} />
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 0} delay={1.2}>
        While A runs, who remembers where B stopped?
      </Label>

      {/* the process table and the two cards */}
      <Swimlane x={22} y={280} w={956} h={430} title="process table (kernel memory)" tone="accent" active={s === 2} show={diagram && c.at(2)} />
      <Table x={AX} y={TY} columns={['PCB of A', '']} colW={COLW} rowH={46} rows={pcbRows('A', aState)} highlightRows={saveRows} show={diagram && c.at(1)} stagger={s === 1 ? 0.35 : 0} />
      <Table x={BX} y={TY} columns={['PCB of B', '']} colW={COLW} rowH={46} rows={pcbRows('B', bState)} highlightRows={loadRows} show={diagram && c.at(2)} delay={s === 2 ? 0.6 : 0} stagger={s === 2 ? 0.1 : 0} />

      {/* step 3: the timer says switch */}
      <Label x={860} y={CPU.y} size="sm" tone="warning" wrap={220} show={s === 3} delay={0.3}>
        timer: A&apos;s turn is over, switch to B
      </Label>

      {/* step 4: save A, step 5: load B */}
      {s === 4 && <Travel key="save" path={[[CPU.x - 120, CPU.y + 50], [CPU.x - 120, 330], [AX + 300, 330], [AX + 300, TY + 60]]} label="save A's registers" size="xs" tone="warning" absorb glow duration={1.2} delay={0.2} />}
      {s === 5 && <Travel key="load" path={[[BX + 60, TY + 60], [BX + 60, 330], [CPU.x + 120, 330], [CPU.x + 120, CPU.y + 50]]} label="load B's registers" size="xs" tone="warning" absorb glow duration={1.2} delay={0.2} />}

      <Label x={500} y={380} size="md" wrap={820} show={s === 6} delay={0.2}>
        A PCB is the kernel&apos;s record card for one process: PID, state, saved registers and program counter, memory info, open files. Switching saves into one card and loads from another.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The process record card',
  steps: [
    { caption: 'One CPU core runs one process at a time. Right now its **registers**, the tiny storage slots inside the CPU, hold process A\'s values. Process B waits. Who remembers where B stopped?', duration: 11000 },
    { caption: 'The kernel keeps a record card for every process: the **process control block** (PCB). Its ID (PID), its state, the **program counter** (the next instruction), its other registers, where its memory is, and its open files.', duration: 13000 },
    { caption: 'Process B has a card too. All the cards live in the kernel\'s own memory, in the **process table**. Tools like `ps` or Task Manager read from it; programs cannot change it.', duration: 11000 },
    { caption: 'A timer fires: A\'s turn is over and B should run. But the CPU has only one set of registers, and they are full of A\'s values.', duration: 9000 },
    { caption: 'Step one: the kernel **saves** the CPU\'s registers, including the program counter "line 7", into A\'s PCB, and marks A as **ready**. Nothing about A is lost.', duration: 10500 },
    {
      caption: 'Step two: the kernel **loads** B\'s saved registers from B\'s PCB into the CPU and marks B **running**. B carries on at line 3, exactly where it stopped. This save-and-load is a **context switch**.',
      duration: 12500,
      checkpoint: {
        prompt: 'A has been saved. How does the CPU know where B should continue?',
        options: ['B starts again from its first line', 'From the program counter saved in B\'s PCB', 'The CPU guesses from A\'s registers'],
        answer: 1,
        explanation: 'When B was last paused, its program counter and registers were saved into its PCB. Loading them back puts B exactly where it left off.',
      },
    },
    { caption: 'The interview answer: a PCB is the kernel\'s record card for one process: PID, state, saved registers and program counter, memory information, open files and scheduling data. A switch saves into one card and loads from another.', duration: 11500 },
  ],
  Scene,
});
