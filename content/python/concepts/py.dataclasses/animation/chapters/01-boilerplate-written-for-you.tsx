'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, codeLineY, defineChapter, useLessonClock } from '@/lesson';

const BEFORE = `class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y
    def __repr__(self):
        return f"Point(x={self.x}, y={self.y})"
    def __eq__(self, o):
        return (self.x, self.y) == (o.x, o.y)`;

const AFTER = `from dataclasses import dataclass

@dataclass
class Point:
    x: int
    y: int`;

const USE = `p = Point(1, 2)
print(p)
p == Point(1, 2)`;
const USE_OUT = `p = Point(1, 2)
print(p)              # Point(x=1, y=2)
p == Point(1, 2)      # True`;
const HINTS = `Point("a", None)      # Point(x='a', y=None): no type check
Point(5)              # with  y: int = 0  →  Point(x=5, y=0)`;

const LH = 40;
const TOP = 140;
const GX = 790;
const GEN = [
  { id: 'init', label: '__init__(self, x, y)', sub: 'stores each field', y: 220 },
  { id: 'repr', label: '__repr__', sub: 'Point(x=1, y=2)', y: 325 },
  { id: 'eq', label: '__eq__', sub: 'equal if fields are equal', y: 430 },
];

function Scene() {
  const c = useLessonClock();
  const before = c.during(0, 1);
  const groups = c.during(1, 1);
  const highlight = c.pick<number[]>({ 0: [], 1: [2, 5, 7], 2: [5, 6], 3: [3], 4: [] });
  return (
    <>
      <SceneTitle sub="declare the fields; the decorator writes the methods">dataclasses</SceneTitle>

      {/* before: hand-written boilerplate */}
      <CodeBlock x={30} y={TOP} w={before ? 720 : 500} lineH={LH} lineNumbers={false} code={before ? BEFORE : AFTER} highlight={highlight} focus={c.during(1, 3)} />
      <Label x={870} y={codeLineY(TOP, 3, LH)} size="sm" mono tone="accent" show={groups}>
        __init__
      </Label>
      <Label x={870} y={codeLineY(TOP, 5.5, LH)} size="sm" mono tone="accent" show={groups}>
        __repr__
      </Label>
      <Label x={870} y={codeLineY(TOP, 7.5, LH)} size="sm" mono tone="accent" show={groups}>
        __eq__
      </Label>
      <Label x={500} y={560} size="sm" weight={620} tone="muted" wrap={860} show={before}>
        {c.at(1) ? 'x and y repeated in every method: add a field, edit three places' : 'a class that just holds two values'}
      </Label>

      {/* after: generated methods */}
      <Label x={GX} y={158} size="sm" tone="faint" show={c.during(3, 4)}>
        written for you
      </Label>
      {GEN.map((g) => (
        <Box key={g.id} x={GX} y={g.y} w={360} h={84} mono labelSize="sm" label={g.label} sub={g.sub} tone="success" fill="soft" show={c.during(3, 4)} />
      ))}
      {GEN.map((g) => (
        <Arrow key={`a-${g.id}`} from={[300, codeLineY(TOP, 3, LH)]} to={[GX - 185, g.y]} tone="success" show={c.during(3, 3)} />
      ))}
      <Label x={265} y={440} size="sm" tone="muted" wrap={480} show={c.during(2, 2)}>
        fields: a name and a type, one per line
      </Label>

      <CodeBlock x={30} y={490} w={940} lineH={LH} lineNumbers={false} code={c.at(4) ? USE_OUT : USE} highlight={c.at(4) ? [2, 3] : []} show={c.during(3, 4)} />

      {/* hints are labels */}
      <CodeBlock x={30} y={480} w={940} lineH={LH} lineNumbers={false} code={HINTS} show={c.at(5)} />
      <Label x={500} y={640} size="sm" weight={620} tone="accent" wrap={860} show={c.at(5)}>
        an ordinary class: you can still add your own methods
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Boilerplate written for you',
  steps: [
    { caption: 'A `Point` class that just holds two values. To make it usable you write `__init__`, `__repr__` and `__eq__` by hand.' },
    { caption: 'This is **boilerplate**: code that repeats a fixed pattern. `x` and `y` appear in every method, so adding a field means editing three places.' },
    { caption: 'With `@dataclass` you only declare the **fields**: one line per field, a name and a type, like `x: int`.' },
    { caption: 'The decorator reads those fields and **writes the three methods for you**: `__init__` stores each field, `__repr__` shows them, `__eq__` compares them.', duration: 8500 },
    {
      caption: 'So printing a point shows its fields, and two points with the same fields are equal. The eight hand-written lines are gone.',
      checkpoint: {
        prompt: 'With the dataclass, what do print(p) and p == Point(1, 2) give?',
        options: ['<__main__.Point object at 0x...> and False', 'Point(x=1, y=2) and True', 'Point(1, 2) and False'],
        answer: 1,
        explanation: 'The generated __repr__ shows the fields by name, and the generated __eq__ compares x and y.',
      },
    },
    { caption: 'Two things to know: the types are **labels, not checks**, so `Point("a", None)` is accepted. And a field can have a default, like `y: int = 0`.', duration: 8000 },
  ],
  Scene,
});
