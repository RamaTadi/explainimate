'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Timeline, defineChapter, useLessonClock } from '@/lesson';

const CODE = `async def tick():
    for i in range(3):
        print("tick", i, elapsed())
        await asyncio.sleep(0.5)

async def bad():
    await asyncio.sleep(0.1)
    time.sleep(1)       # blocks the thread
    print("bad done", elapsed())`;

const BLOCKERS = [
  { label: 'time.sleep(1)', sub: 'sleeps the whole thread' },
  { label: 'normal HTTP libraries', sub: 'wait on the network without await' },
  { label: 'normal database drivers', sub: 'wait on the database without await' },
  { label: 'reading big files', sub: 'waits on the disk' },
  { label: 'heavy computing', sub: 'never pauses at all' },
];

function Scene() {
  const c = useLessonClock();
  if (c.at(5)) {
    return (
      <>
        <SceneTitle sub="anything that doesn’t await holds the thread">Who freezes the loop?</SceneTitle>
        {!c.at(6) &&
          BLOCKERS.map((b, i) => (
            <Box key={b.label} x={i % 2 === 0 ? 280 : 720} y={220 + Math.floor(i / 2) * 140} w={400} h={100} label={b.label} sub={b.sub} mono labelSize="sm" tone="danger" fill="soft" delay={i * 0.1} />
          ))}
        {c.at(6) && (
          <Table
            x={90}
            y={200}
            columns={['blocking call', 'async-native alternative']}
            colW={[340, 480]}
            rowH={56}
            rows={[
              ['time.sleep(s)', 'await asyncio.sleep(s)'],
              ['normal HTTP library', 'an async HTTP library'],
              ['no async version exists', 'await asyncio.to_thread(...)'],
              ['heavy computing', 'processes (next chapter)'],
            ]}
            highlightRows={{ 2: 'accent' }}
            label="fix: never block, await"
          />
        )}
      </>
    );
  }
  const until = c.pick({ 0: 0, 1: 0.05, 2: 0.12, 3: 1.8 });
  const out = c.pick<string[]>({ 0: [], 1: ['tick 0  0.0'], 3: ['tick 0  0.0', 'bad done  1.1', 'tick 1  1.1', 'tick 2  1.6'] });
  return (
    <>
      <SceneTitle sub="tasks must pause by themselves">One blocking call freezes everything</SceneTitle>
      <CodeBlock x={40} y={140} w={560} size="xs" lineH={32} title="freeze.py — asyncio.gather(tick(), bad())" code={CODE} highlight={c.pick<number[]>({ 0: [], 1: [3, 4, 7], 2: [8], 3: [3], 4: [8] })} focus={c.during(1, 4)} />
      <Label x={650} y={160} anchor="start" size="xs" tone="faint" show={c.at(1)}>
        stdout (measured)
      </Label>
      {out.map((ln, i) => (
        <Label key={ln} x={650} y={200 + i * 38} anchor="start" size="sm" mono delay={i * 0.15} tone={ln.startsWith('tick 1') ? 'danger' : 'ink'}>
          {ln}
        </Label>
      ))}
      <Label x={800} y={400} size="sm" tone="danger" show={c.at(4)} wrap={320}>
        Every timer, socket and task waits.
      </Label>
      <Timeline
        x={40}
        y={530}
        w={920}
        laneH={52}
        domain={[0, 1.8]}
        until={until}
        cursor={c.during(1, 2) ? until : undefined}
        ticks={[0, 0.5, 1, 1.5]}
        tickFormat={(v) => `${v} s`}
        show={c.at(1)}
        lanes={[
          { id: 'tick', label: 'tick', segments: [{ start: 0, end: 0.01, tone: 'accent' }, { start: 0.5, end: 1.1, ghost: true, label: 'due at 0.5 — stuck' }, { start: 1.1, end: 1.11, tone: 'accent' }, { start: 1.6, end: 1.61, tone: 'accent' }] },
          { id: 'bad', label: 'bad', segments: [{ start: 0.01, end: 0.1, ghost: true }, { start: 0.1, end: 1.1, tone: 'danger', label: 'time.sleep(1)' }] },
          { id: 'loop', label: 'loop', segments: [{ start: 0.01, end: 0.1, ghost: true }, { start: 0.1, end: 1.1, tone: 'danger', label: 'frozen: no select' }, { start: 1.11, end: 1.6, ghost: true, label: 'select' }] },
        ]}
      />
    </>
  );
}

export default defineChapter({
  title: 'One blocking call freezes everything',
  steps: [
    { caption: 'Two tasks under `gather`. `tick` prints every half second. `bad` waits 0.1 s and then calls `time.sleep(1)` — an ordinary, synchronous sleep.' },
    { caption: 'At 0.0 `tick 0` prints. Both tasks reach an `await` with a timer, and the loop sleeps until the first one is due at 0.1 s.' },
    { caption: 'At 0.1 `bad` resumes and calls `time.sleep(1)`. That is not an `await`: the thread is now stuck **inside** bad’s step, and the loop is not running.' },
    {
      caption: '`tick 1` prints at **1.1 s**, not 0.5. Its timer came due at 0.5, but the loop couldn’t run anything until `bad` gave the thread back.',
      duration: 9500,
      checkpoint: {
        prompt: 'tick’s second timer is due at 0.5 s, but bad blocks from 0.1 s to 1.1 s. When does tick 1 print?',
        options: ['≈ 0.5 s — timers are precise', '≈ 1.1 s — when bad releases the thread', '≈ 1.5 s — its timer restarts'],
        answer: 1,
        explanation: 'Timers are only checked in stage 3 of a loop pass. While a callback is running, there are no passes, so every due timer waits.',
      },
    },
    { caption: 'This is what **cooperative** means. Nothing can interrupt a running task; it must pause by itself at an `await`. In a server, one slow handler doesn’t just slow its own request — it stalls every connection on that loop.' },
    {
      caption: 'The usual culprits: `time.sleep`, ordinary (non-async) HTTP and database libraries, reading big files, and heavy computing. None of them ever reaches an `await`.',
    },
    { caption: 'The fix is to never block the loop: use the async version of the tool, such as `asyncio.sleep` or an async HTTP library. When there is no async version, move the work **off** the loop’s thread, as the next chapter shows.' },
  ],
  Scene,
});
