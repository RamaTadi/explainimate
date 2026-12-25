'use client';
import { Box, CodeBlock, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   main thread ink · thread T1 info · thread T2 accent
 *   shared parts (code, heap) muted frame · a value in flight warning
 */

const CODE = `from threading import Thread
results = []

def work(name):
    total = 0
    for i in range(3):
        total += i
    results.append((name, total))

t1 = Thread(target=work, args=["A"])
t2 = Thread(target=work, args=["B"])
t1.start(); t2.start()`;

const STACK_Y = 545;
const COLS = { main: 676, T1: 790, T2: 912 };
const COLW = { main: 96, T1: 116, T2: 116 };
const HEAP = { x: 800, y: 345 };

interface Th {
  label: string;
  next: string;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const threads = s >= 1;
  const t1 = c.pick<Th>({ 0: { label: '—', next: 'line 1' }, 2: { label: 'total=1', next: 'line 7' }, 3: { label: 'total=3', next: 'line 8' }, 4: { label: 'total=3', next: 'done' } });
  const t2 = c.pick<Th>({ 0: { label: '—', next: 'line 1' }, 2: { label: 'total=0', next: 'line 6' }, 3: { label: 'total=1', next: 'line 7' }, 5: { label: 'total=3', next: 'done' } });
  const heap = c.pick<string>({ 0: 'results = []', 4: "[('A', 3)]", 5: "[('A', 3), ('B', 3)]" });
  const hl = c.pick<number[]>({ 0: [2], 1: [12], 2: [6, 7], 3: [7, 8], 4: [8] });
  const stack = (id: 'main' | 'T1' | 'T2', tone: Tone, th: Th, show: boolean, delay = 0) => (
    <Box key={id} x={COLS[id]} y={STACK_Y} w={COLW[id]} h={150} tag={id} label={th.label} sub={th.next} mono labelSize="sm" tone={tone} fill="soft" show={show} delay={delay} glow={(s === 2 || s === 3) && id !== 'main'} glowTone={tone} />
  );

  return (
    <>
      <SceneTitle sub="one process, several paths through the code">What a thread is</SceneTitle>

      <CodeBlock x={20} y={150} w={590} lineH={38} code={CODE} highlight={hl} highlightTone={s === 0 || s === 1 ? 'ink' : 'accent'} focus show={diagram} />

      {/* the process and its shared parts */}
      <Swimlane x={620} y={150} w={360} h={530} title="one process" sub="shared by all its threads" tone="ink" show={diagram} />
      <Box x={HEAP.x} y={HEAP.y} w={320} h={80} tag="heap (shared objects)" label={heap} mono labelSize="sm" tone="ink" fill="surface" show={diagram} glow={s === 4 || s === 5} glowTone="warning" />
      <Label x={800} y={STACK_Y - 130} size="xs" tone="faint" show={diagram}>
        stacks: one per thread, private
      </Label>

      {/* stacks: one per thread */}
      {stack('main', 'ink', { label: s === 0 ? '—' : 'waits', next: s === 0 ? 'line 2' : 'line 12' }, diagram)}
      {stack('T1', 'info', t1, diagram && threads, s === 1 ? 0.6 : 0)}
      {stack('T2', 'accent', t2, diagram && threads, s === 1 ? 0.9 : 0)}

      {/* step 4-5: each thread appends to the one shared list */}
      {s === 4 && <Travel key="a" path={[[COLS.T1, STACK_Y - 80], [COLS.T1, HEAP.y + 44]]} label="('A', 3)" size="xs" tone="warning" absorb duration={1} delay={0.3} />}
      {s === 5 && <Travel key="b" path={[[COLS.T2, STACK_Y - 80], [COLS.T2, HEAP.y + 44]]} label="('B', 3)" size="xs" tone="warning" absorb duration={1} delay={0.3} />}
      <Label x={HEAP.x} y={250} size="xs" tone="faint" show={s === 4} delay={1.4}>
        T2 can see this at once
      </Label>

      <Table
        x={60}
        y={180}
        columns={['shared by all threads', 'private to each thread']}
        colW={[440, 440]}
        rowH={64}
        rows={[
          ['code', 'stack (local variables)'],
          ['heap (objects, globals)', 'next-instruction marker'],
          ['open files', 'CPU register values'],
        ]}
        highlightCols={{ 1: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.6}>
        Locals never clash. Shared objects are seen by everyone.
      </Label>

      <Box x={265} y={330} w={440} h={150} label="why threads" sub="do several things at once, cheaply" tone="success" fill="soft" show={s === 7} />
      <Box x={735} y={330} w={440} h={150} label="the price" sub="two threads can change one object at once" tone="danger" fill="soft" show={s === 7} delay={0.4} />
      <Label x={500} y={510} size="sm" tone="muted" wrap={820} show={s === 7} delay={0.9}>
        No copying between threads, but no automatic protection either.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        A thread is a path of execution inside a process. Threads share the code, heap and open files; each has its own stack and program counter.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Shared heap, own stacks',
  steps: [
    { caption: 'A process starts with one **thread**, the main thread: one path through the code, with a marker of which line runs next. Here it creates the empty `results` list, an object on the **heap**, the memory area where objects live.', duration: 12500 },
    { caption: 'The main thread reaches line 12 and starts two more threads, T1 and T2. All three live inside the **same process**. Each new thread runs `work` on its own.', duration: 10000 },
    { caption: 'Each thread gets its own **stack**: a private scratch area for its function calls and local variables. So T1 and T2 each have their own `total`, and they can be on different lines at the same time.', duration: 12500 },
    {
      caption: 'They move on at their own pace: T1 reaches line 8 with `total=3` while T2 is still in its loop. Now T1 appends `(\'A\', 3)` to `results`.',
      duration: 9500,
    },
    {
      caption: 'The tuple lands in the one shared list on the heap. T2 did nothing, yet it sees the change at once: threads of a process **share the heap**.',
      duration: 10000,
      checkpoint: {
        prompt: 'T1 appends (\'A\', 3) to results. Can T2 see the new item without being told?',
        options: ['No: each thread has its own copy of results', 'Yes: results lives on the shared heap', 'Only after T1 finishes'],
        answer: 1,
        explanation: 'Only locals such as `total` are private (on each thread\'s stack). `results` is one object on the heap, and every thread of the process uses that same object.',
      },
    },
    { caption: 'T2 finishes and appends `(\'B\', 3)` to the same list. Two threads, one list, no copying: this is how threads pass data so cheaply.', duration: 9000 },
    { caption: 'The rule in one table. **Shared**: code, heap and open files. **Private**: each thread\'s stack, its next-instruction marker (the program counter) and its CPU register values.', duration: 11000 },
    { caption: 'Why use threads: one program can do several things at once, like keeping a window responsive during a download, more cheaply than starting new processes. The price: nothing stops two threads changing one object at the same moment.', duration: 12500 },
    { caption: 'The interview answer: a thread is a path of execution inside a process. Threads share the code, heap and open files; each has its own stack, program counter and registers.', duration: 9500 },
  ],
  Scene,
});
