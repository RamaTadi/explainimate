'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const ROWS = [
  { you: 'a + b', py: 'a.__add__(b)' },
  { you: 'a == b', py: 'a.__eq__(b)' },
  { you: 'len(x)', py: 'x.__len__()' },
  { you: 'x[0]', py: 'x.__getitem__(0)' },
];
const Y = [235, 335, 435, 535];
const VECTOR = `class Vector:
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __add__(self, other):
        return Vector(self.x + other.x, self.y + other.y)`;

const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'a and b are two Vector objects', tone: 'muted' },
  1: { text: 'the + sign becomes a method call on the left object', tone: 'accent' },
  2: { text: '__add__ builds and returns a new Vector', tone: 'success' },
  3: { text: 'operators and built-in functions all rewrite to dunder methods', tone: 'accent' },
  4: { text: 'built-in types bring their own methods: + adds numbers, joins text', tone: 'info' },
  5: { text: 'no __add__ on the class: the operator does not work', tone: 'danger' },
  6: { text: 'define the dunder method, and your class works with the operator', tone: 'success' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const broken = s === 5;
  const rowsShown = s >= 3 ? 4 : 1;
  return (
    <>
      <SceneTitle sub="Python rewrites operators into special method calls">Dunder methods</SceneTitle>

      <Label x={230} y={170} size="sm" weight={650} tone="muted">
        you write
      </Label>
      <Label x={700} y={170} size="sm" weight={650} tone="muted" show={c.at(1)}>
        Python calls
      </Label>

      {ROWS.map((r, i) => {
        const first = i === 0;
        const you = first && broken ? 'p + q' : r.you;
        const py = first && broken ? 'no __add__  →  TypeError' : r.py;
        const tone: Tone = first && broken ? 'danger' : first && s <= 2 ? 'accent' : s === 3 ? 'accent' : 'ink';
        return (
          <g key={r.you}>
            <Box x={230} y={Y[i] ?? 0} w={260} h={70} mono label={you} labelSize="md" tone={tone} fill={tone === 'ink' ? 'surface' : 'soft'} show={i < rowsShown} delay={s === 3 ? i * 0.35 : 0} />
            <Arrow from={[360, Y[i] ?? 0]} to={[510, Y[i] ?? 0]} trim={[8, 8]} tone={first && broken ? 'danger' : 'accent'} show={i < rowsShown && c.at(1)} delay={s === 3 ? i * 0.35 + 0.2 : 0} draw />
            <Box x={700} y={Y[i] ?? 0} w={380} h={70} mono label={py} labelSize="sm" tone={tone} fill={tone === 'ink' ? 'surface' : 'soft'} dashed={first && broken} glow={first && s === 1} show={i < rowsShown && c.at(1)} delay={s === 3 ? i * 0.35 + 0.3 : 0} />
          </g>
        );
      })}

      <CodeBlock x={50} y={350} w={900} lineH={36} code={VECTOR} lineNumbers={false} highlight={s === 2 ? [4, 5] : []} focus={s === 2} show={c.during(0, 2)} />
      <Label x={500} y={635} size="sm" mono tone="faint" show={c.during(0, 1)}>
        a, b = Vector(1, 2), Vector(3, 4)
      </Label>
      <Label x={700} y={300} size="sm" mono weight={650} tone="success" show={c.during(2, 2)}>
        → Vector(4, 6)
      </Label>
      <Label x={260} y={635} size="sm" mono tone="info" show={c.during(4, 4)}>
        {"1 + 2  →  int's __add__"}
      </Label>
      <Label x={740} y={635} size="sm" mono tone="info" show={c.during(4, 4)}>
        {"\"a\" + \"b\"  →  str's __add__"}
      </Label>

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={500} y={700} size="sm" weight={620} tone={n.tone} wrap={940} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'Operators are method calls',
  steps: [
    { caption: '`a` and `b` are two `Vector` objects from our own class. What does Python actually do with `a + b`?' },
    { caption: 'It **rewrites** it into a method call on the left object: `a.__add__(b)`. Methods with double-underscore names like this are called **dunder** or special methods.' },
    { caption: 'Our class defines `__add__` to return a **new** `Vector` with the coordinates added: `Vector(4, 6)`. Giving `+` a meaning for your class is **operator overloading**.', duration: 8500 },
    { caption: 'The same pattern runs through the language. `==` calls `__eq__`, `len(x)` calls `__len__`, and `x[0]` calls `__getitem__`. You never call these yourself; the syntax does.', duration: 9000 },
    { caption: 'Built-in types work the same way. `1 + 2` calls the integer\'s `__add__`; `"a" + "b"` calls the string\'s. That is why one `+` sign adds numbers but joins text.', duration: 8500 },
    {
      caption: 'A class with **no** `__add__`: `p + q` raises `TypeError: unsupported operand type(s) for +`. Nothing happens by magic.',
      checkpoint: {
        prompt: 'A class defines no __add__ method. What happens on p + q?',
        options: ['Python adds their attributes automatically', 'TypeError: unsupported operand type(s)', 'It returns None'],
        answer: 1,
        explanation: '`p + q` becomes a call to `__add__`, and if no such method exists, Python raises TypeError.',
      },
    },
    { caption: 'So operators are just method calls. Define the right dunder method, make it mean what a reader expects, and your objects work with `+`, `==`, `len()` and `[]` like built-in types.', duration: 9000 },
  ],
  Scene,
});
