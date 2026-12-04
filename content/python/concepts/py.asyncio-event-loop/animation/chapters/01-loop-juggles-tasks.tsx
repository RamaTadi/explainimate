'use client';
import { Label, SceneTitle, Timeline, defineChapter, useLessonClock } from '@/lesson';
import type { Lane } from '@/lesson';

const LANES = {
  ok: [
    {
      id: 'loop',
      label: 'event loop',
      segments: [
        { start: 0, end: 1, tone: 'accent', label: 'a runs' },
        { start: 1, end: 2, tone: 'info', label: 'b runs' },
        { start: 2, end: 5, ghost: true, label: 'idle' },
        { start: 5, end: 6, tone: 'accent', label: 'a runs' },
        { start: 6, end: 7, tone: 'info', label: 'b runs' },
      ],
    },
    { id: 'a', label: 'task a', segments: [{ start: 0, end: 1, tone: 'accent', label: 'runs' }, { start: 1, end: 5, tone: 'muted', label: 'await sleep' }, { start: 5, end: 6, tone: 'accent', label: 'ends' }] },
    { id: 'b', label: 'task b', segments: [{ start: 1, end: 2, tone: 'info', label: 'runs' }, { start: 2, end: 6, tone: 'muted', label: 'await sleep' }, { start: 6, end: 7, tone: 'info', label: 'ends' }] },
  ],
  block: [
    { id: 'loop', label: 'event loop', segments: [{ start: 0, end: 4, tone: 'danger', label: 'frozen' }] },
    { id: 'a', label: 'task a', segments: [{ start: 0, end: 4, tone: 'danger', label: 'time.sleep(4)' }] },
    { id: 'b', label: 'task b', segments: [{ start: 0, end: 4, ghost: true, label: 'cannot start' }] },
  ],
} satisfies Record<string, Lane[]>;

function Scene() {
  const c = useLessonClock();
  const summary = c.at(9);
  const scen = c.pick({ 0: 'ok', 8: 'block' }) as keyof typeof LANES;
  const until = c.pick({ 0: 0, 2: 1, 4: 2, 5: 5, 6: 7, 7: 7, 8: 4 }) as number;
  return (
    <>
      <SceneTitle sub="one thread, tasks take turns at each await">The event loop</SceneTitle>
      {!summary && (
        <>
          <Timeline key={scen} lanes={LANES[scen]} x={50} y={230} w={900} laneH={92} domain={[0, 8]} until={until} ticks={[0, 1, 2, 3, 4, 5, 6, 7, 8]} labelW={170} show={c.at(1)} />
          <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={c.during(1, 1)}>
            two tasks, each: do a little work, then wait for something (say a network reply)
          </Label>
          <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={c.during(2, 3)}>
            task a runs until it reaches an await on something not ready yet
          </Label>
          <Label x={500} y={600} size="sm" tone="info" wrap={860} show={c.during(4, 4)}>
            a is paused, so the loop runs task b right away
          </Label>
          <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={c.during(5, 5)}>
            both tasks are waiting: the loop sleeps until a timer fires or data arrives
          </Label>
          <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={c.during(6, 6)}>
            a wakes up and finishes; then b
          </Label>
          <Label x={500} y={600} size="md" weight={620} tone="success" wrap={860} show={c.at(7) && !c.at(8)}>
            all done at 7; one after another would take 12
          </Label>
          <Label x={500} y={600} size="md" weight={620} tone="danger" wrap={860} show={c.at(8)}>
            a blocking call never awaits, so the whole loop freezes
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={500} y={260} size="lg" weight={650} tone="ink">
            One thread, cooperative tasks
          </Label>
          <Label x={500} y={360} size="md" tone="accent" wrap={820}>
            a task runs until it awaits; then the event loop runs another
          </Label>
          <Label x={500} y={470} size="sm" tone="muted" wrap={780}>
            great for waiting-heavy work; never call blocking code inside a task
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'One thread, many waiting tasks',
  steps: [
    { caption: 'Many programs spend most of their time **waiting**, for a network reply for example. **asyncio** lets one thread juggle many such tasks.' },
    { caption: 'Two **tasks**, `a` and `b`, each do a little work and then wait. The **event loop** is the one thread that decides who runs.', duration: 8000 },
    { caption: 'The loop runs task `a`. It runs until it reaches an `await` on something that is not ready yet, such as `asyncio.sleep`.', duration: 8000 },
    {
      caption: 'Task `a` pauses at its `await`.',
      checkpoint: {
        prompt: 'Task `a` is waiting. Does task `b` have to wait until `a` is completely finished?',
        options: ['Yes, tasks run one at a time to the end', 'No, the loop runs `b` while `a` waits'],
        answer: 1,
        explanation: 'An await hands the thread back to the event loop, which immediately runs another ready task.',
      },
    },
    { caption: 'The loop switches to task `b` straight away. It also runs until its own `await`, and pauses.', duration: 7000 },
    { caption: 'Now both tasks are waiting. The loop has nothing to run, so it **sleeps** until a timer fires or network data arrives.', duration: 8000 },
    { caption: 'When the timers fire, the loop wakes each task in turn. `a` finishes, then `b` finishes.', duration: 7000 },
    { caption: 'Everything is done at time 7. Running the two tasks one after another would take 12, because each waits on its own.', duration: 8000 },
    { caption: 'The catch: it is **cooperative**. A task gives up the thread only at an `await`. A blocking call like `time.sleep(4)` never awaits, so the **whole loop freezes** and no other task can run.', duration: 10000 },
    { caption: 'Remember: asyncio runs many tasks on one thread. A task runs until it awaits, then the event loop runs another. Use async libraries, and never block inside a task.', duration: 9500 },
  ],
  Scene,
});
