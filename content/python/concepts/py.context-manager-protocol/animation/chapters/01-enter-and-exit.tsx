'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `with x as v:
    block`;

function Scene() {
  const c = useLessonClock();
  const summary = c.at(8);
  const failing = c.at(4);
  const stage = c.pick({ 0: 0, 1: 1, 2: 2, 3: 3, 4: 2, 5: 2, 6: 3 }) as number;
  return (
    <>
      <SceneTitle sub="the two methods behind with">__enter__ and __exit__</SceneTitle>
      {!summary && (
        <>
          <CodeBlock x={60} y={130} w={440} code={CODE} highlight={stage === 1 ? [1] : stage === 2 ? [2] : stage === 3 ? [1] : []} focus={c.at(1)} />
          <Box x={170} y={470} w={250} h={90} label="x.__enter__()" sub="set up" mono labelSize="sm" tone={stage === 1 ? 'accent' : 'ink'} fill={stage === 1 ? 'soft' : 'surface'} glow={stage === 1} show={c.at(1)} />
          <Box x={500} y={470} w={220} h={90} label="block" sub={failing ? 'raises an error' : 'runs'} mono labelSize="sm" tone={failing ? 'danger' : stage === 2 ? 'accent' : 'ink'} fill={stage === 2 || failing ? 'soft' : 'surface'} glow={stage === 2} show={c.at(2)} />
          <Box x={830} y={470} w={250} h={90} label="x.__exit__()" sub={failing ? 'gets the error' : 'clean up'} mono labelSize="sm" tone={stage === 3 ? 'success' : 'ink'} fill={stage === 3 ? 'soft' : 'surface'} glow={stage === 3} show={c.at(3)} />
          <Arrow from={[300, 470]} to={[385, 470]} show={c.at(2)} trim={0} />
          <Arrow from={[615, 470]} to={[700, 470]} show={c.at(3)} tone={failing ? 'danger' : 'ink'} trim={0} />
          <Label x={170} y={560} size="sm" tone="muted" wrap={240} show={c.during(1, 1)}>
            result is bound to v
          </Label>
          <Label x={830} y={560} size="sm" tone="success" wrap={260} show={c.during(3, 3)}>
            always called
          </Label>
          <Label x={830} y={560} size="sm" tone="info" wrap={260} show={c.during(6, 6)}>
            still called, with the error
          </Label>
          <Label x={500} y={660} size="md" weight={620} tone="success" wrap={820} show={c.at(7)}>
            return True: error swallowed. Return False: error continues
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={500} y={260} size="lg" weight={650} tone="ink">
            Context manager = two methods
          </Label>
          <Label x={500} y={360} size="md" mono tone="accent">
            __enter__  →  block  →  __exit__
          </Label>
          <Label x={500} y={460} size="sm" tone="muted" wrap={780}>
            __exit__ always runs. Its return value decides whether an error is swallowed.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: '__enter__ and __exit__',
  steps: [
    { caption: 'What does `with x as v:` actually do? It relies on two special methods that `x` must have. An object with both is a **context manager**.' },
    { caption: '**Step 1.** Python calls `x.__enter__()`. This is the set-up step, and whatever it returns is bound to the name `v`.', duration: 7000 },
    { caption: '**Step 2.** The indented block runs.' },
    { caption: '**Step 3.** Python calls `x.__exit__()`, the clean-up step. After a normal finish, it is **always** called.', duration: 7000 },
    { caption: 'Now suppose the block raises an error.' },
    {
      caption: 'Python still has to leave the block. Does it call `__exit__`?',
      checkpoint: {
        prompt: 'The block raised an error. Is `__exit__` still called?',
        options: ['No, the error skips it', 'Yes, always, and it receives the error'],
        answer: 1,
        explanation: '`__exit__` is called after a normal finish, an error, a return or a break. When there was an error, it is handed the error details.',
      },
    },
    { caption: '`__exit__` is called, and it is given the error as arguments. It can look at the error, but its **return value** decides what happens next.', duration: 7500 },
    { caption: 'If `__exit__` returns `True`, the error is **swallowed** and the program carries on. If it returns `False`, or nothing, the error continues as normal.', duration: 8500 },
    { caption: 'Remember: **`__enter__` → block → `__exit__`**. The exit step always runs, and its return value decides whether an error is swallowed.', duration: 8000 },
  ],
  Scene,
});
