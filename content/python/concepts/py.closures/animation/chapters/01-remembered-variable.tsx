'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `def make_counter():
    count = 0
    def inc():
        nonlocal count
        count += 1
        return count
    return inc
c = make_counter()
c()`;

function Scene() {
  const c = useLessonClock();
  const summary = c.at(8);
  const ended = c.at(3);
  const val = c.pick({ 0: 0, 3: 0, 4: 1, 6: 2 }) as number;
  return (
    <>
      <SceneTitle sub="a variable that outlives its function">A function that remembers</SceneTitle>
      {!summary && (
        <>
          <CodeBlock x={40} y={135} w={500} lineH={34} code={CODE} highlight={c.pick({ 0: [], 1: [8], 2: [7], 3: [8], 4: [5], 5: [9], 6: [5] })} focus={c.at(1)} />
          <Box x={770} y={225} w={330} h={110} tag="make_counter frame" label="count = 0" sub={ended ? 'the call has ended' : 'running'} mono tone={ended ? 'muted' : 'ink'} dashed={ended} fill={ended ? 'none' : 'surface'} show={c.at(1)} />
          <Box x={830} y={430} w={190} h={70} label="function inc" mono labelSize="sm" tone="ink" show={c.at(1)} />
          <Box x={640} y={430} w={80} h={64} label="c" mono tone="accent" fill="soft" show={c.at(2)} />
          <Arrow from={[680, 430]} to={[732, 430]} show={c.at(2)} trim={0} />
          <Box key={`cell${val}`} x={830} y={600} w={260} h={80} label={`count = ${val}`} sub="cell, attached to inc" mono tone="accent" fill="soft" glow={c.during(3, 3) || c.during(4, 4) || c.during(6, 6)} show={c.at(3)} />
          <Arrow from={[830, 466]} to={[830, 558]} show={c.at(3)} trim={0} />
          <Label x={290} y={560} size="sm" tone="muted" wrap={480} show={c.during(1, 1)}>
            def inc creates a function inside the call
          </Label>
          <Label x={290} y={560} size="sm" tone="muted" wrap={480} show={c.during(2, 2)}>
            the function is returned and bound to c
          </Label>
          <Label x={290} y={560} size="sm" tone="success" wrap={480} show={c.at(3) && !c.at(4)}>
            inc uses count, so Python keeps it in a cell
          </Label>
          <Label x={290} y={560} size="sm" tone="info" wrap={480} show={c.at(4) && !c.at(6)}>
            each call updates the same cell
          </Label>
          <Label x={290} y={560} size="sm" tone="success" wrap={480} show={c.at(6)}>
            the count carries on between calls
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={500} y={260} size="lg" weight={650} tone="ink">
            closure = function + remembered variables
          </Label>
          <Label x={500} y={360} size="md" tone="accent" wrap={820}>
            the variables live on in cells after the outer function returns
          </Label>
          <Label x={500} y={470} size="sm" tone="muted" wrap={780}>
            assigning to a remembered variable needs nonlocal; reading it does not
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'A function that remembers',
  steps: [
    { caption: 'A function\'s local variables normally vanish when it returns. A **closure** is what happens when an inner function needs one of them to survive.' },
    { caption: '`make_counter()` runs. It creates a local `count = 0`, and `def inc` creates a function **inside** the call.', duration: 7000 },
    { caption: '`return inc` hands that function back, and it is bound to the name `c`.' },
    { caption: 'The call to `make_counter` is over, so `count` should vanish. But `inc` uses it, so Python keeps `count` alive in a small box called a **cell**, attached to `inc`.', duration: 9000 },
    { caption: '`c()` runs `count += 1`. It updates the cell, so the value is now `1`.' },
    {
      caption: 'We call `c()` a second time.',
      checkpoint: {
        prompt: 'What does the second `c()` return?',
        options: ['`1`, because `count` starts from 0 again', '`2`, because the cell remembered `count`'],
        answer: 1,
        explanation: 'The cell stays attached to inc between calls, so count carries on from where it stopped.',
      },
    },
    { caption: 'It returns `2`. The cell kept `count` alive, so the function remembered its state between calls.', duration: 7000 },
    { caption: 'Calling `make_counter()` again would create a **new** `count` and a new cell, so two counters never affect each other.', duration: 7500 },
    { caption: 'Remember: a **closure** is a function plus the variables it remembers, kept in cells after the outer function returns. Use `nonlocal` to assign to one.', duration: 8500 },
  ],
  Scene,
});
