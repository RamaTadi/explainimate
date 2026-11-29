'use client';
import { CodeBlock, Label, Memory, SceneTitle, Split, defineChapter, useLessonClock, type MemObject } from '@/lesson';

const CODE = `s = 'hello'
s.upper()      # 'HELLO'
print(s)       # hello
nums = [3, 1, 2]
nums.sort()    # returns None
print(nums)    # [1, 2, 3]`;

const IMM = ['int, float, complex, bool', 'str, bytes', 'tuple', 'frozenset', 'None, range'];
const MUT = ['list', 'dict', 'set', 'bytearray', 'your own classes (by default)'];

function Scene() {
  const c = useLessonClock();
  const split = c.at(5);
  const objs: MemObject[] = [{ id: 's', x: 720, y: 260, type: 'str', value: "'hello'", w: 220 }];
  if (c.during(1, 1)) objs.push({ id: 'S', x: 720, y: 400, type: 'str', value: "'HELLO'", w: 220, tone: 'info' });
  if (c.at(2)) objs.push({ id: 'n', x: 720, y: 560, type: 'list', value: c.at(3) ? '[1, 2, 3]' : '[3, 1, 2]', w: 240, tone: c.during(3, 3) ? 'accent' : undefined });
  return (
    <>
      <SceneTitle sub="some objects can change, some never can">Two kinds of objects</SceneTitle>
      {!split && (
        <>
          <CodeBlock x={60} y={140} w={440} size="xs" lineH={36} code={CODE} highlight={c.pick({ 0: [], 1: [2], 2: [3], 3: [5], 4: [6] })} focus={c.at(1)} />
          <Memory
            top={440}
            frameW={240}
            frames={[{ id: 'g', name: 'module globals', vars: [{ name: 's', ref: 's' }, ...(c.at(2) ? [{ name: 'nums', ref: 'n', tone: c.during(3, 3) ? ('accent' as const) : undefined }] : [])] }]}
            objects={objs}
          />
          <Label x={720} y={485} size="xs" tone="info" show={c.during(1, 1)} wrap={300}>
            a new object; nothing refers to it, so it is freed
          </Label>
          <Label x={720} y={650} size="xs" tone="accent" show={c.during(3, 3)} wrap={320}>
            sorted in place; the method returns None
          </Label>
        </>
      )}
      {split && (
        <Split
          y={150}
          h={540}
          leftTitle="IMMUTABLE"
          rightTitle="MUTABLE"
          leftTone="info"
          rightTone="accent"
          left={
            <>
              {IMM.map((s, i) => (
                <Label key={s} x={28} y={100 + i * 56} anchor="start" size="sm" mono delay={i * 0.05}>
                  {s}
                </Label>
              ))}
              <Label x={28} y={420} anchor="start" size="sm" tone="muted" wrap={400} show={c.at(6)}>
                value fixed at creation; “changes” build new objects
              </Label>
            </>
          }
          right={
            <>
              {MUT.map((s, i) => (
                <Label key={s} x={28} y={100 + i * 56} anchor="start" size="sm" mono delay={i * 0.05} tone={c.at(7) && i === 4 ? 'accent' : 'ink'}>
                  {s}
                </Label>
              ))}
              <Label x={28} y={420} anchor="start" size="sm" tone="muted" wrap={400} show={c.at(6)}>
                methods change the object in place and return None
              </Label>
            </>
          }
        />
      )}
    </>
  );
}

export default defineChapter({
  title: 'Two kinds of objects',
  steps: [
    { caption: 'Two method calls that look alike. `s.upper()` on a string, and `nums.sort()` on a list. One changes its object and one does not.' },
    { caption: '`s.upper()` cannot change the string `s` refers to. It builds a **new** string, `\'HELLO\'`. We did not keep it, so nothing refers to it and it is thrown away.' },
    { caption: '`print(s)` prints `hello`. A string is **immutable**: once created, its value can never change.' },
    { caption: '`nums.sort()` reorders the list object itself. A list is **mutable**. By convention, methods that mutate return `None`, which is a reminder that no new object was made.' },
    {
      caption: 'Quick check on strings.',
      checkpoint: {
        prompt: '`s = \'hat\'; s.replace(\'h\', \'c\'); print(s)` prints?',
        options: ['`cat`', '`hat`', '`None`'],
        answer: 1,
        explanation: 'String methods return new strings. Without `s = s.replace(…)` the result is discarded and `s` still refers to `\'hat\'`.',
      },
    },
    { caption: '`hat`. Here is the split for the built-in types. **Immutable**: numbers, `str`, `bytes`, `tuple`, `frozenset`, `None`. **Mutable**: `list`, `dict`, `set`, `bytearray`.' },
    { caption: 'Immutable means the object offers no way to change its value. Every operation that seems to change it, like `upper`, `+` or `replace`, returns a new object. Mutable objects have methods that change them in place.' },
    {
      caption: 'Instances of the classes you write are **mutable by default**: `obj.x = 5` changes the object. You have to opt in to immutability, for example with `@dataclass(frozen=True)`.',
      notes: 'Mutability is a property of the type (what operations it offers), not of the variable. There is no way to make a name “const” in Python.',
    },
  ],
  Scene,
});
