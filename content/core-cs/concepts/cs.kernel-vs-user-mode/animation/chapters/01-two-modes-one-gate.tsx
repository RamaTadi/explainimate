'use client';
import { Box, Label, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user mode and apps info · kernel mode and the kernel accent · hardware ink
 *   a request or data in flight warning · blocked action danger · the allowed gate success
 */

const WALL_Y = 400;
const GATE_X = 500;
const APP_A = { x: 270, y: 290 };
const APP_B = { x: 760, y: 290 };
const KERNEL = { x: 500, y: 530 };
const DISK = { x: 500, y: 690 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 7;
  const kernelMode = s === 2 || s === 5;
  const mode = c.pick<string>({ 0: 'user', 2: 'kernel', 3: 'user', 5: 'kernel', 6: 'user' });

  return (
    <>
      <SceneTitle sub="programs may not touch hardware; they must ask">Kernel mode vs user mode</SceneTitle>

      {/* the two zones */}
      <Swimlane x={40} y={150} w={920} h={230} title="user mode" sub="your programs: limited" tone="info" active={s === 1} show={diagram} />
      <Swimlane x={40} y={420} w={920} h={220} title="kernel mode" sub="the kernel: full access" tone="accent" active={kernelMode} show={diagram} />

      {/* the wall with one gate */}
      <Box x={250} y={WALL_Y} w={420} h={10} radius={4} tone={s === 3 ? 'danger' : 'muted'} fill="solid" show={diagram} glow={s === 3} glowTone="danger" />
      <Box x={750} y={WALL_Y} w={420} h={10} radius={4} tone={s === 3 ? 'danger' : 'muted'} fill="solid" show={diagram} />
      <Label x={GATE_X} y={WALL_Y} size="xs" tone={s >= 4 && s <= 7 ? 'success' : 'faint'} show={diagram}>
        gate
      </Label>

      {/* the CPU's mode flag */}
      <Box x={850} y={232} w={170} h={64} tag="CPU mode flag" label={mode} labelSize="sm" mono tone={mode === 'kernel' ? 'accent' : 'info'} fill="soft" show={diagram} glow={s === 0 || s === 5 || s === 6} glowTone={mode === 'kernel' ? 'accent' : 'info'} />

      {/* actors */}
      <Box x={APP_A.x} y={APP_A.y} w={220} h={80} label="app A" sub="a Python script" tone="info" fill="soft" show={diagram} glow={s === 1} glowTone="info" />
      <Box x={APP_B.x - 120} y={APP_B.y + 10} w={180} h={70} label="app B" tone="info" fill="soft" show={diagram} />
      <Box x={KERNEL.x} y={KERNEL.y} w={340} h={90} label="kernel" sub="core of the OS" tone="accent" fill="soft" show={diagram} glow={s === 2 || s === 5} />
      <Box x={DISK.x} y={DISK.y} w={220} h={56} label="disk (hardware)" labelSize="sm" tone="ink" show={diagram} />

      {/* step 1: ordinary work is fine */}
      <Label x={APP_A.x} y={APP_A.y + 70} size="xs" tone="success" show={s === 1} delay={0.5}>
        math, functions, own memory: fine
      </Label>

      {/* step 3: a direct attempt is blocked */}
      {s === 3 && <Travel key="direct" path={[[APP_A.x - 60, APP_A.y + 40], [APP_A.x - 60, WALL_Y - 14]]} label="drive disk!" size="xs" tone="danger" duration={0.9} delay={0.3} />}
      <Label x={APP_A.x + 110} y={WALL_Y - 34} size="sm" tone="danger" show={s === 3} delay={1.3}>
        refused
      </Label>
      <Label x={815} y={KERNEL.y} size="sm" tone="danger" wrap={250} show={s === 3} delay={1.7}>
        the kernel takes over and stops it
      </Label>

      {/* steps 4-6: the request goes through the gate */}
      {s === 4 && <Travel key="ask" path={[[APP_A.x + 112, APP_A.y], [GATE_X, APP_A.y], [GATE_X, KERNEL.y - 48]]} label="please read notes.txt" size="xs" tone="warning" absorb duration={1.6} delay={0.3} />}
      <Label x={815} y={KERNEL.y} size="sm" tone="accent" wrap={250} show={s === 5} delay={0.2}>
        check: is this app A's file? yes
      </Label>
      {s === 5 && <Travel key="disk" path={[[KERNEL.x, KERNEL.y + 46], [DISK.x, DISK.y - 30]]} label="read" size="xs" tone="warning" absorb duration={0.7} delay={1.2} />}
      {s === 6 && <Travel key="back" path={[[GATE_X, KERNEL.y - 48], [GATE_X, APP_A.y], [APP_A.x + 112, APP_A.y]]} label="file contents" size="xs" tone="warning" absorb duration={1.5} delay={0.3} />}

      {/* step 7: why */}
      <Label x={815} y={KERNEL.y} size="sm" tone="muted" wrap={250} show={s === 7}>
        a crash in app A cannot reach app B or the disk
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        The kernel runs in kernel mode with full access. Programs run in user mode, where privileged actions are refused; they ask the kernel through one checked gate, the system call.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Two modes, one gate',
  steps: [
    { caption: 'The CPU, the chip that runs instructions, keeps a **mode flag**. It is either in **user mode** or in **kernel mode**, and that flag decides what the running code is allowed to do.', duration: 11000 },
    { caption: 'Your programs, like this Python script, run in **user mode**. Math, function calls and using their own memory run at full speed. That is almost everything a program does.', duration: 10500 },
    { caption: 'The **kernel**, the core of the operating system, runs in **kernel mode**. There every instruction is allowed: talking to the disk and network, and deciding who owns which memory.', duration: 11000 },
    {
      caption: 'App A tries to drive the disk itself. The CPU sees a **privileged** instruction in user mode and refuses. Control jumps to the kernel, which normally stops app A.',
      duration: 11000,
      checkpoint: {
        prompt: 'App A, in user mode, tries to talk to the disk directly. What happens?',
        options: ['It works, just more slowly', 'The CPU refuses and the kernel takes over', 'The disk is damaged'],
        answer: 1,
        explanation: 'Privileged instructions are only allowed in kernel mode. In user mode the CPU refuses them and hands control to the kernel, which usually ends the program.',
      },
    },
    { caption: 'The right way: app A **asks** the kernel. A special instruction, the **system call**, switches the CPU to kernel mode and jumps to an entry point the kernel chose. That is the only gate.', duration: 11500 },
    { caption: 'Now in kernel mode, the kernel **checks** the request: is this app A\'s file, is it allowed? Only then does it read the disk.', duration: 9500 },
    { caption: 'The kernel switches the CPU back to user mode and hands the data to app A. To the Python script it looked like one line: `open("notes.txt").read()`.', duration: 10500 },
    { caption: 'Why two modes? **Protection.** A buggy or hostile program cannot crash the machine, seize a device or read app B\'s memory, because every privileged action passes the kernel\'s checks.', duration: 11000 },
    { caption: 'The interview answer: the kernel runs in kernel mode with full access; programs run in user mode, where privileged actions are refused. They ask the kernel through a system call, one checked gate.', duration: 11000 },
  ],
  Scene,
});
