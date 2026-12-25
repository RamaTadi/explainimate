'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Table, Timeline, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   our thread's own work info · asking the OS accent · data / notification warning
 *   handling the data success · sleeping = ghost (dashed)
 * Times are illustrative units, not measurements.
 */

const TX = 60;
const TW = 880;
const LABEL_W = 200;
const TY = 470;
const LANE_H = 84;
const DATA_AT = 6;
const sx = (v: number) => TX + LABEL_W + (v / 10) * (TW - LABEL_W);

const BLOCKING = { id: 'b', label: 'blocking', segments: [
  { start: 0, end: 0.8, tone: 'accent' as const, label: 'recv' },
  { start: 0.8, end: DATA_AT, ghost: true, label: 'asleep' },
  { start: DATA_AT, end: 8.5, tone: 'success' as const, label: 'handle' },
] };
const POLLING = { id: 'p', label: 'non-blocking', segments: [
  { start: 0, end: 0.8, tone: 'accent' as const, label: 'ask' },
  { start: 0.8, end: 2.4, tone: 'info' as const, label: 'work' },
  { start: 2.4, end: 3.2, tone: 'accent' as const, label: 'ask' },
  { start: 3.2, end: 4.8, tone: 'info' as const, label: 'work' },
  { start: 4.8, end: 5.6, tone: 'accent' as const, label: 'ask' },
  { start: 5.6, end: 7.2, tone: 'info' as const, label: 'work' },
  { start: 7.2, end: 8, tone: 'accent' as const, label: 'ask' },
  { start: 8, end: 10, tone: 'success' as const, label: 'handle' },
] };
const NOTIFIED = { id: 'n', label: 'notified', segments: [
  { start: 0, end: 0.8, tone: 'accent' as const, label: 'start' },
  { start: 0.8, end: DATA_AT, tone: 'info' as const, label: 'other work' },
  { start: DATA_AT, end: 8.5, tone: 'success' as const, label: 'handle' },
] };

