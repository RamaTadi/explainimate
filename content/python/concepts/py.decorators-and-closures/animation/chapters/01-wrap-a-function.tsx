'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `def timed(func):
    def wrapper(*a):
        t = time.time()
        r = func(*a)
        print(time.time() - t)
        return r
    return wrapper
@timed
def load(path): ...`;

function Scene() {
  const c = useLessonClock();
  const summary = c.at(10);
  const hasWrapper = c.at(3);
  const rebound = c.at(4);
  const phase = c.pick({ 0: 0, 6: 1, 7: 2, 8: 3 }) as number;
  const tone = (p: number) => (phase === p ? 'accent' : 'ink');
  return (
    <>
      <SceneTitle sub="the name load ends up pointing at a wrapper">How a decorator wraps</SceneTitle>
      {!summary && (
        <>
          <CodeBlock x={40} y={135} w={520} lineH={34} code={CODE} highlight={c.pick({ 0: [], 1: [9], 2: [8, 9], 3: [2, 7], 4: [8], 5: [8], 6: [3], 7: [4], 8: [5] })} focus={c.at(1)} />
          <Box x={630} y={220} w={100} h={54} label="load" mono labelSize="sm" tone="accent" fill="soft" show={c.at(1)} />
          <Box x={850} y={220} w={250} h={64} label="load (original)" mono labelSize="sm" tone={phase === 2 ? 'accent' : 'ink'} show={c.at(1)} />
          <Arrow from={[682, 220]} to={[748, 220]} show={c.at(1) && !rebound} trim={0} />
          <Box x={780} y={510} w={370} h={250} radius={18} fill="none" tone={hasWrapper ? 'info' : 'muted'} show={hasWrapper} />
          <Label x={780} y={660} size="xs" tone="info" show={hasWrapper}>
            the wrapper, made by timed
          </Label>
          <Box x={780} y={430} w={310} h={54} label="start the timer" mono labelSize="sm" tone={tone(1)} fill={phase === 1 ? 'soft' : 'surface'} show={hasWrapper} />
          <Box x={780} y={510} w={310} h={54} label="func(...)" sub="the original" mono labelSize="sm" tone={tone(2)} fill={phase === 2 ? 'soft' : 'surface'} show={hasWrapper} />
          <Box x={780} y={590} w={310} h={54} label="print the time" mono labelSize="sm" tone={tone(3)} fill={phase === 3 ? 'soft' : 'surface'} show={hasWrapper} />
          <Arrow from={[940, 510]} to={[945, 254]} dashed tone="info" bend={-0.15} show={hasWrapper} trim={[0, 4]} />
          <Arrow from={[615, 248]} to={[660, 384]} tone="accent" show={rebound} trim={[0, 4]} />
          <Label x={290} y={560} size="sm" tone="muted" wrap={480} show={c.during(1, 1)}>
            def creates the original function, bound to load
          </Label>
          <Label x={290} y={560} size="sm" tone="info" wrap={480} show={c.during(2, 2)}>
            @timed means load = timed(load)
          </Label>
          <Label x={290} y={560} size="sm" tone="info" wrap={480} show={c.during(3, 3)}>
            timed builds a wrapper that remembers the original as func
          </Label>
          <Label x={290} y={560} size="sm" tone="success" wrap={480} show={c.during(4, 5)}>
            the name load is rebound to the wrapper, once, when def runs
          </Label>
          <Label x={290} y={560} size="sm" tone="muted" wrap={480} show={c.during(6, 8)}>
            calling load(...) now runs the wrapper
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={500} y={260} size="lg" weight={650} tone="ink">
            @d above def f  =  f = d(f)
          </Label>
          <Label x={500} y={360} size="md" tone="accent" wrap={820}>
            a decorator replaces a function with a wrapper that adds behaviour around it
          </Label>
          <Label x={500} y={470} size="sm" tone="muted" wrap={780}>
            it runs once, when def runs, not on every call
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'How a decorator wraps a function',
  steps: [
    { caption: 'A **decorator** is a function that takes a function and returns a new one. Here `timed` will add timing around any function.' },
    { caption: '`def load` creates the original function, and the name `load` points at it.' },
    { caption: 'The line `@timed` above it is shorthand for `load = timed(load)`. Python hands the original function to `timed`.', duration: 7000 },
    { caption: '`timed` builds a **wrapper** function. The wrapper remembers the original as `func`, because it is a closure.', duration: 7500 },
    { caption: 'Python rebinds the name `load` to the **wrapper**. This happens **once**, when the `def` line runs, not on every call.', duration: 8000 },
    {
      caption: 'Now the program calls `load(\'data.txt\')`.',
      checkpoint: {
        prompt: 'What runs when we call `load(\'data.txt\')`?',
        options: ['The original function directly', 'The wrapper, which calls the original'],
        answer: 1,
        explanation: 'The name load now points at the wrapper, so the wrapper runs first and decides when to call the original.',
      },
    },
    { caption: 'The wrapper runs. First, it starts a timer.' },
    { caption: 'Then it calls the **original** function with the same arguments, and keeps the result.' },
    { caption: 'Then it prints the elapsed time and returns the original\'s result. The caller never notices the wrapper.', duration: 7000 },
    { caption: 'The wrapper took `*args` and `**kwargs` (any arguments) so it can pass along whatever the original needs.' },
    { caption: 'Remember: **`@d` means `f = d(f)`**. A decorator swaps a function for a wrapper that adds behaviour around the original.', duration: 8500 },
  ],
  Scene,
});
