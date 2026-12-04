'use client';
import { Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const PLAIN = `point = (3, 4)
point[0]          # 3 ... but is that x or y?`;

const NAMED = `from collections import namedtuple

Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)`;

const CX = 380;
const CELL = 110;
const CY = 450;

function Scene() {
  const c = useLessonClock();
  const named = c.at(1);
  const lit = c.pick<Record<number, Tone>>({ 0: { 0: 'warning' }, 1: {}, 2: { 0: 'accent' }, 3: { 0: 'accent' }, 4: { 0: 'danger' }, 5: {} });
  const x0 = cellX(CX, 0, CELL);
  const x1 = cellX(CX, 1, CELL);
  return (
    <>
      <SceneTitle sub="p.x instead of p[0]">namedtuple</SceneTitle>
      <CodeBlock x={40} y={140} w={920} lineH={38} lineNumbers={false} code={named ? NAMED : PLAIN} highlight={c.pick<number[]>({ 0: [2], 1: [3], 2: [4], 3: [] })} />

      <Label x={x0} y={CY - 85} size="md" mono weight={620} tone="accent" show={named}>
        x
      </Label>
      <Label x={x1} y={CY - 85} size="md" mono weight={620} tone="accent" show={named}>
        y
      </Label>
      <Cells values={[3, 4]} x={CX} y={CY} cell={CELL} highlight={lit} />

      <Label x={500} y={610} size="sm" weight={620} tone="warning" wrap={860} show={c.during(0, 0)}>
        positions only: the reader has to remember that 0 means x
      </Label>
      <Label x={500} y={610} size="sm" tone="muted" wrap={860} show={c.during(1, 1)}>
        a new type: a tuple that knows position 0 is x and position 1 is y
      </Label>

      <Pointer x={x0} y={CY + 98} label="p.x" dir="up" show={c.during(2, 3)} />
      <Label x={500} y={650} size="md" mono weight={620} tone="success" show={c.during(2, 2)}>
        {'p.x  →  3'}
      </Label>
      <Label x={650} y={400} size="sm" mono tone="success" anchor="start" show={c.during(3, 3)}>
        {'p[0]      → 3'}
      </Label>
      <Label x={650} y={450} size="sm" mono tone="success" anchor="start" show={c.during(3, 3)}>
        {'x, y = p  → 3, 4'}
      </Label>
      <Label x={650} y={500} size="sm" mono tone="success" anchor="start" show={c.during(3, 3)}>
        {'len(p)    → 2'}
      </Label>
      <Label x={500} y={660} size="sm" weight={620} tone="muted" wrap={860} show={c.during(3, 3)}>
        p.x and p[0] are the same item: still a tuple
      </Label>

      <Label x={500} y={600} size="md" mono weight={620} tone="danger" show={c.during(4, 4)}>
        {"p.x = 5  →  AttributeError: can't set attribute"}
      </Label>
      <Label x={500} y={660} size="sm" tone="muted" wrap={860} show={c.during(4, 4)}>
        immutable, like every tuple
      </Label>

      <Label x={500} y={590} size="md" mono weight={620} tone="success" show={c.at(5)}>
        {'print(p)  →  Point(x=3, y=4)'}
      </Label>
      <Label x={500} y={660} size="sm" weight={620} tone="accent" wrap={860} show={c.at(5)}>
        same values, same behaviour; names for the reader
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A tuple with names',
  steps: [
    { caption: 'A plain tuple holds a point: `(3, 4)`. Reading it means `point[0]`, and the code does not say whether position 0 is x or y.' },
    { caption: '`namedtuple("Point", ["x", "y"])` creates a new type, `Point`: a tuple that also knows **names for its positions**. Position 0 is `x`, position 1 is `y`.', duration: 8000 },
    { caption: 'Now `p.x` reads the item at the position named `x`: 3. The code says what it means.' },
    { caption: 'It is **still a tuple**. `p[0]` is the same item as `p.x`, unpacking works, and `len(p)` is 2.' },
    {
      caption: 'Try to change it: `p.x = 5` raises **AttributeError**. A namedtuple is immutable, like every tuple.',
      checkpoint: {
        prompt: 'What does p.x = 5 do?',
        options: ['Changes x to 5', 'Raises AttributeError: tuples cannot be changed', 'Creates a new Point automatically'],
        answer: 1,
        explanation: 'A namedtuple is a tuple, and tuples are immutable, so assigning to a field fails.',
      },
    },
    { caption: 'It even prints readably: `Point(x=3, y=4)`. Same values and behaviour as a tuple; the names are for the reader. Use it for small records that should not change.', duration: 8000 },
  ],
  Scene,
});
