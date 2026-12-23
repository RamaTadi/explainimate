'use client';
import { Box, Cells, CodeBlock, Counter, Label, NetNode, SceneTitle, Timeline, Travel, defineChapter, useLessonClock, type Lane, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   CPU ink · RAM and its buffer info · disk and its controller ink
 *   data in flight warning · the interrupt accent · CPU wasted on copying danger · CPU free for other work success
 * Timeline lengths are illustrative; the 1 vs 1000 system calls come from tracing the shown code on Linux.
 */

const CPU: Point = [160, 290];
const RAM: Point = [500, 290];
const DISK: Point = [850, 290];
const BUF_X = 500 - (6 * 40 - 6) / 2;

const PIO: Lane = { id: 'pio', label: 'CPU', segments: [{ start: 0, end: 10, tone: 'danger', label: 'copying, piece by piece' }] };
const DMA: Lane = {
  id: 'dma',
  label: 'CPU',
  segments: [
    { start: 0, end: 0.8, tone: 'accent' },
    { start: 0.8, end: 9.2, tone: 'success', label: 'other programs run' },
    { start: 9.2, end: 10, tone: 'accent' },
  ],
};

const CODE = `with open("log.txt", "w") as f:
    for i in range(1000):
        f.write("line\\n")`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hw = s <= 5 || s === 7;
  const filled = c.pick<number>({ 0: 0, 1: 6, 2: 0, 3: 6, 7: 6 });
  const cpuTone: Tone = s === 1 ? 'danger' : s === 3 ? 'success' : s === 4 ? 'accent' : 'ink';
  const buf: Record<number, Tone> = {};
  for (let i = 0; i < filled; i++) buf[i] = 'info';

  return (
    <>
      <SceneTitle sub="let the device copy, get one interrupt">I/O: DMA, buffering, caching</SceneTitle>

      {/* the hardware */}
      <NetNode kind="cpu" x={CPU[0]} y={CPU[1]} label="CPU" tone={cpuTone} glow={s === 4} show={hw} />
      <Box x={RAM[0]} y={RAM[1]} w={300} h={150} tag="RAM" tone="info" fill="surface" show={hw} />
      <Label x={RAM[0]} y={RAM[1] - 40} size="xs" tone="info" show={hw}>
        {s === 7 ? 'cached disk block' : 'buffer'}
      </Label>
      <Cells x={BUF_X} y={RAM[1] + 10} cell={34} gap={6} values={Array(6).fill('')} highlight={buf} indices={false} show={hw} />
      <NetNode kind="storage" x={DISK[0]} y={DISK[1]} label="disk" sub={s >= 2 && s <= 5 ? 'DMA controller' : undefined} tone="ink" show={hw} />
      <Label x={DISK[0]} y={DISK[1] + 125} size="sm" tone="muted" show={s === 7} delay={0.6}>
        not touched
      </Label>

      {/* programmed I/O: every piece goes through the CPU */}
      {s === 1 &&
        [0, 1, 2].map((k) => (
          <Travel key={`pio${k}`} path={[[DISK[0] - 70, DISK[1] + 30], [CPU[0] + 70, CPU[1] + 30]]} label="piece" tone="warning" size="xs" delay={0.4 + k * 1.3} duration={0.9} absorb />
        ))}
      {s === 1 &&
        [0, 1, 2].map((k) => (
          <Travel key={`pio-w${k}`} path={[[CPU[0] + 70, CPU[1] - 30], [RAM[0] - 150, RAM[1] - 30]]} label="piece" tone="warning" size="xs" delay={1.2 + k * 1.3} duration={0.5} absorb />
        ))}

      {/* DMA: one command, the controller copies, one interrupt */}
      {s === 2 && <Travel key="cmd" path={[[CPU[0] + 70, 200], [DISK[0] - 70, 200]]} label="copy block → buffer" tone="accent" size="xs" delay={0.4} duration={2} absorb />}
      {s === 3 &&
        [0, 1, 2].map((k) => (
          <Travel key={`dma${k}`} path={[[DISK[0] - 70, DISK[1] + 10], [RAM[0] + 150, RAM[1] + 10]]} label="data" tone="warning" size="xs" delay={0.4 + k * 0.9} duration={0.8} absorb />
        ))}
      {s === 3 && (
        <Label x={CPU[0]} y={CPU[1] + 125} size="sm" tone="success" delay={0.6}>
          runs other work
        </Label>
      )}
      {s === 4 && <Travel key="irq" path={[[DISK[0], DISK[1] - 75], [DISK[0], 180], [CPU[0], 180], [CPU[0], CPU[1] - 75]]} label="interrupt: done" tone="accent" size="xs" delay={0.4} duration={2.2} glow absorb />}
      {s === 4 && (
        <Label x={CPU[0] + 20} y={CPU[1] + 135} size="sm" tone="accent" wrap={280} delay={2.6}>
          handler wakes the waiting process
        </Label>
      )}

      {/* caching: the second read never reaches the disk */}
      {s === 7 && <Travel key="hit" path={[[RAM[0] - 150, RAM[1]], [CPU[0] + 70, CPU[1]]]} label="data" tone="warning" size="xs" delay={0.5} duration={1} absorb />}
      <Label x={500} y={470} size="sm" tone="muted" wrap={860} show={s === 7} delay={1.2}>
        Read the same file again: the kernel serves it from RAM.
      </Label>

      {/* timelines */}
      <Timeline x={60} y={s === 5 ? 470 : 480} w={880} laneH={62} labelW={210} domain={[0, 10]} lanes={[{ ...PIO, label: 'without DMA' }]} show={s === 1 || s === 5} />
      <Timeline x={60} y={s === 5 ? 545 : 480} w={880} laneH={62} labelW={210} domain={[0, 10]} lanes={[{ ...DMA, label: 'with DMA' }]} until={s === 2 ? 0.8 : s === 3 ? 9.2 : 10} show={s >= 2 && s <= 5} />
      <Label x={500} y={680} size="sm" tone="muted" wrap={880} show={s === 5} delay={0.6}>
        With DMA the CPU pays only for the setup and one interrupt (both short).
      </Label>
      <Label x={60} y={s === 5 ? 625 : 560} size="xs" tone="faint" anchor="start" show={s >= 1 && s <= 5}>
        time → (illustrative)
      </Label>

      {/* buffering */}
      <CodeBlock x={60} y={170} w={620} lineH={42} code={CODE} highlight={[3]} show={s === 6} />
      <Counter x={250} y={460} value={1} size="xl" tone="success" label="write system call" show={s === 6} delay={0.6} />
      <Label x={250} y={540} size="sm" tone="muted" show={s === 6} delay={0.6}>
        with the file buffer
      </Label>
      <Counter x={700} y={460} value={1000} size="xl" tone="danger" label="write system calls" show={s === 6} delay={1.2} />
      <Label x={700} y={540} size="sm" tone="muted" show={s === 6} delay={1.2}>
        os.write once per line
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 6} delay={1.8}>
        Buffered data reaches the disk only when flushed.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        DMA: the CPU sets up the transfer, the controller copies into RAM, one interrupt says done. Buffering batches small I/O; caching keeps recent blocks in RAM.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The CPU stays free',
  steps: [
    { caption: 'A program reads a block from disk. Three players: the **CPU**, **RAM** with a **buffer** (an area of memory where the data will land), and the **disk**, which is very slow compared to the CPU.', duration: 11000 },
    { caption: 'Without help, the CPU moves the data itself: read a small piece from the disk, store it into RAM, repeat. This is **programmed I/O**, and the CPU is busy for the **whole** transfer.', duration: 12000 },
    { caption: 'With **DMA** (direct memory access), the CPU sends the disk\'s **DMA controller** a single command: copy this block into the buffer at this address in RAM.', duration: 10000 },
    { caption: 'The controller copies the data **straight into RAM**, without the CPU. Meanwhile the CPU runs other programs.', duration: 10000 },
    {
      caption: 'When the whole block has arrived, the device raises **one interrupt**. The CPU pauses briefly, runs the handler, and wakes the process that was waiting for the data.',
      duration: 12000,
      checkpoint: {
        prompt: 'The controller has finished copying the block into RAM. How does the CPU find out?',
        options: ['It checks the disk after every piece', 'The device raises one interrupt', 'The program has to ask again later'],
        answer: 1,
        explanation: 'The device signals completion with a single interrupt, so the CPU never has to watch the copy.',
      },
    },
    { caption: 'Side by side: without DMA the CPU is stuck copying; with DMA it pays only for a short setup and one short interrupt, and is free in between.', duration: 10500 },
    { caption: '**Buffering** also means batching. Python\'s file object collects these 1000 small writes in a memory buffer: a trace showed **one** `write` system call. Calling `os.write` per line made **1000**. Fewer, larger operations are cheaper.', duration: 14000 },
    { caption: '**Caching** is reuse. The kernel keeps recently read disk blocks in RAM, so reading the same file again is served from memory and the disk is not touched.', duration: 10500 },
    { caption: 'The interview answer: with DMA the CPU sets up a transfer, a controller copies the data into memory, and one interrupt signals completion. Buffering batches small I/O into large operations; caching keeps recent disk blocks in RAM.', duration: 12500 },
  ],
  Scene,
});
