'use client';
import { Box, CodeBlock, Label, codeLineY, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   user mode and the program info · kernel mode and the kernel accent · hardware ink
 *   the request going down warning · data coming back success
 */

const CODE = `import os
fd = os.open("notes.txt", os.O_RDONLY)
data = os.read(fd, 100)
os.close(fd)`;

const U = 215;
const K = 620;
const TOP = 500;
const BOT = 640;
const WALL_X = 418;
const DISK = { x: 895, y: BOT };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const kernelMode = s >= 2 && s <= 4;
  const hl = c.pick<number[]>({ 0: [3], 6: [] });

  return (
    <>
      <SceneTitle sub="how a program asks the kernel for help">System calls</SceneTitle>

      <CodeBlock x={30} y={140} w={940} lineH={42} code={CODE} highlight={hl} focus show={diagram} />
      <Label x={740} y={codeLineY(140, 3)} size="sm" tone="success" mono show={s === 5} delay={1.8}>
        {"→ data = b'hello\\n'"}
      </Label>

      {/* the two modes, side by side, with the trap wall between */}
      <Swimlane x={30} y={400} w={370} h={330} title="user mode" tone="info" active={!kernelMode} show={diagram} />
      <Swimlane x={436} y={400} w={370} h={330} title="kernel mode" tone="accent" active={kernelMode} show={diagram} />
      <Box x={WALL_X} y={565} w={8} h={330} radius={4} tone={s === 2 ? 'warning' : 'muted'} fill="solid" show={diagram} />
      <Label x={WALL_X} y={385} size="xs" tone={s === 2 ? 'warning' : 'faint'} show={diagram}>
        trap
      </Label>

      {/* user side */}
      <Box x={U} y={TOP} w={320} h={64} label="os.read(fd, 100)" sub={s === 4 ? 'program waits…' : 'the program'} labelSize="sm" mono tone="info" fill="soft" show={diagram} glow={s === 0 || s === 5} glowTone="info" />
      <Box x={U} y={BOT} w={320} h={64} tag="CPU registers" label='"read", fd, 100' labelSize="sm" mono tone="warning" fill="surface" show={diagram && c.at(1)} delay={s === 1 ? 0.8 : 0} glow={s === 1} glowTone="warning" />
      {s === 1 && <Travel key="args" path={[[U, TOP + 34], [U, BOT - 34]]} label="request" size="xs" tone="warning" absorb duration={0.7} delay={0.2} />}

      {/* kernel side */}
      <Box x={K} y={TOP} w={320} h={64} label="system-call handler" labelSize="sm" tone="accent" fill="soft" show={diagram && c.at(2)} delay={s === 2 ? 1.1 : 0} glow={s === 2 || s === 3} />
      {s === 2 && <Travel key="trap" path={[[U + 162, BOT], [WALL_X, BOT], [WALL_X, TOP], [K - 162, TOP]]} label="trap!" size="xs" tone="warning" absorb glow duration={1.2} delay={0.3} />}
      <Box x={K} y={BOT} w={320} h={64} label="kernel read code" labelSize="sm" tone="accent" fill="surface" show={diagram && c.at(3)} delay={s === 3 ? 0.9 : 0} glow={s === 4} />
      <Label x={K} y={BOT + 60} size="xs" tone="accent" show={s === 3} delay={1.3}>
        check: is fd open in this program? yes
      </Label>
      {s === 3 && <Travel key="look" path={[[K, TOP + 34], [K, BOT - 34]]} label="look up read" size="xs" tone="warning" absorb duration={0.7} delay={0.3} />}

      {/* disk */}
      <Box x={DISK.x} y={DISK.y} w={140} h={70} label="disk" sub="hardware" tone="ink" show={diagram} glow={s === 4} glowTone="ink" />
      {s === 4 && <Travel key="d1" path={[[K + 162, BOT - 14], [DISK.x - 72, BOT - 14]]} label="get" size="xs" tone="warning" absorb duration={0.6} delay={0.3} />}
      {s === 4 && <Travel key="d2" path={[[DISK.x - 72, BOT + 14], [K + 162, BOT + 14]]} label="bytes" size="xs" tone="success" absorb duration={0.6} delay={1.3} />}

      {/* step 5: back up with the data */}
      {s === 5 && <Travel key="up" path={[[K - 162, BOT], [WALL_X, BOT - 50], [WALL_X, TOP], [U + 162, TOP]]} label="data + result" size="xs" tone="success" absorb glow duration={1.4} delay={0.3} />}

      {/* step 6: common calls */}
      <Table
        x={90}
        y={170}
        columns={['job', 'system calls']}
        colW={[260, 560]}
        rowH={66}
        rows={[
          ['files', 'open · read · write · close'],
          ['processes', 'fork · exec · exit · wait'],
          ['memory', 'ask the kernel for more memory'],
          ['network', 'socket · send · receive'],
        ]}
        show={s === 6}
      />

      {/* step 7: cost and batching */}
      <Box x={270} y={330} w={400} h={140} label="many prints" sub="collected in a buffer" tone="info" fill="soft" show={s === 7} />
      <Box x={730} y={330} w={400} h={140} label="one write call" sub="one trip into the kernel" tone="accent" fill="soft" show={s === 7} delay={0.8} />
      {s === 7 && <Travel key="batch" path={[[470, 330], [530, 330]]} label="flush" size="xs" tone="warning" absorb duration={0.6} delay={0.5} />}
      <Label x={500} y={500} size="sm" tone="muted" wrap={820} show={s === 7} delay={1.2}>
        A system call costs more than a normal function call: a mode switch plus checks.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        A system call is a program's request to the kernel: put the call and arguments in registers, trap into kernel mode, let the kernel check and do the work, return the result in user mode.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A read, there and back',
  steps: [
    { caption: 'This program opens a file and reads it. In user mode it cannot touch the disk, so `os.read(fd, 100)` must **ask the kernel**. That request is a **system call**. (`fd`, a file descriptor, is the number the kernel gave back to name the open file.)', duration: 13500 },
    { caption: 'A small library function puts the request into the CPU\'s **registers**, tiny storage slots inside the CPU: which call ("read") and its arguments, `fd` and 100 bytes.', duration: 10500 },
    { caption: 'Then it runs a special **trap** instruction. The CPU switches to kernel mode and jumps to the kernel\'s **system-call handler**, an entry point the kernel chose, not the program.', duration: 11000 },
    { caption: 'The handler looks up which kernel code serves "read" and **checks** the arguments. Is `fd` really a file this program opened? Bad requests are refused here.', duration: 10500 },
    { caption: 'The kernel\'s read code fetches the bytes, going to the disk if needed. The program is paused while it waits.', duration: 9000 },
    {
      caption: 'The kernel copies the bytes into the program\'s memory, puts the result in a register, **switches back to user mode** and returns. The program carries on with `data` filled in.',
      duration: 11500,
      checkpoint: {
        prompt: 'The kernel now has the bytes. How does the program get them and carry on?',
        options: ['The kernel keeps running the program in kernel mode', 'The kernel copies the data back, switches to user mode and returns', 'The program reads the disk itself now that it is allowed'],
        answer: 1,
        explanation: 'The kernel only does the privileged part. It hands back the data and result, drops the CPU back to user mode and resumes the program after the call.',
      },
    },
    { caption: 'Every kind of privileged work has its system calls. Files: open, read, write, close. Processes: fork, exec, exit, wait. Plus calls for memory and for the network.', duration: 10500 },
    { caption: 'Each call costs more than a normal function call: a mode switch and checks. So libraries **batch**: `print()` is not a system call itself; Python buffers text and makes one `write` per batch.', duration: 11500 },
    { caption: 'The interview answer: a system call is a program\'s request to the kernel. It puts the call and arguments in registers and traps into kernel mode; the kernel checks, does the work and returns in user mode.', duration: 11000 },
  ],
  Scene,
});
