'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CODE = `def repeat(times):
    def decorator(func):
        @functools.wraps(func)
        def wrapper(*args):
            for _ in range(times):
                func(*args)
        return wrapper
    return decorator

@repeat(3)
def hello(name): ...`;

const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: '@repeat(3) means  hello = repeat(3)(hello)', tone: 'accent' },
  1: { text: 'repeat(3) runs first and returns a decorator', tone: 'muted' },
  2: { text: 'the decorator is applied to hello, like a plain decorator', tone: 'muted' },
  3: { text: 'the name hello now points at the wrapper', tone: 'success' },
  4: { text: "hello('Ana') prints hi Ana three times", tone: 'success' },
  5: { text: '@repeat without brackets: times would be the function itself', tone: 'danger' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hl = c.pick<number[]>({ 0: [10], 1: [1, 8], 2: [2, 7], 3: [4, 5, 6], 4: [5, 6], 5: [10], 6: [3] });
  const layer = (n: number): Tone => (s === n ? 'accent' : 'muted');
  return (
    <>
      <SceneTitle sub="the outer function takes the arguments and returns the decorator">Decorators with arguments</SceneTitle>

      <CodeBlock x={20} y={140} w={530} lineH={38} code={CODE} lineNumbers={false} highlight={hl} focus />

      {/* layer 1 */}
      <Box x={785} y={395} w={390} h={410} radius={22} fill="none" tone={layer(1)} show={c.at(1)}>
        <Label y={-178} size="sm" mono weight={650} tone={layer(1)}>
          1. repeat(times)
        </Label>
        <Label y={-144} size="xs" mono tone="muted">
          times = 3
        </Label>
      </Box>
      {/* layer 2 */}
      <Box x={785} y={440} w={320} h={290} radius={18} fill="none" tone={layer(2)} show={c.at(2)}>
        <Label y={-118} size="sm" mono weight={650} tone={layer(2)}>
          2. decorator(func)
        </Label>
        <Label y={-86} size="xs" mono tone="muted">
          func = hello
        </Label>
      </Box>
      {/* layer 3 */}
      <Box x={785} y={490} w={250} h={160} radius={14} fill={s === 4 ? 'soft' : 'surface'} tone={s === 3 || s === 4 ? 'accent' : 'ink'} glow={s === 4} show={c.at(3)}>
        <Label y={-50} size="sm" mono weight={650}>
          3. wrapper
        </Label>
        <Label y={0} size="xs" mono tone="muted">
          for 3 times:
        </Label>
        <Label y={34} size="xs" mono tone="muted">
          func(*args)
        </Label>
      </Box>

      {/* the name hello */}
      <Box x={680} y={665} w={110} h={52} label="hello" mono labelSize="sm" tone="success" show={c.at(3) && s !== 5 && s !== 6} />
      <Arrow from={[736, 650]} to={[770, 572]} tone="success" show={c.at(3) && s !== 5 && s !== 6} />

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={285} y={640} size="sm" weight={620} tone={n.tone} wrap={520} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}

      {/* functools.wraps */}
      <Label x={30} y={640} anchor="start" size="sm" mono weight={620} tone="danger" show={c.at(6)}>
        without wraps: hello.__name__ → &apos;wrapper&apos;
      </Label>
      <Label x={30} y={690} anchor="start" size="sm" mono weight={620} tone="success" show={c.at(6)} delay={0.3}>
        with wraps: hello.__name__ → &apos;hello&apos;
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A three-layer onion',
  steps: [
    { caption: 'We want `@repeat(3)` to run a function three times. A decorator with arguments is read in two steps: `@repeat(3)` means `hello = repeat(3)(hello)`.', duration: 7000 },
    { caption: 'Layer 1: `repeat(3)` runs first. It is a **decorator factory**: a function that builds a decorator. It returns `decorator`, which remembers `times = 3`.', duration: 7500 },
    { caption: 'Layer 2: that decorator is applied to `hello`, exactly like a plain decorator. Inside it, `func` is the original `hello`.' },
    {
      caption: 'Layer 3: the decorator builds `wrapper` and returns it, and the name `hello` now points at the wrapper. The wrapper is a **closure**: it remembers `times` from layer 1 and `func` from layer 2.',
      duration: 9000,
      checkpoint: {
        prompt: 'You now call hello("Ana") ten times. How many times does repeat(3) itself run?',
        options: ['Once, when def ran', 'Ten times', 'Thirty times'],
        answer: 0,
        explanation: 'Layers 1 and 2 run once, when the def line runs. Each later call only runs the wrapper.',
      },
    },
    { caption: 'Layers 1 and 2 ran **once**, when `def` ran. Calling `hello("Ana")` now runs only the **wrapper**, which calls the original `func` three times.', duration: 8000 },
    { caption: 'A classic mistake: `@repeat` without brackets means `hello = repeat(hello)`. The function lands in `times`, and the "decorated" `hello` silently prints nothing.' },
    { caption: 'The wrapper is a new function, so without help `hello.__name__` would be `\'wrapper\'` and the docstring would be lost. `@functools.wraps(func)` copies the original\'s name and docstring onto the wrapper. Use it in every decorator.', duration: 9500 },
  ],
  Scene,
});
