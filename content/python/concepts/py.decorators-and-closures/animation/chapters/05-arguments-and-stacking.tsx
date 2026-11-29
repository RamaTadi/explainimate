'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const stack = c.at(4);
  return (
    <>
      <SceneTitle sub="three layers, and an order that surprises people">Decorators with arguments, and stacking</SceneTitle>
      {!stack && (
        <>
          <CodeBlock x={50} y={140} w={620} size="xs" lineH={32} code={`def retry(times):                 # 1. factory: takes options\n    def decorate(func):           # 2. the actual decorator\n        @functools.wraps(func)\n        def wrapper(*a, **kw):    # 3. runs on every call\n            for attempt in range(times):\n                try:\n                    return func(*a, **kw)\n                except IOError:\n                    if attempt == times - 1: raise\n        return wrapper\n    return decorate\n\n@retry(times=3)          # = fetch = retry(3)(fetch)\ndef fetch(url): ...`} highlight={c.pick({ 0: [13], 1: [1, 11], 2: [2, 10], 3: [4, 5, 6, 7, 8, 9] })} focus />
          <Box x={840} y={260} w={220} h={70} label="retry(3)" mono labelSize="sm" tone={c.during(1, 1) ? 'accent' : 'ink'} />
          <Box x={840} y={400} w={220} h={70} label="decorate(fetch)" mono labelSize="sm" show={c.at(2)} tone={c.during(2, 2) ? 'accent' : 'ink'} />
          <Box x={840} y={540} w={220} h={70} label="wrapper" mono labelSize="sm" show={c.at(3)} tone="accent" fill="soft" />
          <Arrow from={[840, 295]} to={[840, 365]} show={c.at(2)} label="returns" trim={[0, 4]} />
          <Arrow from={[840, 435]} to={[840, 505]} show={c.at(3)} label="returns" trim={[0, 4]} />
        </>
      )}
      {stack && (
        <>
          <CodeBlock x={50} y={140} w={420} size="sm" code={`@a\n@b\ndef f(): ...\n\n# f = a(b(f))`} highlight={c.pick({ 4: [2], 5: [1], 6: [5] })} />
          <Box x={720} y={300} w={360} h={250} label="" tone="accent" fill="none" tag="a’s wrapper" show={c.at(5)} />
          <Box x={720} y={320} w={260} h={160} label="" tone="info" fill="none" tag="b’s wrapper" />
          <Box x={720} y={340} w={160} h={70} label="f" mono labelSize="sm" />
          <Label x={720} y={620} size="sm" tone="muted" show={c.at(6)} wrap={420}>
            applied bottom-up (b, then a); on a call, a runs first, then b, then f
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Decorators with arguments, and stacking',
  steps: [
    { caption: '`@retry(times=3)` has parentheses — so `retry` is **called first**. `@` then needs whatever that call returns to be a decorator.' },
    { caption: 'Layer 1, `retry(times)`, is a **decorator factory**: it captures the options in a closure and returns…' },
    { caption: '…layer 2, `decorate(func)`, the real decorator, which receives `fetch` and returns…' },
    { caption: '…layer 3, `wrapper`, which runs on every call with both `times` and `func` available through closures. `@retry(times=3)` ≡ `fetch = retry(3)(fetch)`.' },
    { caption: 'Stacking: `@a` above `@b` above `def f`. Decorators apply **bottom-up**: `b` wraps `f` first.' },
    {
      caption: 'Then `a` wraps the result. So `f = a(b(f))` — `a`’s wrapper is the outermost layer.',
      checkpoint: {
        prompt: '`@log` above `@cache` above `def f`. On a cache hit, does `log` still record the call?',
        options: ['Yes — log is outermost, so it runs before cache is consulted', 'No — cache returns before log runs', 'It depends on import order'],
        answer: 0,
        explanation: '`f = log(cache(f))`. A call enters log’s wrapper first, which then calls cache’s wrapper — which may return a cached value without reaching `f`.',
      },
    },
    { caption: 'On a call, the order flips: the **outermost** wrapper runs first. Order matters — `@app.route` over `@login_required` behaves very differently from the reverse.' },
    { caption: 'Summary: a closure is a function plus the variables it captured (in cells, looked up late). A decorator is a callable that takes a function and returns a replacement — applied once at definition time, with `functools.wraps` to keep the original’s identity.' },
  ],
  Scene,
});
