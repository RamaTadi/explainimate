'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   process A (sender) info · process B (receiver) accent · kernel-held channel muted
 *   data in flight warning · shared memory region success · a race / blocked access danger
 */

const LANES = [
  { key: 'pipe', title: 'pipe', sub: 'one-way stream of bytes', top: 158 },
  { key: 'queue', title: 'message queue', sub: 'whole messages, in order', top: 334 },
  { key: 'shm', title: 'shared memory', sub: 'one region, mapped into both', top: 510 },
] as const;
const cy = (i: number) => LANES[i]!.top + 108;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanesOn = s >= 1 && s <= 4;
  const laneShown = (i: number) => lanesOn && s >= i + 1;
  const laneActive = (i: number) => s === i + 1 || (i === 2 && s === 4);

  return (
    <>
      <SceneTitle sub="separate memory, so the OS carries the data">Inter-process communication</SceneTitle>

      {/* step 0: no direct access */}
      <Box x={250} y={420} w={340} h={260} label="process A" sub="its own memory" tone="info" fill="soft" show={s === 0} />
      <Box x={750} y={420} w={340} h={260} label="process B" sub="its own memory" tone="accent" fill="soft" show={s === 0} delay={0.2} />
      {s === 0 && <Travel key="try" path={[[420, 420], [580, 420]]} until={0.45} label="read B's x?" size="xs" tone="danger" delay={0.6} duration={1.6} />}
      <Label x={500} y={610} size="sm" tone="danger" show={s === 0} delay={1.6}>
        not allowed: each process&apos;s memory is private
      </Label>

      {/* the three lanes */}
      {LANES.map((l, i) => (
        <Swimlane key={l.key} x={30} y={l.top} w={940} h={160} title={l.title} sub={l.sub} tone="ink" active={laneActive(i)} dim={!laneActive(i)} show={laneShown(i)} />
      ))}
      {LANES.map((l, i) => (
        <Box key={`a-${l.key}`} x={150} y={cy(i)} w={150} h={56} label="A" labelSize="sm" tone="info" fill="soft" show={laneShown(i)} />
      ))}
      {LANES.map((l, i) => (
        <Box key={`b-${l.key}`} x={850} y={cy(i)} w={150} h={56} label="B" labelSize="sm" tone="accent" fill="soft" show={laneShown(i)} glow={i === 2 && s === 4} glowTone="danger" />
      ))}

      {/* pipe: bytes stream one way through a kernel buffer */}
      <Box x={500} y={cy(0)} w={440} h={46} radius={23} label="kernel buffer" labelSize="xs" tone="muted" fill="soft" show={laneShown(0)} />
      {s === 1 && ['h', 'e', 'l', 'l', 'o'].map((ch, k) => <Travel key={`p${k}`} path={[[230, cy(0)], [770, cy(0)]]} label={ch} size="xs" tone="warning" absorb delay={0.4 + k * 0.35} duration={2} />)}

      {/* message queue: whole messages wait in order */}
      <Cells x={370} y={cy(1)} cell={78} gap={8} values={s === 2 ? ['m1', 'm2', 'm3'] : ['m2', 'm3', null]} keys={s === 2 ? ['m1', 'm2', 'm3'] : ['m2', 'm3', 'e']} indices={false} show={laneShown(1)} />
      {s === 2 && <Travel key="m-in" path={[[230, cy(1)], [365, cy(1)]]} label="m3" size="xs" tone="warning" absorb delay={0.4} duration={1} />}
      {s === 2 && <Travel key="m-out" path={[[640, cy(1)], [770, cy(1)]]} label="m1" size="xs" tone="warning" absorb delay={1.6} duration={1} />}

      {/* shared memory: one region visible to both */}
      <Box x={500} y={cy(2)} w={260} h={56} label={s >= 3 ? 'shared: x = 5' : 'shared: x = 0'} mono labelSize="sm" tone={s === 4 ? 'danger' : 'success'} fill="soft" show={laneShown(2)} glow={s === 3} glowTone="success" />
      <Arrow from={[228, cy(2)]} to={[368, cy(2)]} tone="faint" show={laneShown(2)} />
      <Arrow from={[772, cy(2)]} to={[632, cy(2)]} tone="faint" show={laneShown(2)} />
      {s === 3 && <Travel key="w" path={[[230, cy(2)], [370, cy(2)]]} label="x = 5" size="xs" tone="warning" absorb delay={0.4} duration={0.9} />}
      <Label x={500} y={705} size="sm" tone="success" show={s === 3} delay={1.4}>
        B sees 5 at once: nothing copied
      </Label>
      {s === 4 && <Travel key="ra" path={[[230, cy(2) - 14], [370, cy(2) - 14]]} label="x+1" size="xs" tone="danger" absorb delay={0.3} duration={0.9} />}
      {s === 4 && <Travel key="rb" path={[[770, cy(2) - 14], [630, cy(2) - 14]]} label="x+1" size="xs" tone="danger" absorb delay={0.3} duration={0.9} />}
      <Label x={500} y={705} size="sm" tone="danger" show={s === 4} delay={1.3}>
        both write at once: a race, unless they use a lock
      </Label>

      {/* step 5: other channels */}
      <Box x={200} y={380} w={260} h={150} label="sockets" sub="works across machines" tone="info" fill="soft" show={s === 5} />
      <Box x={500} y={380} w={260} h={150} label="files" sub="one writes, one reads" tone="muted" fill="soft" show={s === 5} delay={0.3} />
      <Box x={800} y={380} w={260} h={150} label="signals" sub="tiny notice, no data" tone="accent" fill="soft" show={s === 5} delay={0.6} />

      {/* step 6: comparison */}
      <Table
        x={40}
        y={180}
        columns={['', 'pipe', 'message queue', 'shared memory']}
        colW={[260, 200, 230, 230]}
        rowH={66}
        rows={[
          ['data', 'byte stream', 'whole messages', 'any data'],
          ['copied via kernel', 'yes', 'yes', 'no'],
          ['speed', 'good', 'good', 'fastest'],
          ['needs a lock', 'no', 'no', 'yes'],
        ]}
        highlightCols={{ 3: 'success' }}
        show={s === 6}
      />

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Separate memory, so processes talk through the OS: a pipe streams bytes, a queue holds messages, shared memory is fastest but needs a lock.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pipe, queue, shared memory',
  steps: [
    { caption: 'Two processes each have their **own private memory**, so A cannot just read B\'s variables. To pass data they need a channel provided by the operating system (OS): **inter-process communication**, or IPC.', duration: 11500 },
    { caption: 'A **pipe** is a one-way stream of bytes. A writes into one end, the kernel holds the bytes in a buffer, and B reads them out in order. The shell\'s `|` is a pipe: `ls | grep py`.', duration: 11500 },
    { caption: 'A **message queue** holds whole, separate messages. A adds `m3` at the back; B takes `m1` from the front. Each message arrives complete and in order, and several processes can share one queue.', duration: 11500 },
    {
      caption: 'With **shared memory**, the OS maps one region into **both** processes. A writes `x = 5` and B sees it instantly. Nothing is copied through the kernel, so this is the **fastest** channel.',
      duration: 11500,
      checkpoint: {
        prompt: 'Which of the three moves data without copying it through the kernel?',
        options: ['The pipe', 'The message queue', 'Shared memory'],
        answer: 2,
        explanation: 'Pipes and queues copy data into the kernel and back out. Shared memory puts one region in both processes, so a write by one is directly visible to the other.',
      },
    },
    { caption: 'The price of shared memory: if A and B change `x` at the same moment, one update can be lost, a **race condition**, just like with threads. They must coordinate with a lock or a semaphore.', duration: 11500 },
    { caption: 'Other channels worth naming: **sockets**, which work like pipes but also between machines; plain **files**; and **signals**, tiny notifications such as "stop" that carry no data.', duration: 10500 },
    { caption: 'Side by side. Pipes and queues are simple and safe because the kernel copies and orders the data. Shared memory skips the copying, so it is fastest for big data, but synchronising is your job.', duration: 11500 },
    { caption: 'The interview answer: processes have separate memory, so they talk through the OS. A pipe is a one-way byte stream, a message queue holds whole messages, shared memory is fastest but needs locks; sockets cross machines.', duration: 10500 },
  ],
  Scene,
});
