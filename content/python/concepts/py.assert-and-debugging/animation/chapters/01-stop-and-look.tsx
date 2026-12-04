'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const ASSERT = `def average(nums):
    assert len(nums) > 0, "need at least one number"
    return sum(nums) / len(nums)

average([5, 3])
average([])`;

const BUG = `def total(prices):
    t = 0
    for p in prices:
        t = p
    return t

print(total([5, 3, 2]))`;

const DBG = `def total(prices):
    t = 0
    for p in prices:
        breakpoint()
        t = p
    return t

print(total([5, 3, 2]))`;

const FIX = `def total(prices):
    t = 0
    for p in prices:
        t += p
    return t

print(total([5, 3, 2]))`;

const PAUSES = [
  { t: 0, p: 5 },
  { t: 5, p: 3 },
  { t: 3, p: 2 },
];

function Scene() {
  const c = useLessonClock();
  const partA = c.during(0, 3);
  const partB = c.at(4);
  const pause = c.pick<number>({ 0: -1, 5: 0, 6: 1, 7: 2, 8: -1 });
  const cur = PAUSES[pause];
  const code = c.during(4, 4) ? BUG : c.during(5, 7) ? DBG : FIX;
  return (
    <>
      <SceneTitle sub="assert checks an assumption; a debugger pauses so you can look">assert and debugging</SceneTitle>

      {/* ---- assert ---- */}
      <CodeBlock
        x={30}
        y={135}
        w={900}
        lineH={40}
        code={ASSERT}
        show={partA}
        highlight={c.pick({ 0: [2], 1: [5, 2], 2: [6, 2], 3: [2] })}
        highlightTone={c.during(2, 2) ? 'danger' : c.during(1, 1) ? 'success' : c.during(3, 3) ? 'warning' : 'accent'}
        focus={c.at(1)}
      />
      <Label x={500} y={460} size="sm" weight={620} tone="accent" wrap={880} show={c.during(0, 0)}>
        assert condition, message: &quot;this must be true here&quot;
      </Label>
      <Box x={500} y={480} w={620} h={90} label="len([5, 3]) > 0 is True" sub="nothing happens; average returns 4.0" mono labelSize="sm" tone="success" fill="soft" show={c.during(1, 1)} />
      <Box x={500} y={480} w={700} h={90} label="AssertionError: need at least one number" mono labelSize="sm" tone="danger" fill="soft" glow show={c.during(2, 2)} />
      <Label x={500} y={570} size="sm" weight={620} tone="danger" wrap={880} show={c.during(2, 2)}>
        the program stops at this line, right next to the cause
      </Label>
      <Box x={500} y={480} w={760} h={90} label="asserts can be switched off: python -O" sub="then the check silently disappears" mono labelSize="sm" tone="warning" fill="soft" show={c.during(3, 3)} />
      <Label x={500} y={580} size="sm" weight={620} tone="ink" wrap={880} show={c.during(3, 3)}>
        use assert for your own assumptions
      </Label>
      <Label x={500} y={625} size="sm" weight={620} tone="warning" wrap={880} show={c.during(3, 3)}>
        for bad user input, raise ValueError instead
      </Label>

      {/* ---- debugging ---- */}
      <CodeBlock
        x={30}
        y={135}
        w={520}
        lineH={40}
        code={code}
        show={partB}
        highlight={c.pick({ 4: [4, 7], 5: [4], 8: [4] })}
        highlightTone={c.during(4, 4) ? 'danger' : c.at(8) ? 'success' : 'accent'}
        cursor={c.during(5, 7) ? 4 : undefined}
      />
      <Label x={785} y={200} size="sm" mono weight={620} tone="danger" show={c.during(4, 4)}>
        prints 2, expected 10
      </Label>
      <Label x={785} y={300} size="sm" tone="muted" wrap={380} show={c.during(4, 4)}>
        quick way: add print(t, p) in the loop and read the output
      </Label>
      <Label x={785} y={400} size="sm" weight={620} tone="accent" wrap={380} show={c.during(4, 4)}>
        stronger way: pause and look
      </Label>

      <Box x={785} y={255} w={380} h={130} tag="pdb: program paused" tone="accent" fill="surface" show={c.during(5, 7)} />
      <Label x={615} y={225} anchor="start" size="sm" mono tone="muted" show={c.during(5, 7)}>
        (Pdb) p t, p
      </Label>
      <Label x={615} y={280} anchor="start" size="sm" mono weight={650} tone="accent" show={c.during(5, 7)}>
        {cur ? `(${cur.t}, ${cur.p})` : ''}
      </Label>
      {PAUSES.map((v, i) => (
        <Label key={i} x={615} y={370 + i * 42} anchor="start" size="sm" mono tone={i === 2 && c.during(7, 7) ? 'danger' : 'ink'} show={c.during(5, 7) && pause >= i}>
          {`pause ${i + 1}: t=${v.t}, p=${v.p}`}
        </Label>
      ))}
      <Label x={500} y={580} size="sm" tone="muted" wrap={900} show={c.during(5, 6)}>
        p: print a value · n: run the next line · c: continue to the next pause
      </Label>
      <Label x={500} y={580} size="sm" weight={620} tone="danger" wrap={900} show={c.during(7, 7)}>
        t never grows: t = p replaces the total instead of adding
      </Label>
      <Label x={785} y={250} size="xl" mono weight={680} tone="success" show={c.at(8)}>
        10
      </Label>
      <Label x={785} y={320} size="sm" tone="muted" wrap={380} show={c.at(8)}>
        fixed: t += p
      </Label>
      <Label x={500} y={600} size="sm" weight={620} tone="accent" wrap={900} show={c.at(8)}>
        guess, look at the real values, compare with what you expected
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Stop and look',
  steps: [
    { caption: '`assert` states something that **must** be true at this point: here, the list is not empty. It is a check on your own assumption.' },
    { caption: '`average([5, 3])`: the condition is true, so the assert does nothing and the function returns 4.0.' },
    {
      caption: '`average([])`: the condition is false. Python raises **`AssertionError`** with your message and stops right at that line, close to the real cause.',
      checkpoint: {
        prompt: '`average([])` runs. What happens at the assert line?',
        options: ['Nothing: assert only prints a warning', 'AssertionError with the message, and the program stops', 'It returns 0'],
        answer: 1,
        explanation: 'A false assert raises AssertionError carrying the message. Unhandled, it stops the program at that exact line.',
      },
    },
    { caption: 'Asserts can be **switched off**: running `python -O` skips them all. So use them for your own assumptions, and never to check user input; for that, raise `ValueError`.', duration: 8500 },
    { caption: 'Now a bug: `total([5, 3, 2])` prints 2 instead of 10. The quick way to investigate is **print debugging**: add `print(t, p)` in the loop. The stronger way is to pause the program and look.' },
    { caption: 'Put **`breakpoint()`** in the loop. The program pauses there and opens **pdb**, the Python debugger. `p t, p` prints the variables: `(0, 5)`. So far so good.' },
    { caption: 'Type `c` to continue to the next pause. Now `t` is 5 and `p` is 3. After this pass, `t` should become 8.' },
    {
      caption: 'Third pause: `t` is **3**, not 8. The total never grows; it just becomes the latest price. `t = p` replaces instead of adding.',
      duration: 8000,
      checkpoint: {
        prompt: 'At the second pause t=5, p=3. If the code were correct, what would t be at the third pause?',
        options: ['3', '8', '5'],
        answer: 1,
        explanation: 'A running total would be 5 + 3 = 8. The debugger shows 3, which proves t = p overwrites the total.',
      },
    },
    { caption: 'Fix it with `t += p`, and the result is 10. Whatever the tool, the method is the same: form a guess, look at the real values, compare them with what you expected.' },
  ],
  Scene,
});
