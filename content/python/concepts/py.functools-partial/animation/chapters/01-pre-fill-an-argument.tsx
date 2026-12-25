'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `from functools import partial

def power(base, exp):
    return base ** exp

square = partial(power, exp=2)
print(square(5))`;

const MX = 790;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const machines = s <= 5;
  return (
    <>
      <SceneTitle sub="a new function with some arguments already plugged in">functools.partial</SceneTitle>
      <CodeBlock
        x={30}
        y={150}
        w={520}
        lineNumbers={false}
        code={CODE}
        highlight={c.pick({ 0: [3, 4], 1: [], 2: [6], 4: [7], 5: [6] })}
        focus
        show={machines}
      />

      {/* the original two-socket function */}
      <Box x={MX} y={250} w={340} h={140} tone="ink" fill="surface" show={machines} />
      <Label x={MX} y={205} size="sm" mono weight={620} tone="muted" show={machines}>
        power
      </Label>
      <Box x={MX - 80} y={270} w={130} h={56} dashed mono labelSize="sm" label="base" tone="muted" fill="none" show={machines} />
      <Box x={MX + 80} y={270} w={130} h={56} dashed mono labelSize="sm" label="exp" tone="muted" fill="none" show={machines} />
      <Label x={290} y={520} size="sm" weight={620} tone="muted" wrap={480} show={c.during(0, 0)}>
        power has two sockets: both must be filled on every call
      </Label>
      <Label x={290} y={550} size="sm" mono tone="warning" show={c.during(1, 1)}>
        {'power(5, exp=2)\npower(7, exp=2)\npower(9, exp=2)'}
      </Label>
      <Label x={290} y={660} size="sm" weight={620} tone="warning" wrap={480} show={c.during(1, 1)}>
        the same exp=2, written again and again
      </Label>

      {/* the partial */}
      <Arrow from={[MX, 325]} to={[MX, 425]} tone="accent" show={c.at(2) && machines} />
      <Label x={MX + 20} y={375} size="xs" mono tone="accent" anchor="start" show={c.at(2) && machines}>
        partial(…)
      </Label>
      <Box x={MX} y={500} w={340} h={140} tone="accent" fill="soft" glow={c.during(2, 2)} show={c.at(2) && machines} />
      <Label x={MX} y={455} size="sm" mono weight={620} tone="accent" show={c.at(2) && machines}>
        square
      </Label>
      <Box
        x={MX - 80}
        y={520}
        w={130}
        h={56}
        dashed={!c.at(4)}
        mono
        labelSize="sm"
        label={c.at(4) ? 'base=5' : 'base'}
        tone={c.at(4) ? 'info' : 'muted'}
        fill={c.at(4) ? 'soft' : 'none'}
        show={c.at(2) && machines}
      />
      <Box x={MX + 80} y={520} w={130} h={56} mono labelSize="sm" label="exp=2" tone="success" fill="soft" show={c.at(2) && machines} />
      <Label x={290} y={540} size="sm" weight={620} tone="accent" wrap={480} show={c.during(2, 2)}>
        a new function object: it remembers power and exp=2, and calls nothing yet
      </Label>

      {/* the call */}
      <Box x={MX - 80} y={650} w={90} h={52} mono labelSize="md" label="5" tone="info" fill="soft" show={c.during(3, 3)} />
      <Arrow from={[MX - 80, 622]} to={[MX - 80, 552]} tone="info" show={c.during(3, 3)} />
      <Label x={290} y={540} size="sm" mono weight={620} tone="info" show={c.during(3, 3)}>
        square(5)
      </Label>
      <Arrow from={[MX + 80, 550]} to={[MX + 80, 630]} tone="success" show={c.during(4, 5)} />
      <Box x={MX + 80} y={660} w={150} h={56} mono label="25" tone="success" fill="soft" glow={c.during(4, 4)} show={c.during(4, 5)} />
      <Label x={290} y={540} size="sm" mono weight={620} tone="success" show={c.during(4, 4)}>
        {'square(5)  →  power(5, exp=2)'}
      </Label>
      <Label x={290} y={600} size="sm" weight={620} tone="muted" wrap={480} show={c.during(4, 4)}>
        your argument is added to the saved one, then power runs
      </Label>
      <Label x={290} y={540} size="sm" weight={620} tone="muted" show={c.during(5, 5)}>
        same job as a lambda:
      </Label>
      <Label x={290} y={590} size="sm" mono tone="info" show={c.during(5, 5)}>
        {'lambda base: power(base, exp=2)'}
      </Label>

      {/* where it helps */}
      <Label x={500} y={230} size="md" weight={620} tone="muted" wrap={880} show={c.at(6)}>
        tools like map and sorted(key=) want a one-argument function
      </Label>
      <Label x={500} y={330} size="md" mono tone="accent" show={c.at(6)}>
        {'parse_binary = partial(int, base=2)'}
      </Label>
      <Label x={500} y={410} size="md" mono tone="ink" show={c.at(6)}>
        {'list(map(parse_binary, ["101", "11"]))'}
      </Label>
      <Label x={500} y={480} size="md" mono weight={650} tone="success" show={c.at(6)}>
        {'→  [5, 3]'}
      </Label>
      <Label x={500} y={600} size="sm" weight={620} tone="info" wrap={860} show={c.at(7)}>
        partial(func, ...) pre-fills arguments and returns a new function; the original is unchanged
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Pre-fill an argument',
  steps: [
    { caption: '`power(base, exp)` is a function with two **sockets**: every call must fill both `base` and `exp`.' },
    { caption: 'Often one argument is always the same. If you only ever square numbers, you keep writing `exp=2` on every call.' },
    { caption: '`partial(power, exp=2)` plugs the `exp` socket with 2 and returns a **new function object**, here named `square`. It remembers `power` and `exp=2`; nothing is called yet.', duration: 9000 },
    {
      caption: 'Now call `square(5)`. Only the empty `base` socket is left, and 5 goes into it.',
      checkpoint: {
        prompt: 'What does square(5) return?',
        options: ['10', '25', '32', 'an error: power needs two arguments'],
        answer: 1,
        explanation: 'square adds 5 to the saved exp=2 and calls power(5, exp=2), which is 5 ** 2 = 25.',
      },
    },
    { caption: '`square(5)` adds your argument to the saved one and calls `power(5, exp=2)`, giving **25**. The original `power` is unchanged and still takes two arguments.', duration: 8000 },
    { caption: 'A lambda can do the same job: `lambda base: power(base, exp=2)`. `partial` says it more directly: this function, with this argument fixed.' },
    { caption: 'Where it really helps: `map`, `sorted(key=...)` and callbacks want a function of **one** argument. `partial(int, base=2)` turns `int` into a one-argument binary parser, so `map` gives `[5, 3]`.', duration: 9000 },
    { caption: 'In one sentence: `functools.partial` pre-fills some arguments and returns a new function; calling it passes the saved arguments plus yours to the original.' },
  ],
  Scene,
});
