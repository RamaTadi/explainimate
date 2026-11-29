'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const DECO = `import time

def timed(func):
    def wrapper(*args, **kwargs):
        t0 = time.perf_counter()
        result = func(*args, **kwargs)
        dt = time.perf_counter() - t0
        print(func.__name__, f"{dt:.3f}s")
        return result
    return wrapper`;

function Scene() {
  const c = useLessonClock();
  const rebound = c.at(4);
  const call = c.at(6);
  return (
    <>
      <SceneTitle sub="@timed  ==  f = timed(f)">`@` is just assignment</SceneTitle>
      <CodeBlock x={50} y={140} w={560} size="xs" lineH={32} code={DECO} highlight={c.pick({ 0: [3, 10], 1: [4, 5, 6, 7, 8, 9], 2: [], 6: [5, 6, 7, 8, 9] })} focus={c.at(1)} />
      <CodeBlock x={50} y={505} w={560} size="xs" lineH={34} code={c.at(3) ? `@timed\ndef load(path): ...\n# same as:  load = timed(load)` : `def load(path): ...\nload = timed(load)`} highlight={c.at(2) ? [2] : []} />
      <Box x={800} y={250} w={200} h={70} label="name: load" mono labelSize="sm" />
      <Box x={800} y={420} w={260} h={90} label="wrapper" sub="closure over func" mono labelSize="sm" tone="accent" fill="soft" show={rebound} glow={call} />
      <Box x={800} y={610} w={260} h={80} label="original load" sub="still exists" mono labelSize="sm" tone={rebound ? 'muted' : 'ink'} />
      <Arrow from={[800, 285]} to={rebound ? [800, 375] : [800, 570]} tone="accent" trim={[0, 4]} draw={false} />
      <Arrow from={[800, 465]} to={[800, 570]} show={rebound} label="func" trim={[0, 4]} />
      <Label x={800} y={190} size="xs" tone="faint" show={c.at(5)}>
        runs at import time, once
      </Label>
    </>
  );
}

export default defineChapter({
  title: '`@` is just assignment',
  steps: [
    { caption: 'A decorator is just a function that **takes a function and returns a function**. `timed` takes `func` and returns a new function, `wrapper`.' },
    { caption: '`wrapper` is a closure over `func`. When called, it records the time, calls the original with whatever arguments it received (`*args, **kwargs`), prints the duration, and returns the result.' },
    { caption: 'Applying it by hand: define `load`, then `load = timed(load)`. The name `load` is **rebound** to the wrapper.' },
    { caption: 'The `@timed` line is pure syntax sugar for that exact rebinding, written above the `def`. Nothing more magical.' },
    {
      caption: 'After decoration, the name `load` points at `wrapper`. The original function still exists — reachable only through the wrapper’s closure cell `func`.',
      checkpoint: {
        prompt: 'When does the body of `timed` (not `wrapper`) run?',
        options: ['Every time `load()` is called', 'Once, when the `def load` statement executes — usually at import', 'Never — decorators are compile-time only'],
        answer: 1,
        explanation: '`@timed` calls `timed(load)` right after the function is defined. Only `wrapper` runs on each call.',
      },
    },
    { caption: 'So a decorator runs **once, when the `def` runs**, usually when the file is loaded, not on every call. Web frameworks use this: `@app.route(\'/home\')` records the function in a table of pages as the file loads.' },
    { caption: 'Each `load("data.csv")` call now enters `wrapper` first, which calls the real `load` through `func` and adds the timing around it.' },
  ],
  Scene,
});
