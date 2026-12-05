'use client';
import { CodeBlock, Label, SceneTitle, Timeline, defineChapter, useLessonClock } from '@/lesson';
import type { Lane, Segment, Tone } from '@/lesson';

const CODE = `for name in ["a", "b", "c"]:
    t = Thread(target=download, args=(name,))
    t.start()
    threads.append(t)
for t in threads:
    t.join()
print("all done")`;

const run = (start: number, end: number, label?: string, tone: Tone = 'accent'): Segment => ({ start, end, tone, label });
const wait = (start: number, end: number, label = 'wait'): Segment => ({ start, end, ghost: true, label });

function ioLanes(step: number): Lane[] {
  const main: Segment[] = [run(0, 0.25, undefined, 'muted')];
  if (step >= 4) main.push(wait(0.25, step >= 5 ? 1.15 : 1.4, 'join: waiting'));
  if (step >= 5) main.push(run(1.15, 1.3, undefined, 'success'));
  const thread = (id: string, at: number, from: number): Lane => ({
    id,
    label: `thread ${id}`,
    segments: step >= at ? [run(from, from + 0.07), wait(from + 0.07, from + 1)] : [],
  });
  return [{ id: 'main', label: 'main', segments: main }, thread('a', 1, 0.05), thread('b', 2, 0.1), thread('c', 2, 0.15)];
}

const CPU_LANES: Lane[] = [
  { id: 'main', label: 'main', segments: [run(0, 0.2, undefined, 'muted'), wait(0.2, 3.2, 'join: waiting')] },
  { id: 'a', label: 'thread a', segments: [run(0.2, 0.7, 'a'), run(1.7, 2.2, 'a')] },
  { id: 'b', label: 'thread b', segments: [run(0.7, 1.2, 'b'), run(2.2, 2.7, 'b')] },
  { id: 'c', label: 'thread c', segments: [run(1.2, 1.7, 'c'), run(2.7, 3.2, 'c')] },
];

const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'every program starts with one thread: the main thread', tone: 'muted' },
  1: { text: 'start() launches download("a") in a new thread and returns at once', tone: 'accent' },
  2: { text: 'the loop carries on: threads b and c start a moment later', tone: 'accent' },
  3: { text: 'a waiting thread lets go of the GIL, so all three waits overlap', tone: 'success' },
  4: { text: 'join() makes main wait until each thread has finished…', tone: 'accent' },
  5: { text: '"all done" prints after about 1 second, not 3', tone: 'success' },
  6: { text: 'CPU-bound: threads take turns holding the GIL, so no faster', tone: 'danger' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cpu = c.at(6);
  const hl = c.pick<number[]>({ 0: [], 1: [2, 3], 2: [1, 3], 3: [], 4: [5, 6], 5: [7], 6: [] });
  return (
    <>
      <SceneTitle sub="start() runs a function alongside main; join() waits for it">Threads with threading</SceneTitle>

      <CodeBlock x={30} y={135} w={690} lineH={34} code={CODE} lineNumbers={false} highlight={hl} focus={hl.length > 0} />
      <Label x={860} y={190} size="xs" tone="faint">
        download(name):
      </Label>
      <Label x={860} y={225} size="sm" mono tone={cpu ? 'danger' : 'muted'}>
        {cpu ? 'heavy maths' : 'sleep(1): waits'}
      </Label>

      <Timeline
        x={30}
        y={430}
        w={940}
        laneH={52}
        labelW={150}
        domain={cpu ? [0, 3.4] : [0, 1.4]}
        ticks={cpu ? [0, 1, 2, 3] : [0, 0.5, 1]}
        tickFormat={(t) => `${t} s`}
        lanes={cpu ? CPU_LANES : ioLanes(s)}
      />

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={500} y={712} size="sm" weight={620} tone={n.tone} wrap={940} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'Start, overlap, join',
  steps: [
    { caption: 'A **thread** is a separate line of work inside one program. Every program starts with one, the **main thread**. Here it will start a thread for each of three downloads.' },
    { caption: '`Thread` comes from the `threading` module. `Thread(target=download, args=(name,))` describes the work. `t.start()` begins running `download("a")` in a **new thread** and returns at once. The thread soon starts waiting on the network.', duration: 9000 },
    { caption: 'Because `start()` did not wait, the main thread\'s loop carries straight on and starts threads `b` and `c` a moment later.' },
    { caption: 'All three are now waiting. A waiting thread lets go of the **GIL**, the lock that lets only one thread run Python code at a time, so the three waits **overlap**.', duration: 8500 },
    {
      caption: '`t.join()` makes the main thread **wait** until that thread is done. Main joins `a`, then `b`, then `c`.',
      duration: 7000,
      checkpoint: {
        prompt: 'Each download waits 1 second. Roughly when does "all done" print?',
        options: ['After about 1 second', 'After about 3 seconds', 'Immediately, before the downloads finish'],
        answer: 0,
        explanation: 'The three waits overlap, and join() holds main back until the last one ends, so about 1 second.',
      },
    },
    { caption: 'The last thread finishes just after 1 second, `join()` returns, and `"all done"` prints. Three 1-second waits took about 1 second. Without `join()`, it could print while downloads were still running.', duration: 9000 },
    { caption: 'Now make `download` heavy maths instead of waiting. Only the thread holding the GIL can run Python, so the threads **take turns** and finish no sooner. For CPU-bound work, use processes.', duration: 9000 },
  ],
  Scene,
});
