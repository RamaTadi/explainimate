'use client';
import { Box, Cells, Label, Pointer, SceneTitle, Swimlane, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the program (user mode) info · the kernel and its handler accent · devices ink
 *   the interrupt signal in flight warning · the saved place success
 */

const PX = 80;
const PCELL = 64;
const PGAP = 12;
const PY = 255;
const HX = 80;
const HY = 545;
const PROG = ['1', '2', '3', '4', '5', '6', '7', '8'];
const HAND = ['h1', 'h2', 'h3'];
const KEYB = { x: 875, y: 255 };
const SAVED = { x: 875, y: 545 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const inHandler = s === 3 || s === 4;
  // where the program pointer sits, and what it means
  const ptr = c.pick<number>({ 0: 1, 1: 2, 2: 3 });
  const ptrLabel = c.pick<string>({ 0: 'now', 2: 'next', 5: 'resume' });
  const hNext = c.pick<number>({ 0: 0, 4: 2 });
  const progHl: Record<number, Tone> = {};
  if (diagram && s <= 1) progHl[ptr] = 'info';
  if (s === 5) progHl[3] = 'success';
  const handHl: Record<number, Tone> = inHandler ? { [hNext]: 'accent' } : {};

  return (
    <>
      <SceneTitle sub="hardware taps the CPU on the shoulder">Interrupts</SceneTitle>

      <Swimlane x={40} y={150} w={720} h={210} title="user mode: the CPU runs your program" tone="info" active={!inHandler} dim={inHandler} show={diagram} />
      <Swimlane x={40} y={400} w={720} h={250} title="kernel mode" tone="accent" active={inHandler} show={diagram} />

      {/* the program's instructions */}
      <Cells x={PX} y={PY} cell={PCELL} gap={PGAP} indices={false} values={PROG} keys={PROG} highlight={progHl} dim={s <= 2 ? PROG.map((_, i) => i).filter((i) => i < ptr) : []} show={diagram} />
      <Pointer x={cellX(PX, ptr, PCELL, PGAP)} y={PY + 38} dir="up" label={ptrLabel} tone={s === 5 ? 'success' : 'info'} length={30} show={diagram && !inHandler} />

      {/* the handler's instructions */}
      <Cells x={HX} y={HY} cell={PCELL} gap={PGAP} indices={false} values={HAND} keys={HAND} highlight={handHl} show={diagram && c.at(3)} delay={s === 3 ? 1.3 : 0} />
      <Label x={HX} y={HY - 58} size="sm" anchor="start" tone="accent" show={diagram && c.at(3)} delay={s === 3 ? 1.5 : 0}>
        keyboard handler
      </Label>
      <Pointer x={cellX(HX, hNext, PCELL, PGAP)} y={HY + 38} dir="up" label="now" tone="accent" length={30} show={inHandler} delay={s === 3 ? 1.6 : 0} />
      <Label x={HX + 3 * (PCELL + PGAP) + 20} y={HY} size="sm" anchor="start" tone="accent" show={s === 4} delay={0.6}>
        {"read 'a' → buffer"}
      </Label>

      {/* the interrupt table */}
      <Table
        x={430}
        y={470}
        columns={['signal', 'runs']}
        colW={[130, 190]}
        rowH={42}
        rows={[
          ['keyboard', 'key handler'],
          ['timer', 'scheduler'],
          ['disk', 'disk handler'],
        ]}
        highlightRows={{ 0: 'accent' }}
        show={s === 3}
        delay={0.3}
      />

      {/* devices and saved state */}
      <Box x={KEYB.x} y={KEYB.y} w={170} h={80} label="keyboard" sub="device" tone="ink" show={diagram} glow={s === 1} glowTone="warning" />
      {s === 1 && <Travel key="irq" path={[[KEYB.x - 88, KEYB.y], [cellX(PX, 7, PCELL, PGAP) + 40, KEYB.y - 60], [cellX(PX, 2, PCELL, PGAP), PY - 40]]} label="interrupt!" size="xs" tone="warning" glow absorb duration={1.3} delay={0.5} />}
      <Box x={SAVED.x} y={SAVED.y} w={170} h={110} tag="saved place" label="next = 4" sub="+ registers" mono labelSize="sm" tone="success" fill="soft" show={diagram && c.at(2)} delay={s === 2 ? 1.2 : 0} glow={s === 2 || s === 5} glowTone="success" />
      {s === 2 && <Travel key="save" path={[[cellX(PX, 3, PCELL, PGAP), PY + 40], [cellX(PX, 3, PCELL, PGAP), 380], [SAVED.x, 380], [SAVED.x, SAVED.y - 56]]} label="save" size="xs" tone="success" absorb duration={1.1} delay={0.2} />}
      {s === 5 && <Travel key="restore" path={[[SAVED.x, SAVED.y - 56], [SAVED.x, 380], [cellX(PX, 3, PCELL, PGAP), 380], [cellX(PX, 3, PCELL, PGAP), PY + 40]]} label="restore" size="xs" tone="success" absorb duration={1.1} delay={0.2} />}

      {/* step 6: interrupt vs trap vs exception */}
      <Table
        x={40}
        y={170}
        columns={['kind', 'caused by', 'example']}
        colW={[190, 330, 400]}
        rowH={70}
        rows={[
          ['interrupt', 'a device, any moment', 'key press, timer tick'],
          ['trap', 'the program, on purpose', 'a system call'],
          ['exception', 'an instruction that failed', 'divide by zero'],
        ]}
        highlightRows={{ 0: 'warning' }}
        show={s === 6}
      />
      <Label x={500} y={500} size="sm" tone="muted" wrap={840} show={s === 6} delay={0.8}>
        All three pause the flow and run kernel code. They differ in who causes them.
      </Label>

      {/* step 7: the timer */}
      <Box x={250} y={370} w={300} h={110} label="timer" sub="ticks many times a second" tone="ink" show={s === 7} />
      <Box x={750} y={370} w={300} h={110} label="kernel" sub="gets the CPU back" tone="accent" fill="soft" show={s === 7} delay={0.6} />
      {s === 7 && [0, 1, 2].map((i) => <Travel key={`tick${i}`} path={[[402, 370], [598, 370]]} label="tick" size="xs" tone="warning" absorb duration={0.7} delay={0.4 + i * 1.1} />)}
      <Label x={500} y={520} size="sm" tone="muted" wrap={820} show={s === 7} delay={1.2}>
        Even a program stuck in an endless loop is paused, so one CPU can be shared.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        An interrupt is a hardware signal: the CPU finishes the current instruction, saves its place, runs the kernel's handler, then restores its place and resumes.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pause, handle, resume',
  steps: [
    { caption: 'The CPU runs a program one instruction at a time; the pointer marks the one running now. How does it notice a key press? It could **poll**: check the keyboard over and over. That wastes time on "nothing yet".', duration: 12000 },
    { caption: 'Instead the device speaks up. You press "a", and the keyboard sends an **interrupt**: a signal on a wire that says "I need attention". It can arrive at any moment, here in the middle of instruction 3.', duration: 11500 },
    { caption: 'The CPU **finishes** instruction 3, then **saves its place**: the next instruction is 4, plus the values in its registers (tiny storage slots inside the CPU).', duration: 10500 },
    { caption: 'It switches to **kernel mode** and looks up the signal in a table the kernel set up: keyboard → key handler. It jumps to that **handler**, a short piece of kernel code.', duration: 11000 },
    { caption: 'The handler runs: it reads the key "a" from the keyboard and puts it in a buffer for whichever program wants it. Handlers are kept short.', duration: 9500 },
    {
      caption: 'The CPU **restores** the saved place, drops back to user mode and continues at instruction 4. The program never noticed it was paused.',
      duration: 10000,
      checkpoint: {
        prompt: 'The handler is done. Where does the CPU continue?',
        options: ['At instruction 1, restarting the program', 'At instruction 4, using the saved place', 'At instruction 3, running it again'],
        answer: 1,
        explanation: 'Instruction 3 was finished before the switch, and the saved place says the next one is 4. Restoring it lets the program carry on as if nothing happened.',
      },
    },
    { caption: 'Interrupt vs trap vs exception: all three pause the flow and run kernel code, but the cause differs. A **device** (interrupt), the program **on purpose** (trap, a system call), or a **failed instruction** (exception).', duration: 12500 },
    { caption: 'One device matters most: the **timer**. It interrupts many times a second, so the kernel always gets the CPU back, even from an endless loop. That is how one CPU is shared fairly.', duration: 11000 },
    { caption: 'The interview answer: an interrupt is a hardware signal. The CPU finishes the current instruction, saves its place, runs the kernel\'s handler in kernel mode, then restores its place and resumes.', duration: 10500 },
  ],
  Scene,
});
