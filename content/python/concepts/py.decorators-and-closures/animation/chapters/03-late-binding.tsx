'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const i = c.pick({ 0: 0, 1: 1, 2: 2 });
  const fixed = c.at(5);
  return (
    <>
      <SceneTitle sub="closures capture variables, not values">Late binding: the loop-lambda trap</SceneTitle>
      {!fixed ? (
        <CodeBlock x={60} y={140} w={700} size="xs" lineH={36} code={`fns = []\nfor i in range(3):\n    fns.append(lambda: i)\n\n[f() for f in fns]   # [2, 2, 2]`} highlight={c.pick({ 0: [2, 3], 3: [5] })} focus />
      ) : (
        <CodeBlock x={60} y={140} w={700} size="xs" lineH={36} code={`fns = []\nfor i in range(3):\n    fns.append(lambda i=i: i)   # value bound now\n\n[f() for f in fns]   # [0, 1, 2]`} highlight={[3]} highlightTone="success" focus />
      )}
      {[0, 1, 2].map((k) => (
        <Box key={k} x={200 + k * 220} y={470} w={170} h={80} label={`lambda #${k}`} labelSize="sm" show={c.at(k) || fixed} tone={fixed ? 'success' : 'ink'} sub={fixed ? `i = ${k}` : undefined} />
      ))}
      {!fixed && <Box x={420} y={650} w={240} h={80} label={`i → ${i}`} sub="one variable" mono tone="accent" fill="soft" glow={c.at(3)} />}
      {!fixed && [0, 1, 2].map((k) => <Arrow key={k} from={[200 + k * 220, 510]} to={[420, 610]} show={c.at(k)} tone="accent" trim={[2, 6]} />)}
      <Label x={820} y={380} size="lg" mono tone={fixed ? 'success' : 'danger'} show={c.at(3)}>
        {fixed ? '[0, 1, 2]' : '[2, 2, 2]'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Late binding: the loop-lambda trap',
  steps: [
    { caption: 'Build three functions in a loop, each meant to return its own `i`. First iteration: a lambda that refers to `i`…' },
    { caption: 'Second iteration: another lambda referring to `i`…' },
    { caption: 'Third: same. Notice each lambda captured the **variable** `i` — not its value at that moment. There is only one `i`.' },
    {
      caption: 'Call them after the loop. `i` is now 2, so every lambda returns **2**: `[2, 2, 2]`.',
      checkpoint: {
        prompt: '`fns = [lambda: i for i in range(3)]`. What is `[f() for f in fns]`?',
        options: ['`[0, 1, 2]`', '`[2, 2, 2]`', '`NameError`'],
        answer: 1,
        explanation: 'All three closures share one `i` (the comprehension’s), looked up when called — by then it is 2.',
      },
    },
    { caption: 'This is **late binding**: free variables are looked up when the function **runs**, not when it is defined. Same rule as `count` in the counter.' },
    { caption: 'Fix: bind the value at definition time. A default argument `i=i` is evaluated once, when each lambda is created — exactly the behavior that bit us with mutable defaults, now working for us.' },
    { caption: 'Now `[0, 1, 2]`. Alternatives: `functools.partial(f, i)`, or a factory function `make(i)` that returns the lambda, giving each closure its own cell.' },
  ],
  Scene,
});