const CODE_BLOCK = 'data = sock.recv(4096)   # sleeps until bytes arrive';
const CODE_NB = 'sock.setblocking(False)\ntry:\n    data = sock.recv(4096)\nexcept BlockingIOError:   # nothing yet: returns at once\n    do_other_work()';
const CODE_ASYNC = 'data = await reader.read(4096)\n# await: park this task, run others,\n# resume it when the data is ready';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s >= 1 && s <= 5;
  const laneList = s >= 5 ? [BLOCKING, POLLING, NOTIFIED] : s >= 3 ? [BLOCKING, POLLING] : s === 2 ? [1, 2, 3].map((n) => ({ ...BLOCKING, id: `t${n}`, label: `thread ${n}` })) : [BLOCKING];

  return (
    <>
      <SceneTitle sub="what a thread does while the network is slow">Blocking vs non-blocking</SceneTitle>

      {/* step 0: a thread asks a socket for data that takes a while */}
      <NetNode kind="thread" x={170} y={300} size={110} label="our thread" tone="info" show={s === 0} />
      <Box x={500} y={300} w={200} h={90} label="socket" sub="via the OS" tone="ink" show={s === 0} delay={0.2} />
      <NetNode kind="server" x={830} y={300} size={110} label="slow server" tone="ink" show={s === 0} delay={0.4} />
      <Arrow from={[230, 300]} to={[395, 300]} tone="accent" label="recv()" show={s === 0} delay={0.6} />
      {s === 0 && <Travel key="reply" path={[[770, 300], [605, 300]]} label="bytes" size="xs" tone="warning" absorb delay={3.5} duration={2.5} />}
      <Label x={500} y={520} size="sm" tone="muted" wrap={820} show={s === 0} delay={1.2}>
        The bytes are still on their way. What should the thread do until they arrive?
      </Label>

      {/* code for the current style */}
      <CodeBlock x={60} y={140} w={880} code={CODE_BLOCK} highlight={[1]} show={s === 1 || s === 2} />
      <CodeBlock x={60} y={140} w={880} lineH={40} code={CODE_NB} highlight={s === 3 ? [3, 4] : [5]} focus show={s === 3 || s === 4} />
      <CodeBlock x={60} y={140} w={880} code={CODE_ASYNC} highlight={[1]} show={s === 5} />

      {/* the lanes */}
      <Timeline x={TX} y={TY} w={TW} laneH={LANE_H} labelW={LABEL_W} domain={[0, 10]} lanes={laneList} show={lanes} />
      <Arrow from={[sx(DATA_AT), TY - 40]} to={[sx(DATA_AT), TY - 4]} tone="warning" show={lanes} delay={0.6} />
      <Label x={sx(DATA_AT)} y={TY - 56} size="xs" tone="warning" show={lanes} delay={0.6}>
        data arrives
      </Label>
      <Label x={500} y={TY - 120} size="sm" tone="muted" wrap={860} show={s === 2} delay={0.4}>
        One sleeping thread per waiting connection: 1,000 slow clients need 1,000 threads.
      </Label>
      <Label x={500} y={TY + 2 * LANE_H + 40} size="sm" tone="muted" wrap={860} show={s === 4} delay={0.4}>
        Three empty answers before the data; one ask comes after it, so the reply is noticed late.
      </Label>

      {/* step 6: two separate questions */}
      <Table
        x={60}
        y={170}
        columns={['', 'the question it answers', 'example']}
        colW={[230, 380, 270]}
        rowH={64}
        rows={[
          ['blocking', 'call waits until ready', 'plain recv()'],
          ['non-blocking', 'call returns at once', 'BlockingIOError'],
          ['synchronous', 'my code waits for result', 'recv, poll loop'],
          ['asynchronous', 'I am told when ready', 'callback, await'],
        ]}
        highlightRows={{ 0: 'accent', 1: 'accent', 2: 'info', 3: 'info' }}
        show={s === 6}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.6}>
        Two different questions: one about the call, one about your code.
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 7} delay={0.2}>
        Blocking: the call sleeps the thread until data is ready. Non-blocking: it returns at once with "not ready". Async: start the work and be notified when it is done.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Waiting for data',
  steps: [
    { caption: 'Our thread asks a socket for data with `recv()`, a **system call**: a request to the operating system (OS). The server is slow, so the bytes are still on their way. What should the thread do meanwhile?', duration: 11000 },
    { caption: '**Blocking** call: `recv()` does not return until data is ready. The OS puts the thread to **sleep** and wakes it when the bytes arrive, then the thread handles them.', duration: 10500 },
    { caption: 'Simple code, but the sleeping thread can do nothing else. Serving many slow connections this way needs **one thread per connection**, most of them asleep.', duration: 9500 },
    {
      caption: '**Non-blocking** call: after `setblocking(False)`, `recv()` returns **at once**. With no data yet, Python raises `BlockingIOError`, meaning "nothing yet, try later". The thread does other work in between.',
      duration: 12000,
      checkpoint: {
        prompt: 'The socket is non-blocking and no data has arrived yet. What does `recv()` do?',
        options: ['Sleeps until data arrives', 'Returns immediately, reporting "not ready yet"', 'Returns an empty answer and closes the socket'],
        answer: 1,
        explanation: 'A non-blocking call never waits. With nothing to read it returns straight away with a "would block" result (BlockingIOError in Python), and the thread is free.',
      },
    },
    { caption: 'Asking again and again is **polling**. Most asks come back empty, wasting CPU, and the data that arrived at 6 is only seen at the next ask. Ask more often: more waste. Less often: more delay.', duration: 11500 },
    { caption: 'Better: ask once, then get **notified**. With `await`, the task is parked, other work runs, and the task resumes as soon as the data is ready. No sleeping thread, no empty asks.', duration: 11000 },
    { caption: 'Two separate questions. **Blocking vs non-blocking**: does the call wait? **Synchronous vs asynchronous**: does your code wait for the result, or start the work and get told when it is done?', duration: 11000 },
    { caption: 'The interview answer: a blocking call sleeps the thread until data is ready; a non-blocking call returns at once with "not ready". Synchronous code waits for the result; asynchronous code is notified when it is ready.', duration: 11500 },
  ],
  Scene,
});
