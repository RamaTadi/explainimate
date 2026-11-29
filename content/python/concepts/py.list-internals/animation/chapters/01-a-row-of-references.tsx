'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const CODE = `xs = [10, 'hi', 3.5]
len(xs)   # 3`;
const X0 = 330;
const CELL = 90;
const OBJ = [
  { x: 240, label: '10', tag: 'int' },
  { x: 470, label: "'hi'", tag: 'str' },
  { x: 700, label: '3.5', tag: 'float' },
];

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="what a list actually stores">A list is a row of references</SceneTitle>
      <CodeBlock x={60} y={140} w={480} code={CODE} highlight={c.pick({ 0: [1], 5: [2] })} focus />
      <Cells x={X0} y={340} cell={CELL} values={['•', '•', '•']} show={c.at(1)} label="the list's slots" highlight={c.during(3, 3) ? { 0: 'accent', 1: 'accent', 2: 'accent' } : {}} />
      {OBJ.map((o, i) => (
        <Box key={o.tag} x={o.x} y={560} w={160} h={80} label={o.label} tag={o.tag} mono show={c.at(2)} delay={i * 0.1} />
      ))}
      {OBJ.map((o, i) => (
        <Arrow key={o.tag} from={[cellX(X0, i, CELL), 390]} to={[o.x, 515]} tone="muted" show={c.at(2)} trim={[0, 4]} delay={i * 0.1} />
      ))}
      <Label x={820} y={200} size="sm" mono tone="accent" show={c.at(5)}>
        length: 3 (stored)
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A list is a row of references',
  steps: [
    { caption: 'Here is a list with three items of different kinds: an int, a string and a float. What does Python actually keep inside the list?' },
    { caption: 'The list holds a **row of slots**, one per item, in order. Slot 0 comes first, then slot 1, then slot 2.' },
    { caption: 'Each slot does not hold the item itself. It holds a **reference**, an arrow to an object stored elsewhere in memory. It is the same idea as a variable name pointing at an object.' },
    { caption: 'This is why one list can mix ints, strings and floats. Every slot holds the same kind of thing: a reference. Only the objects at the ends of the arrows differ.' },
    {
      caption: 'Quick count.',
      checkpoint: {
        prompt: 'After `xs = [10, \'hi\', 3.5]`, how many objects exist?',
        options: ['1: just the list', '3: the three items', '4: the list plus the three items'],
        answer: 2,
        explanation: 'The list is one object, and each slot refers to a separate object: 1 + 3 = 4.',
      },
    },
    { caption: 'Four objects: the list and the three items. The list also **remembers its length**, so `len(xs)` doesn’t need to count. It just reads the stored number.' },
  ],
  Scene,
});
