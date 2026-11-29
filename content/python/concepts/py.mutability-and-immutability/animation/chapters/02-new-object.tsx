'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock, type MemObject } from '@/lesson';

const CODE = `a = 'ab'
b = a
a += 'c'
print(a, b)   # abc ab

x = [1]
y = x
x += [2]
print(x, y)   # [1, 2] [1, 2]`;

function Scene() {
  const c = useLessonClock();
  const objs: MemObject[] = [{ id: 'ab', x: 660, y: 410, type: 'str', value: "'ab'", w: 170 }];
  if (c.at(1)) objs.push({ id: 'abc', x: 880, y: 410, type: 'str', value: "'abc'", w: 170, tone: c.during(1, 2) ? 'info' : undefined });
  if (c.at(3)) objs.push({ id: 'l', x: 770, y: 620, type: 'list', value: c.at(4) ? '[1, 2]' : '[1]', w: 240, tone: c.during(4, 5) ? 'accent' : undefined });
  return (
    <>
      <SceneTitle sub="for immutables, every change builds a new object">A “change” makes a new object</SceneTitle>
      <CodeBlock x={60} y={140} w={430} size="xs" lineH={30} code={CODE} highlight={c.pick({ 0: [1, 2], 1: [3], 2: [4], 3: [6, 7], 4: [8], 5: [9], 6: [] })} focus={c.during(0, 5)} />
      <Memory
        top={478}
        frameW={240}
        heapLabel={false}
        frames={[
          {
            id: 'g',
            name: 'module globals',
            vars: [
              { name: 'a', ref: c.at(1) ? 'abc' : 'ab', tone: c.during(1, 2) ? 'info' : undefined },
              { name: 'b', ref: 'ab' },
              ...(c.at(3) ? [{ name: 'x', ref: 'l', tone: c.during(4, 4) ? ('accent' as const) : undefined }, { name: 'y', ref: 'l' }] : []),
            ],
          },
        ]}
        objects={objs}
      />
      <Label x={770} y={490} size="sm" mono tone="muted" show={c.during(1, 2)}>
        id(a) changed
      </Label>
      <Label x={770} y={715} size="sm" mono tone="muted" show={c.during(4, 5)}>
        id(x) unchanged
      </Label>
      <Label x={770} y={260} size="md" tone="success" show={c.at(6)} wrap={420} weight={600}>
        Sharing an immutable object is always safe.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A “change” makes a new object',
  steps: [
    { caption: '`a = \'ab\'` and `b = a`: one string, two names. With a list this is where aliasing bugs start. Watch what happens with a string.' },
    { caption: '`a += \'c\'`. Strings have no in-place add, so Python builds a **new** string `\'abc\'` and rebinds `a` to it. `id(a)` is now different.' },
    {
      caption: 'What does `print(a, b)` show?',
      checkpoint: {
        prompt: '`a = \'ab\'; b = a; a += \'c\'`. What is `b`?',
        options: ['`\'abc\'`', '`\'ab\'`'],
        answer: 1,
        explanation: 'The original string could not change, so `+=` made a new one for `a`. `b` still refers to the untouched original.',
      },
    },
    { caption: '`abc ab`. Now the same shape with a list: `x = [1]`, `y = x`.' },
    { caption: '`x += [2]` extends the list **in place** and keeps the same identity. `y` refers to the same object, so it sees `[1, 2]` too.' },
    { caption: '`[1, 2] [1, 2]`. The code has the same shape, but the type decides the outcome. `+=` mutates a list, while on a string it can only build a new object.' },
    {
      caption: 'This is the practical payoff. When an object is immutable, aliases can never surprise you, because nobody can change it under you. You can share it freely, with no defensive copies.',
      duration: 8500,
    },
  ],
  Scene,
});
