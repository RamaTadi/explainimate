'use client';
import { Box, CodeBlock, Label, SceneTitle, Timeline, defineChapter, useLessonClock } from '@/lesson';
import type { Lane } from '@/lesson';

const DEF = `async def fetch(name, seconds):
    await asyncio.sleep(seconds)
    return f'{name} done'

c = fetch('a', 2)    # nothing runs yet`;

const SEQ = `async def one_by_one():
    a = await fetch('a', 2)
    b = await fetch('b', 1)
    return [a, b]`;

const GATHER = `async def together():
    return await asyncio.gather(
        fetch('a', 2), fetch('b', 1))`;

const LANES = {
  seq: [
    { id: 'a', label: "fetch('a', 2)", segments: [{ start: 0, end: 2, tone: 'accent', label: 'waiting 2 s' }] },
    { id: 'b', label: "fetch('b', 1)", segments: [{ start: 2, end: 3, tone: 'info', label: '1 s' }] },
  ],
  gather: [
    { id: 'a', label: "fetch('a', 2)", segments: [{ start: 0, end: 2, tone: 'accent', label: 'waiting 2 s' }] },
    { id: 'b', label: "fetch('b', 1)", segments: [{ start: 0, end: 1, tone: 'info', label: '1 s' }] },
  ],
} satisfies Record<string, Lane[]>;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const summary = c.at(8);
  const intro = c.during(0, 1);
  const seq = c.during(2, 3);
  const gather = c.during(4, 6);
  const threads = s === 7;

  const code = intro ? DEF : seq ? SEQ : GATHER;
  const hl = c.pick<number[]>({ 0: [5], 1: [2], 2: [2], 3: [3], 4: [2, 3], 6: [2] });
  const lanes = seq ? LANES.seq : LANES.gather;
  const until = c.pick<number>({ 2: 2, 3: 3, 4: 0, 5: 2 });

  return (
    <>
      <SceneTitle sub="await pauses; gather overlaps the waits">await and gather</SceneTitle>

      <CodeBlock key={code} x={40} y={140} w={600} lineH={40} code={code} lineNumbers={false} highlight={hl} focus show={!summary && !threads} />

      {/* intro: a coroutine */}
      <Box x={810} y={250} w={300} h={110} label="c" sub={s === 0 ? 'coroutine: not started' : 'awaited: now running'} mono tone={s === 0 ? 'muted' : 'accent'} dashed={s === 0} glow={s === 1} show={intro} />
      <Label x={810} y={350} size="xs" tone="faint" wrap={300} show={intro}>
        {s === 0 ? 'calling an async function runs nothing' : 'while paused, the event loop runs other tasks'}
      </Label>

      {/* timelines */}
      <Timeline key={seq ? 'seq' : 'gather'} lanes={lanes} x={40} y={420} w={920} laneH={84} labelW={240} domain={[0, 4]} until={until} ticks={[0, 1, 2, 3, 4]} tickFormat={(v) => `${v} s`} show={seq || gather} />
      <Label x={500} y={670} size="md" weight={650} tone={seq ? 'warning' : 'success'} show={(seq && s === 3) || (gather && s >= 5)}>
        {seq ? 'total: 2 + 1 = 3 seconds' : 'total: about 2 seconds, the longest wait'}
      </Label>
      <Label x={820} y={250} size="sm" mono weight={620} tone="accent" show={s === 6}>
        {"['a done', 'b done']"}
      </Label>
      <Label x={820} y={300} size="xs" tone="faint" wrap={300} show={s === 6}>
        argument order, though b finished first
      </Label>

      {/* async vs threads */}
      <Box x={280} y={330} w={380} h={170} tone="accent" show={threads}>
        <Label y={-48} size="md" weight={650}>
          asyncio
        </Label>
        <Label y={0} size="sm" tone="muted">
          one thread
        </Label>
        <Label y={40} size="sm" tone="muted">
          switches only at await
        </Label>
      </Box>
      <Box x={720} y={330} w={380} h={170} tone="info" show={threads}>
        <Label y={-48} size="md" weight={650}>
          threads
        </Label>
        <Label y={0} size="sm" tone="muted">
          many threads
        </Label>
        <Label y={40} size="sm" tone="muted">
          switch at any moment
        </Label>
      </Box>
      <Label x={500} y={500} size="sm" tone="muted" wrap={860} show={threads}>
        both help with waiting; neither speeds up heavy computing in pure Python
      </Label>

      {/* summary */}
      <Label x={500} y={250} size="lg" weight={650} show={summary}>
        await one by one, or gather
      </Label>
      <Label x={500} y={350} size="md" tone="accent" wrap={820} show={summary} delay={0.2}>
        await runs a coroutine and pauses until its result is ready
      </Label>
      <Label x={500} y={450} size="md" tone="success" wrap={820} show={summary} delay={0.4}>
        gather overlaps the waits: total ≈ the longest one
      </Label>
      <Label x={500} y={550} size="sm" tone="muted" wrap={780} show={summary} delay={0.6}>
        results come back in argument order
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One after another, or together',
  steps: [
    { caption: '`fetch` is an `async def` function. Calling it, `fetch(\'a\', 2)`, does **not** run it. It returns a **coroutine**: a paused function call, waiting to be started.', duration: 9000 },
    { caption: '`await` runs a coroutine and **pauses the current function** until the result is ready. While it is paused, the event loop is free to run other tasks.', duration: 9000 },
    { caption: 'In `one_by_one`, the first line awaits `fetch(\'a\', 2)`. The function sits there for 2 seconds. The next line has not started.' },
    { caption: 'Only then does `fetch(\'b\', 1)` begin. The waits **add up**: 2 + 1 = 3 seconds.' },
    {
      caption: '`asyncio.gather(...)` turns both coroutines into tasks and **starts them together**.',
      checkpoint: {
        prompt: 'gather runs fetch(\'a\', 2) and fetch(\'b\', 1) together. About how long does it take?',
        options: ['3 seconds', '2 seconds', '1 second'],
        answer: 1,
        explanation: 'Both wait at the same time, so the total is about the longest wait: 2 seconds.',
      },
    },
    { caption: 'While `a` waits, `b` waits too. `b` is done after 1 second, `a` after 2. The total is about the **longest** wait: 2 seconds, not 3.', duration: 9000 },
    { caption: '`gather` returns the results **in the order you passed them**: `a` first, even though `b` finished first.' },
    { caption: 'Async vs threads: asyncio is **one thread**, and a task gives up control only at an `await`. Threads can be switched at any moment. Both suit waiting; neither speeds up heavy computing.', duration: 10000 },
    { caption: 'Remember: calling an async function gives a coroutine; `await` runs it and pauses. Awaiting one by one adds the waits; `gather` overlaps them.', duration: 8000 },
  ],
  Scene,
});
