'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const DEFAULT = `fns = [lambda i=i: i for i in range(3)]
# default evaluated now; stored in __defaults__
fns[0](10)   # 10 (caller can override!)`;

const FACTORY = `def make(i):          # each call: a new scope
    return lambda: i

fns = [make(i) for i in range(3)]`;

const PARTIAL = `from functools import partial
show = print
fns = [partial(show, i) for i in range(3)]
# partial stores the value: fns[0].args == (0,)`;

const FX = [210, 430, 650];

function Scene() {
  const c = useLessonClock();
  const mode = c.pick({ 0: 'default', 3: 'factory', 5: 'partial', 7: 'summary' });
  return (
    <>
      <SceneTitle sub="bind the value at creation time">Three fixes</SceneTitle>
      {mode === 'default' && (
        <>
          <CodeBlock x={60} y={140} w={760} size="xs" lineH={36} code={DEFAULT} highlight={c.pick({ 0: [1], 1: [2], 2: [3] })} highlightTone={c.at(2) ? 'warning' : 'success'} focus />
          {FX.map((x, k) => (
            <Box key={k} x={x} y={450} w={190} h={90} label={`λ #${k}`} sub={`defaults: (${k},)`} labelSize="sm" tone="success" delay={k * 0.1} />
          ))}
          <Label x={500} y={600} size="sm" tone="warning" show={c.at(2)} wrap={860}>
            Side effect: i becomes a parameter. Make it keyword-only to discourage misuse: lambda *, i=i: i
          </Label>
        </>
      )}
      {mode === 'factory' && (
        <>
          <CodeBlock x={60} y={140} w={760} size="xs" lineH={36} code={FACTORY} highlight={c.pick({ 3: [1, 2], 4: [4] })} highlightTone="success" focus />
          {FX.map((x, k) => (
            <Box key={k} x={x} y={430} w={180} h={80} label={`λ #${k}`} labelSize="sm" tone="success" delay={k * 0.1} />
          ))}
          {FX.map((x, k) => (
            <Arrow key={k} from={[x, 470]} to={[x, 545]} tone="success" trim={[2, 6]} />
          ))}
          {FX.map((x, k) => (
            <Box key={k} x={x} y={590} w={180} h={80} label={`cell: ${k}`} mono labelSize="sm" tone="info" fill="soft" delay={k * 0.1} />
          ))}
          <Label x={500} y={700} size="sm" tone="muted" show={c.at(4)} wrap={860}>
            three calls to make → three scopes → three cells
          </Label>
        </>
      )}
      {mode === 'partial' && (
        <>
          <CodeBlock x={60} y={140} w={760} size="xs" lineH={36} code={PARTIAL} highlight={c.pick({ 5: [3], 6: [4] })} highlightTone="success" focus />
          {FX.map((x, k) => (
            <Box key={k} x={x} y={450} w={190} h={90} label="partial" sub={`args=(${k},)`} labelSize="sm" tone="success" delay={k * 0.1} />
          ))}
        </>
      )}
      {mode === 'summary' && (
        <>
          {[
            { t: 'lambda i=i: i', s: 'shortest; adds a parameter', tone: 'success' as const },
            { t: 'make(i) factory', s: 'clearest; a new scope per value', tone: 'success' as const },
            { t: 'functools.partial(f, i)', s: 'binds arguments to an existing function', tone: 'success' as const },
          ].map((b, i) => (
            <Box key={b.t} x={500} y={220 + i * 130} w={760} h={100} label={b.t} sub={b.s} mono labelSize="sm" tone={b.tone} delay={i * 0.12} />
          ))}
          <Label x={500} y={640} size="sm" tone="muted" wrap={860}>
            All three capture the value when the function is created, not when it runs.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Three fixes',
  steps: [
    {
      caption: 'Fix 1: a **default argument**. `lambda i=i: i` evaluates the right-hand `i` **when each lambda is created**, and stores the value in that function’s `__defaults__`.',
      notes: 'This is the same rule that makes mutable defaults dangerous (py.mutable-default-args): defaults are evaluated once, at definition time. Here that is exactly what we want.',
    },
    { caption: 'Now each function has its own default: 0, 1 and 2, and `[f() for f in fns]` is `[0, 1, 2]`. Inside the body, `i` is now a **local parameter**, not a free variable.' },
    { caption: 'The catch: `i` is now part of the signature, so `fns[0](10)` returns 10. Marking it keyword-only with `lambda *, i=i: i` makes accidental overrides less likely.' },
    {
      caption: 'Fix 2: a **factory function**. Each call to `make(i)` creates a new scope with its own `i`, so each returned lambda closes over its **own** cell.',
      checkpoint: {
        prompt: 'With `fns = [make(i) for i in range(3)]`, is `fns[0].__closure__[0] is fns[1].__closure__[0]`?',
        options: ['`True`, one shared cell as before', '`False`, each call to `make` made a new cell'],
        answer: 1,
        explanation: 'A cell belongs to one execution of the enclosing function. Three calls to `make` give three cells holding 0, 1 and 2.',
      },
    },
    { caption: 'Three calls, three scopes, three cells. This is the clearest fix for anything longer than a one-liner, and it adds no parameters to the signature.' },
    { caption: 'Fix 3: `functools.partial(show, i)`. It returns a callable that stores `i`’s **current value** in its `args`, ready to pass to `show` later.' },
    { caption: '`partial` objects are also easier to inspect and pickle than lambdas, which helps when callbacks go to a thread pool or a multiprocessing worker.' },
    {
      caption: 'All three fixes work for the same reason: they evaluate `i` **when the function is created**, instead of looking it up when it runs.',
      duration: 8000,
    },
  ],
  Scene,
});
