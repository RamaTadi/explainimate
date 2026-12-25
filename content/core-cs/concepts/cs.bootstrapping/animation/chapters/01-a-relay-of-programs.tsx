'use client';
import { Arrow, Box, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   firmware warning · bootloader info · kernel accent · first process and login success
 *   CPU and disk ink · a program being copied (in flight) warning · RAM muted lane
 */

const CHIPS = ['power on', 'firmware', 'bootloader', 'kernel', 'init', 'login'];
const DISK_X = 190;
const DISK_ROWS = { boot: 530, kernel: 595, os: 660 };
const RAM_X = 800;
const SLOTS = { boot: 360, kernel: 450, init: 540, login: 630 };
const CPU = { x: 470, y: 320 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 7;
  const chip = c.pick<number>({ 0: 0, 1: 1, 3: 2, 4: 3, 6: 4, 7: 5 });
  const running = c.pick<string>({ 0: 'nothing', 1: 'firmware', 3: 'bootloader', 4: 'kernel', 6: 'kernel + init' });
  const runTone = c.pick({ 0: 'faint', 1: 'warning', 3: 'info', 4: 'accent', 7: 'success' } as const);

  return (
    <>
      <SceneTitle sub="each small program loads a bigger one">Booting a computer</SceneTitle>

      {/* the relay, as chips */}
      {CHIPS.map((label, i) => (
        <Box key={label} x={100 + i * 160} y={170} w={146} h={46} label={label} labelSize="sm" tone={i === chip ? 'accent' : 'muted'} fill={i === chip ? 'soft' : 'none'} opacity={i <= chip ? 1 : 0.35} show={diagram} glow={i === chip} />
      ))}

      {/* where things live */}
      <Box x={DISK_X} y={320} w={300} h={110} label="firmware" sub="on a chip, survives power-off" labelSize="md" tone="warning" fill={s >= 1 && s <= 3 ? 'soft' : 'surface'} show={diagram} glow={s === 1} glowTone="warning" />
      <Swimlane x={60} y={445} w={260} h={250} title="disk" tone="ink" show={diagram} />
      <Box x={DISK_X} y={DISK_ROWS.boot} w={220} h={50} label="bootloader" labelSize="sm" tone="info" show={diagram} />
      <Box x={DISK_X} y={DISK_ROWS.kernel} w={220} h={50} label="kernel" labelSize="sm" tone="accent" show={diagram} />
      <Box x={DISK_X} y={DISK_ROWS.os} w={220} h={50} label="OS programs" labelSize="sm" tone="success" show={diagram} />

      {/* the CPU and what it runs */}
      <Box x={CPU.x} y={CPU.y} w={180} h={110} tag="CPU" label={running} labelSize="sm" tone={runTone} fill="soft" show={diagram} glow={s === 1 || s === 3 || s === 4} glowTone={runTone} />
      <Arrow from={[DISK_X + 152, 320]} to={[CPU.x - 92, CPU.y]} tone="warning" show={s >= 1 && s <= 3 && diagram} />

      {/* RAM: empty at power-on, filled by the relay */}
      <Swimlane x={640} y={250} w={320} h={445} title="RAM (main memory)" sub={s === 0 ? 'empty at power-on' : 'filled in order'} tone="muted" active={s === 0} show={diagram} />
      <Label x={RAM_X} y={480} size="sm" tone="faint" show={s === 0} delay={0.6}>
        nothing to run
      </Label>
      <Box x={RAM_X} y={SLOTS.boot} w={270} h={64} label="bootloader" labelSize="sm" tone="info" fill="soft" show={c.at(3) && diagram} delay={s === 3 ? 1.6 : 0} />
      <Box x={RAM_X} y={SLOTS.kernel} w={270} h={64} label="kernel" labelSize="sm" tone="accent" fill="soft" show={c.at(4) && diagram} delay={s === 4 ? 1.6 : 0} glow={s === 4 || s === 5} />
      <Box x={RAM_X} y={SLOTS.init} w={270} h={64} label="init (process ID 1)" labelSize="sm" tone="success" fill="soft" show={c.at(6) && diagram} delay={s === 6 ? 1.4 : 0} glow={s === 6} glowTone="success" />
      <Box x={RAM_X} y={SLOTS.login} w={270} h={64} label="services + login" labelSize="sm" tone="success" fill="soft" show={c.at(7) && diagram} delay={s === 7 ? 1.4 : 0} />

      {/* copies travelling disk → RAM */}
      {s === 3 && <Travel key="boot" path={[[DISK_X + 110, DISK_ROWS.boot], [560, DISK_ROWS.boot], [560, SLOTS.boot], [RAM_X - 140, SLOTS.boot]]} label="copy" size="xs" tone="warning" absorb delay={0.3} duration={1.3} />}
      {s === 4 && <Travel key="kern" path={[[DISK_X + 110, DISK_ROWS.kernel], [580, DISK_ROWS.kernel], [580, SLOTS.kernel], [RAM_X - 140, SLOTS.kernel]]} label="copy" size="xs" tone="warning" absorb delay={0.3} duration={1.3} />}
      {s === 6 && <Travel key="init" path={[[DISK_X + 110, DISK_ROWS.os], [600, DISK_ROWS.os], [600, SLOTS.init], [RAM_X - 140, SLOTS.init]]} label="start" size="xs" tone="warning" absorb delay={0.3} duration={1.2} />}
      {s === 7 && <Travel key="login" path={[[RAM_X, SLOTS.init + 34], [RAM_X, SLOTS.login - 34]]} label="starts" size="xs" tone="success" absorb delay={0.3} duration={0.9} />}

      {/* step 2: the hardware check */}
      <Label x={CPU.x} y={470} size="sm" tone="warning" show={s === 2} delay={0.3}>
        {'self-test:\nmemory ✓\nkeyboard ✓\ndisks ✓'}
      </Label>
      {/* step 5: kernel setup */}
      <Label x={CPU.x} y={450} size="sm" tone="accent" wrap={230} show={s === 5} delay={0.3}>
        sets up memory, drivers, file system
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        Booting is a relay: firmware on a chip checks the hardware and loads the bootloader, the bootloader loads the kernel, and the kernel starts the first process, which starts the login screen.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A relay of programs',
  steps: [
    { caption: 'You press the power button. **RAM**, the main memory where running programs live, forgets everything when power is off, so it starts empty. The OS is on the disk, but reading a disk needs a program. Who loads the first program?', duration: 13500 },
    { caption: 'The CPU always starts at the same spot: a program called **firmware**, stored on a chip on the motherboard that keeps its contents without power. On PCs it is the BIOS or UEFI.', duration: 11500 },
    { caption: 'The firmware first checks the hardware: is the memory working, is there a keyboard, which disks exist? This is the **power-on self-test**.', duration: 9500 },
    { caption: 'Next it follows its **boot order** (which disk to try first). It copies a small program, the **bootloader**, from that disk into RAM and jumps to it. The firmware\'s job is done.', duration: 11500 },
    {
      caption: 'The bootloader knows where the **kernel**, the core of the OS, is stored. It copies the kernel into RAM and hands the CPU over to it.',
      duration: 10500,
      checkpoint: {
        prompt: 'The bootloader is now running. What does it load next?',
        options: ['The login screen', 'The kernel, the core of the OS', 'The firmware again'],
        answer: 1,
        explanation: 'The bootloader exists only to find the kernel, copy it into RAM and jump to it. Everything after that is started by the kernel.',
      },
    },
    { caption: 'The kernel takes control of the hardware: it sets up memory management, starts **drivers** (code that talks to each device) and opens the disk\'s file system.', duration: 10000 },
    { caption: 'Then the kernel starts the **first process**, often called init, with process ID 1. Every other program on the machine is started by it or by its descendants.', duration: 10500 },
    { caption: 'init starts the background services and finally the **login screen**. The computer is up: a tiny program pulled up a bigger one, which pulled up the whole OS.', duration: 10000 },
    { caption: 'The interview answer: booting is a relay. Firmware on a chip checks the hardware and loads the bootloader, the bootloader loads the kernel, and the kernel starts the first process, which starts services and login.', duration: 11000 },
  ],
  Scene,
});
