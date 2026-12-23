'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   process and its fd table ink · standard streams info · the opened file accent
 *   data in flight warning · redirected targets success · leaks danger
 */

const CODE = `fd = os.open("notes.txt", os.O_RDONLY)
print(fd)              # 3
data = os.read(fd, 100)
os.close(fd)`;

const TX = 60;
const TY = 205;
const ROW = 58;
const COLW = [80, 250];
const rowY = (i: number) => TY + ROW * (i + 1) + ROW / 2;
const TABLE_RIGHT = TX + COLW[0]! + COLW[1]!;

const T: Record<string, Point> = {
  keyboard: [800, 230],
  terminal: [800, 350],
  notes: [800, 480],
  out: [800, 320],
  err: [800, 420],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 6;
  const has3 = s >= 2 && s <= 4;
  const redirect = s === 5;

  const rows: string[][] = [
    ['0', 'stdin'],
    ['1', redirect ? 'out.txt' : 'stdout'],
    ['2', redirect ? 'err.log' : 'stderr'],
  ];
  if (has3) rows.push(['3', 'notes.txt']);
  const hl: Record<number, Tone> = {};
  if (s === 1) Object.assign(hl, { 0: 'info', 1: 'info', 2: 'info' });
  if (s === 2 || s === 3) hl[3] = 'accent';
  if (s === 4) hl[1] = 'info';
  if (redirect) Object.assign(hl, { 1: 'success', 2: 'success' });

  const cursor = c.pick<number | undefined>({ 0: undefined, 2: 1, 3: 3, 4: undefined, 6: 4, 7: undefined });
  const target = (to: Point, i: number, tone: Tone, show: boolean, key: string) => (
    <Arrow key={key} from={[TABLE_RIGHT, rowY(i)]} to={[to[0] - 90, to[1]]} tone={tone} trim={[8, 6]} show={main && show} />
  );

  return (
    <>
      <SceneTitle sub="small numbers that stand for open things">File descriptors</SceneTitle>

      {/* the process and its table */}
      <Box x={TX + 165} y={360} w={390} h={330} tag="your process: fd table, kept by the kernel" tone="ink" fill="none" dashed show={main} />
      <Table x={TX} y={TY} columns={['fd', 'points to']} rows={rows} rowKeys={rows.map((r) => r[0]!)} colW={COLW} rowH={ROW} highlightRows={hl} show={main} />

      {/* what the numbers point at */}
      <Box x={T.keyboard![0]} y={T.keyboard![1]} w={180} h={64} label="keyboard" labelSize="sm" tone="info" fill="surface" show={main && !redirect} />
      <Box x={T.terminal![0]} y={T.terminal![1]} w={180} h={64} label="terminal" labelSize="sm" tone="info" fill="surface" show={main && !redirect} />
      {target(T.keyboard!, 0, 'info', !redirect, 'a0')}
      {target(T.terminal!, 1, 'info', !redirect, 'a1')}
      {target(T.terminal!, 2, 'info', !redirect, 'a2')}
      <Box x={T.notes![0]} y={T.notes![1]} w={180} h={64} label="notes.txt" mono labelSize="sm" tone="accent" fill="soft" show={main && has3} delay={0.6} />
      {target(T.notes!, 3, 'accent', has3, 'a3')}

      {/* redirection */}
      <Box x={T.keyboard![0]} y={T.keyboard![1]} w={180} h={64} label="keyboard" labelSize="sm" tone="info" fill="surface" show={redirect} />
      <Box x={T.out![0]} y={T.out![1]} w={180} h={64} label="out.txt" mono labelSize="sm" tone="success" fill="soft" show={redirect} delay={0.5} />
      <Box x={T.err![0]} y={T.err![1]} w={180} h={64} label="err.log" mono labelSize="sm" tone="success" fill="soft" show={redirect} delay={0.8} />
      {target(T.keyboard!, 0, 'info', redirect, 'r0')}
      {target(T.out!, 1, 'success', redirect, 'r1')}
      {target(T.err!, 2, 'success', redirect, 'r2')}
      <Label x={500} y={580} size="sm" mono tone="success" show={redirect}>
        $ python app.py &gt; out.txt 2&gt; err.log
      </Label>

      {/* data moving */}
      {s === 3 && <Travel key="read" path={[[T.notes![0] - 90, T.notes![1] + 14], [TABLE_RIGHT + 10, rowY(3) + 14]]} label="data" tone="warning" size="xs" delay={0.7} duration={1.2} absorb />}
      {s === 4 && <Travel key="print" path={[[TABLE_RIGHT + 10, rowY(1)], [T.terminal![0] - 90, T.terminal![1]]]} label="hi" tone="warning" size="xs" delay={0.6} duration={1.2} absorb />}

      {/* the code */}
      <CodeBlock x={TX} y={545} w={880} lineH={36} code={s === 4 ? 'print("hi")    # ends up as write(1, b"hi\\n")' : CODE} cursor={cursor} highlight={s === 4 ? [1] : []} highlightTone="info" show={main && s !== 1 && s !== 5} />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 1} delay={0.4}>
        Every process starts with 0, 1 and 2 already open.
      </Label>
      <Label x={500} y={660} size="sm" tone="muted" wrap={860} show={redirect} delay={1.2}>
        The shell re-points 1 and 2 before the program starts. The program still writes to 1 and 2.
      </Label>
      <Label x={800} y={480} size="sm" tone="muted" wrap={200} show={s === 6} delay={0.4}>
        3 is free again
      </Label>

      {/* the leak */}
      <Label x={500} y={300} size="md" tone="danger" wrap={840} show={s === 7}>
        Open without close, again and again: the table fills up.
      </Label>
      <Label x={500} y={380} size="md" mono tone="danger" show={s === 7} delay={0.6}>
        error: Too many open files
      </Label>
      <CodeBlock x={180} y={460} w={640} lineH={40} code={'with open("notes.txt") as f:\n    data = f.read()\n# closed here automatically'} highlight={[1]} highlightTone="success" show={s === 7} delay={1.2} />

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        A file descriptor is a small integer indexing the process&apos;s table of open things. 0, 1, 2 are stdin, stdout, stderr, so the first file gets 3.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The descriptor table',
  steps: [
    { caption: 'A program wants to read `notes.txt`. It cannot touch the disk itself, so it asks the kernel with the `open` system call. What comes back is just a **number**.', duration: 9500 },
    { caption: 'The kernel keeps a **table for each process** mapping small numbers to open things. Three are open from the start, the **standard streams**: 0 = **stdin** (keyboard), 1 = **stdout** and 2 = **stderr** (both the terminal).', duration: 13000 },
    {
      caption: '`open` takes the **lowest free number**. 0, 1 and 2 are taken, so `notes.txt` gets **3**: that number is its **file descriptor**.',
      duration: 9500,
      checkpoint: {
        prompt: 'Rows 0, 1 and 2 are already in use. What number does open("notes.txt") return?',
        options: ['0', '1', '3', 'a random large number'],
        answer: 2,
        explanation: 'open returns the lowest free number, and 0, 1, 2 are the standard streams, so the first file gets 3.',
      },
    },
    { caption: '`os.read(fd, 100)` passes 3 to the kernel, which looks up row 3 and brings back the bytes. The program only ever handles the number.', duration: 9500 },
    { caption: 'Output works the same way: `print` ends up as a `write` on fd **1**. Pipes and network sockets get descriptors too: one interface for everything open.', duration: 10500 },
    { caption: '**Redirection** is just editing the table. For `> out.txt 2> err.log`, the shell points 1 at out.txt and 2 at err.log before the program starts. stderr stays separate, so errors don\'t mix into the output.', duration: 13000 },
    { caption: '`os.close(fd)` removes row 3, so the number can be reused by the next `open`.', duration: 7500 },
    { caption: 'Forget to close, in a loop or a long-running server, and descriptors **leak**. Each process has a limit; once it is hit, every open fails with **Too many open files**. `with open(...)` closes for you.', duration: 12000 },
    { caption: 'The interview answer: a file descriptor is a small integer indexing the process\'s kernel table of open files, pipes and sockets. 0, 1 and 2 are stdin, stdout and stderr, so the first file opened usually gets 3.', duration: 12000 },
  ],
  Scene,
});
