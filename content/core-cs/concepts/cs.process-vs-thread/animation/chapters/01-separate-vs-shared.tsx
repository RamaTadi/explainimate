'use client';
import { Box, Label, Meter, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   process A / thread T1 info · process B / thread T2 accent
 *   memory boxes ink (surface) · a value in flight warning · a crash danger
 */

const LA = { y: 165, h: 225, cy: 300 };
const LB = { y: 425, h: 225, cy: 560 };
const R = { x: 520, y: 165, w: 450, h: 485 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const panels = s <= 4;
  const aDead = s === 3 || s === 4;
  const rDead = s === 4;
  const memA = s >= 1 ? 'x = 5' : 'x = 1';
  const shared = s >= 2 ? 'x = 5' : 'x = 1';
  const tone = (base: Tone, dead: boolean): Tone => (dead ? 'danger' : base);

  return (
    <>
      <SceneTitle sub="separate memory, or one shared memory">Process vs thread</SceneTitle>

      {/* left: two processes, each with its own memory */}
      <Swimlane x={30} y={LA.y} w={450} h={LA.h} title="process A" sub={aDead ? 'crashed' : 'own memory'} tone={tone('info', aDead)} active={s === 1} show={panels} />
      <Box x={140} y={LA.cy} w={150} h={80} label={aDead ? 'dead' : 'thread'} tone={tone('info', aDead)} fill="soft" show={panels} />
      <Box x={360} y={LA.cy} w={190} h={80} tag="A's memory" label={memA} mono labelSize="sm" tone={aDead ? 'danger' : 'ink'} show={panels} glow={s === 1} glowTone="warning" />
      {s === 1 && <Travel key="wa" path={[[215, LA.cy], [265, LA.cy]]} label="5" size="xs" tone="warning" absorb delay={0.3} duration={0.8} />}

      <Swimlane x={30} y={LB.y} w={450} h={LB.h} title="process B" sub={aDead ? 'still running' : 'own memory'} tone="accent" active={aDead} show={panels} />
      <Box x={140} y={LB.cy} w={150} h={80} label="thread" tone="accent" fill="soft" show={panels} glow={s === 3} glowTone="success" />
      <Box x={360} y={LB.cy} w={190} h={80} tag="B's memory" label="x = 1" mono labelSize="sm" tone="ink" show={panels} />
      <Label x={255} y={690} size="xs" tone="faint" show={s === 1} delay={1.2}>
        B never sees A's change
      </Label>

      {/* right: one process, two threads sharing memory */}
      <Swimlane x={R.x} y={R.y} w={R.w} h={R.h} title="one process" sub={rDead ? 'whole process gone' : 'two threads, one memory'} tone={rDead ? 'danger' : 'ink'} active={s === 2} show={panels} />
      <Box x={745} y={320} w={300} h={90} tag="shared memory" label={shared} mono labelSize="sm" tone={rDead ? 'danger' : 'ink'} show={panels} glow={s === 2} glowTone="warning" />
      <Box x={640} y={540} w={150} h={90} label={rDead ? 'crash' : 'T1'} tone={tone('info', rDead)} fill="soft" show={panels} glow={rDead} glowTone="danger" />
      <Box x={850} y={540} w={150} h={90} label={rDead ? 'dead' : 'T2'} tone={tone('accent', rDead)} fill="soft" show={panels} />
      {s === 2 && <Travel key="w1" path={[[640, 495], [640, 365]]} label="5" size="xs" tone="warning" absorb delay={0.3} duration={0.9} />}
      {s === 2 && <Travel key="r2" path={[[850, 365], [850, 495]]} label="5" size="xs" tone="warning" absorb delay={1.6} duration={0.9} />}
      <Label x={745} y={690} size="xs" tone="faint" show={s === 2} delay={2.6}>
        T2 sees T1's change at once
      </Label>

      {/* step 5: creation cost */}
      <Meter x={120} y={300} w={760} h={26} value={1} tone="info" label="new process: set up a whole new memory space" valueLabel="slower" duration={2.4} show={s === 5} />
      <Meter x={120} y={440} w={760} h={26} value={0.15} tone="accent" label="new thread: just a stack and registers" valueLabel="faster" duration={0.5} delay={0.4} show={s === 5} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 5} delay={2.8}>
        Switching between threads of one process is cheaper too: the memory stays the same.
      </Label>
      <Label x={500} y={630} size="xs" tone="faint" show={s === 5} delay={2.8}>
        bar lengths are illustrative, not measurements
      </Label>

      {/* step 6: the table */}
      <Table
        x={60}
        y={175}
        columns={['', 'process', 'thread']}
        colW={[260, 320, 300]}
        rowH={66}
        rows={[
          ['memory', 'its own', 'shared'],
          ['sharing data', 'via the OS (IPC)', 'same objects'],
          ['one crashes', 'others live', 'whole process dies'],
          ['create / switch', 'slower', 'faster'],
        ]}
        highlightCols={{ 1: 'info', 2: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={540} size="xs" tone="faint" show={s === 6} delay={0.6}>
        IPC = inter-process communication: pipes, sockets, shared memory
      </Label>

      {/* step 7: when to use which */}
      <Box x={265} y={370} w={440} h={170} label="processes" sub="isolation: one failure stays contained" tone="info" fill="soft" show={s === 7} />
      <Box x={735} y={370} w={440} h={170} label="threads" sub="cheap sharing of lots of data" tone="accent" fill="soft" show={s === 7} delay={0.3} />
      <Label x={265} y={500} size="xs" tone="faint" show={s === 7} delay={0.6}>
        e.g. one browser tab per process
      </Label>
      <Label x={735} y={500} size="xs" tone="faint" show={s === 7} delay={0.8}>
        e.g. a server sharing one cache
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 8} delay={0.2}>
        A process has its own memory; its threads share it. Threads are cheaper and share data directly, but one fatal crash kills them all.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Separate memory vs shared memory',
  steps: [
    { caption: 'Left: two **processes**, two running programs, each with its own private memory. Right: one process running two **threads**, two paths of execution that share one memory. Both start with `x = 1`.', duration: 12000 },
    { caption: 'Process A sets `x = 5`. The value lands in **A\'s own memory**. Process B still has `x = 1`: the operating system (OS) keeps each process\'s memory apart, so B cannot see, or break, A\'s data.', duration: 12000 },
    { caption: 'Thread T1 sets `x = 5` in the **shared memory**. When T2 reads `x`, it gets 5 at once. No copying, no messages: threads share data simply by using the same objects.', duration: 11500 },
    { caption: 'Now process A crashes. The OS cleans it up, and process B keeps running untouched. Separate memory means a failure stays **contained**.', duration: 10000 },
    {
      caption: 'Thread T1 does something fatal, such as touching invalid memory. The OS ends the **whole process**: T2 dies too, because both threads live in that one memory. (A plain Python exception in a thread ends only that thread.)',
      duration: 13500,
      checkpoint: {
        prompt: 'Thread T1 crashes by touching invalid memory. What happens to thread T2 in the same process?',
        options: ['T2 keeps running, like process B did', 'T2 dies too: the whole process is ended', 'T2 restarts T1'],
        answer: 1,
        explanation: 'Threads share one memory, so the OS cannot trust any of it after a fatal crash and ends the whole process with every thread in it. Separate processes do not have this problem.',
      },
    },
    { caption: 'Creation cost. A new process needs a whole new memory space set up. A new thread needs only its own stack (scratch space for its function calls) and registers. So threads are **faster to create** and cheaper to switch between.', duration: 12500 },
    { caption: 'The whole comparison. Processes share data through the OS, using **IPC** (inter-process communication); threads just use the same objects. One crashing process leaves the rest alive; one fatal thread crash ends its process.', duration: 12500 },
    { caption: 'So choose by what you need. **Processes** when you want isolation, like a browser running each tab separately. **Threads** when tasks share a lot of data, like a server\'s requests sharing one cache, with locks around the shared parts.', duration: 12000 },
    { caption: 'The interview answer: a process is a running program with its own memory; threads run inside it and share that memory. Threads are cheaper and share data directly; processes are isolated and safer.', duration: 9500 },
  ],
  Scene,
});
