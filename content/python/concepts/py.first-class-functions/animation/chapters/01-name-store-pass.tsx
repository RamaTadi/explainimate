'use client';
import { Label, Memory, CodeBlock, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { MemFrame, MemObject } from '@/lesson';

const CODE = `def shout(text):
    return text.upper() + "!"

yell = shout
print(yell("hi"))

tools = [shout, len]
print(tools[1]("hi"))

def apply(func, value):
    return func(value)

print(apply(shout, "ok"))`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const fnTone = c.during(2, 2) || c.during(4, 5) ? ('accent' as const) : undefined;
  const names: MemFrame = {
    id: 'g',
    name: 'names',
    vars: [
      { name: 'shout', ref: 'f', tone: c.during(0, 1) ? 'accent' : undefined },
      ...(c.at(2) ? [{ name: 'yell', ref: 'f', tone: c.during(2, 2) ? ('accent' as const) : undefined }] : []),
      ...(c.at(3) ? [{ name: 'tools', ref: 'lst', tone: c.during(3, 3) ? ('accent' as const) : undefined }] : []),
    ],
  };
  const frames: MemFrame[] = [names];
  if (c.during(4, 5)) {
    frames.push({ id: 'call', name: 'inside apply', tone: 'info', vars: [{ name: 'func', ref: 'f', tone: 'accent' }, { name: 'value', value: '"ok"' }] });
  }
  const objects: MemObject[] = [
    { id: 'f', x: 850, y: 250, type: 'function', value: 'shout', w: 210, tone: fnTone ?? (c.during(0, 1) ? 'accent' : undefined) },
    ...(c.at(3)
      ? [
          { id: 'lst', x: 850, y: 410, type: 'list', value: '[ • , • ]', w: 210, tone: c.during(3, 3) ? ('accent' as const) : undefined, refs: [{ to: 'f' }, { to: 'len' }] },
          { id: 'len', x: 850, y: 570, type: 'function', value: 'len', w: 210 },
        ]
      : []),
  ];
  return (
    <>
      <SceneTitle sub="a function is a value: name it, store it, pass it">Functions are objects</SceneTitle>
      <CodeBlock
        x={30}
        y={140}
        w={440}
        lineH={36}
        lineNumbers={false}
        code={CODE}
        highlight={c.pick({ 0: [1, 2], 1: [], 2: [4, 5], 3: [7, 8], 4: [10, 11, 13], 6: [] })}
        focus={s < 6}
        show={s < 6}
      />
      <Memory top={210} frameX={480} frameW={200} frames={frames} objects={objects} show={s < 6} />

      <Label x={250} y={650} size="sm" mono tone="muted" show={c.during(1, 1)}>
        {'shout        →  <function shout>'}
      </Label>
      <Label x={250} y={700} size="sm" mono tone="accent" show={c.during(1, 1)}>
        {'shout("hi")  →  \'HI!\''}
      </Label>
      <Label x={500} y={675} size="sm" mono tone="success" show={c.during(2, 2)}>
        {'yell("hi") → \'HI!\'  ·  yell is shout → True'}
      </Label>
      <Label x={500} y={675} size="sm" mono tone="success" show={c.during(3, 3)}>
        {'tools[1] is len, so tools[1]("hi") → 2'}
      </Label>
      <Label x={500} y={675} size="sm" weight={620} tone="info" wrap={900} show={c.during(4, 4)}>
        the parameter func now refers to the shout function itself
      </Label>
      <Label x={500} y={675} size="sm" mono tone="success" show={c.during(5, 5)}>
        {'func(value) runs shout("ok")  →  \'OK!\''}
      </Label>

      <Label x={500} y={230} size="lg" weight={650} tone="accent" show={c.at(6)}>
        first-class: a function is a value
      </Label>
      <Label x={500} y={320} size="md" tone="ink" show={c.at(6)}>
        give it a name · store it · pass it · return it
      </Label>
      <Label x={500} y={420} size="md" weight={620} tone="info" wrap={880} show={c.at(6)}>
        higher-order function: takes or returns a function
      </Label>
      <Label x={500} y={490} size="sm" mono tone="muted" show={c.at(6)}>
        {'sorted(words, key=len)  ·  map(str.upper, words)'}
      </Label>
      <Label x={500} y={580} size="sm" mono tone="danger" show={c.at(6)}>
        {'key=len()  calls it now  ·  key=len  hands it over'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Name it, store it, pass it',
  steps: [
    { caption: '`def shout(...)` builds a **function object** and binds the name `shout` to it, just like `x = 5` binds `x` to a number. The name is only a label on the object.' },
    { caption: '`shout` with no parentheses is the function object itself. `shout("hi")` with parentheses **calls** it and gives back the result, `\'HI!\'`.', duration: 7500 },
    { caption: '`yell = shout` runs nothing and copies nothing. It attaches a second name to the **same** function, so `yell("hi")` also returns `\'HI!\'`.' },
    { caption: 'Functions can live inside data. `tools = [shout, len]` is a list holding two function objects; `tools[1]("hi")` picks `len` and calls it, giving 2.' },
    {
      caption: '`apply(shout, "ok")` passes the function itself as an argument. Inside `apply`, the parameter `func` refers to the `shout` function object.',
      checkpoint: {
        prompt: 'What does apply(shout, "ok") return?',
        options: ["'ok'", "'OK!'", 'the function shout', 'an error: func is not a function'],
        answer: 1,
        explanation: 'func refers to shout, so func(value) is shout("ok"), which returns \'OK!\'.',
      },
    },
    { caption: '`func(value)` calls whatever function arrived, here `shout("ok")`, and returns `\'OK!\'`. `apply` does not care which function it got.', duration: 7500 },
    { caption: 'Functions are **first-class** values: name them, store them, pass them, return them. A function that takes or returns a function is a **higher-order function**, like `sorted(words, key=len)`. Pass `len`, not `len()`.', duration: 9500 },
  ],
  Scene,
});
