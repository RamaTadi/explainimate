'use client';
import { Arrow, Box, Dim, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

interface Frame {
  left: string;
  op: string;
  right: string;
  leftTruthy: boolean;
  stop: boolean;
  result: string;
  note: string;
  danger?: boolean;
}

const FRAMES: Record<number, Frame | null> = {
  0: null,
  1: { left: '0', op: 'or', right: '5', leftTruthy: false, stop: false, result: '5', note: 'left is falsy, so the answer depends on the right side' },
  2: { left: '"Ada"', op: 'or', right: '"guest"', leftTruthy: true, stop: true, result: '"Ada"', note: 'left is truthy: "or" already knows the answer' },
  3: { left: '3', op: 'and', right: '4', leftTruthy: true, stop: false, result: '4', note: 'left is truthy, so the answer depends on the right side' },
  4: { left: '0', op: 'and', right: '4', leftTruthy: false, stop: false, result: '?', note: '' },
  5: { left: '0', op: 'and', right: '4', leftTruthy: false, stop: true, result: '0', note: 'left is falsy: "and" already knows the answer' },
  6: null,
  7: { left: 'x is not None', op: 'and', right: 'x > 3', leftTruthy: false, stop: true, result: 'False', note: 'x = None: left is False, so x > 3 (which would crash) never runs' },
  8: { left: 'count', op: 'or', right: '10', leftTruthy: false, stop: false, result: '10', note: 'count = 0 is falsy, so a real zero gets replaced by 10', danger: true },
  9: null,
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(FRAMES);
  return (
    <>
      <SceneTitle sub="left to right, stop when the answer is known">Short-circuit: and / or</SceneTitle>

      <Label x={500} y={250} size="lg" mono show={c.during(0, 0)}>
        print(0 or 5)
      </Label>
      <Label x={500} y={340} size="md" tone="muted" wrap={800} show={c.during(0, 0)}>
        True? False? Neither.
      </Label>

      {f && (
        <>
          <Box x={270} y={320} w={300} h={100} mono label={f.left} tone={f.leftTruthy ? 'success' : 'muted'} glow={f.stop} />
          <Label x={500} y={320} size="lg" mono weight={620} tone="accent">
            {f.op}
          </Label>
          <Dim when={f.stop}>
            <Box x={730} y={320} w={300} h={100} mono label={f.right} tone={f.stop ? 'faint' : 'ink'} dashed={f.stop} />
          </Dim>
          <Label x={270} y={405} size="sm" tone={f.leftTruthy ? 'success' : 'muted'}>
            {f.leftTruthy ? 'truthy' : 'falsy'}
          </Label>
          <Box x={730} y={405} w={250} h={46} label="never evaluated" labelSize="sm" tone="danger" fill="soft" show={f.stop} />
          <Arrow from={[420, 250]} to={[580, 250]} trim={0} tone="accent" label="look right" show={!f.stop} />
          <Label x={500} y={520} size="lg" mono weight={620} tone={f.danger ? 'danger' : f.result === '?' ? 'accent' : 'success'}>
            {`→ ${f.result}`}
          </Label>
          <Label x={500} y={610} size="sm" tone="muted" wrap={860}>
            {f.note}
          </Label>
        </>
      )}

      <Label x={500} y={260} size="md" weight={620} show={c.during(6, 6)}>
        {'a or b  →  first truthy value'}
      </Label>
      <Label x={500} y={340} size="md" weight={620} show={c.during(6, 6)}>
        {'a and b  →  first falsy value'}
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={800} show={c.during(6, 6)}>
        none found? return the last value
      </Label>
      <Label x={500} y={350} size="md" weight={620} tone="success" wrap={860} show={c.at(9)}>
        and / or return one of their operands, and the right side runs only when needed.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Stop when the answer is known',
  steps: [
    { caption: 'What does `print(0 or 5)` show? Not `True`, not `False`: it prints `5`. `and` and `or` return **one of the values** you gave them.' },
    { caption: '`0 or 5`: `or` asks "is either one true?". The left side `0` is **falsy** (counts as false), so the answer depends entirely on the right side. `or` returns the right value: `5`.' },
    { caption: '`"Ada" or "guest"`: the left side is **truthy**, so "is either true?" is already yes. Python returns `"Ada"` and **never even looks** at the right side. This stopping early is called **short-circuiting**.', duration: 8000 },
    { caption: '`3 and 4`: `and` asks "are both true?". The left side is truthy, so it all depends on the right side. `and` returns `4`.' },
    {
      caption: 'Now `0 and 4`. The left side is `0`.',
      checkpoint: {
        prompt: 'What does 0 and 4 evaluate to?',
        options: ['4', '0', 'False'],
        answer: 1,
        explanation: 'The left side 0 is falsy, so "are both true?" is already no. and stops and returns that left value itself: 0 (not the boolean False).',
      },
    },
    { caption: 'The left side is falsy, so "are both true?" is already no. `and` stops and returns the left value itself: `0`, not the boolean `False`.', duration: 6500 },
    { caption: 'The rule in one line: **`or` returns the first truthy value, `and` returns the first falsy value**. If there is none, each returns the last value.' },
    { caption: 'Why stopping matters: a **guard**. With `x = None`, `x is not None and x > 3` stops at the left side, so `x > 3`, which would raise an error, never runs.', duration: 7500 },
    { caption: 'Why the returned value matters: `name or "guest"` is a neat default. But `count or 10` with `count = 0` gives `10`, because `0` is falsy. When zero is valid, write `count if count is not None else 10`.', duration: 8500 },
    { caption: '`and`/`or` work left to right, stop once the answer is known, and return an operand. `not` is the odd one out: it always returns a real `True` or `False`.' },
  ],
  Scene,
});
