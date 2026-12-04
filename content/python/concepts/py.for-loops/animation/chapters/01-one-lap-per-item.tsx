'use client';
import { Box, Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const X = 255;
const CELL = 90;
const GAP = 10;

interface Frame {
  code: string;
  values: (number | string)[];
  lap: number; // index the loop is on, -1 = none, values.length = done
  out: string[];
  caption?: string;
}

const MAIN = 'for i in range(5):\n    print(i)';

const FRAMES: Record<number, Frame> = {
  0: { code: MAIN, values: [], lap: -1, out: [] },
  1: { code: MAIN, values: [0, 1, 2, 3, 4], lap: -1, out: [] },
  2: { code: MAIN, values: [0, 1, 2, 3, 4], lap: 0, out: ['0'] },
  3: { code: MAIN, values: [0, 1, 2, 3, 4], lap: 1, out: ['0', '1'] },
  4: { code: MAIN, values: [0, 1, 2, 3, 4], lap: 5, out: ['0', '1', '2', '3', '4'] },
  5: { code: 'for i in range(1, 5):\n    print(i)', values: [], lap: -1, out: [] },
  6: { code: 'for i in range(1, 5):\n    print(i)', values: [1, 2, 3, 4], lap: -1, out: [] },
  7: { code: 'for i in range(0, 10, 3):\n    print(i)', values: [0, 3, 6, 9], lap: -1, out: [] },
  8: { code: 'print(range(5))', values: [], lap: -1, out: ['range(0, 5)'] },
  9: { code: 'for ch in "hi":\n    print(ch)', values: ['h', 'i'], lap: 2, out: ['h', 'i'] },
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(FRAMES);
  const running = f.lap >= 0 && f.lap < f.values.length;
  const done = f.lap >= f.values.length && f.values.length > 0;
  const hl: Record<number, 'accent'> = running ? { [f.lap]: 'accent' } : {};
  const iValue = running ? String(f.values[f.lap]) : done ? String(f.values[f.values.length - 1]) : '';
  const varName = f.code.includes(' ch ') ? 'ch' : 'i';
  return (
    <>
      <SceneTitle sub="the body runs once for each item">for loops and range()</SceneTitle>
      <CodeBlock x={40} y={140} w={520} code={f.code} highlight={running ? [2] : c.during(1, 1) || c.during(6, 7) ? [1] : []} lineNumbers={false} />

      <Cells values={f.values} keys={f.values.map((v, i) => `${c.step >= 9 ? 's' : 'n'}${i}-${v}`)} x={X} y={360} cell={CELL} gap={GAP} indices={false} highlight={hl} label="items" show={f.values.length > 0} />
      {running && <Pointer x={cellX(X, f.lap, CELL, GAP)} y={410} dir="up" label="next" />}
      <Box x={180} y={550} w={200} h={80} mono label={iValue ? `${varName} = ${iValue}` : varName} tone={running ? 'accent' : 'muted'} show={c.during(2, 4) || c.at(9)} />
      <Label x={180} y={615} size="xs" tone="faint" show={c.during(2, 4) || c.at(9)}>
        loop variable
      </Label>

      <Box x={760} y={560} w={300} h={200} tone="muted" fill="surface" show={f.out.length > 0} />
      <Label x={760} y={440} size="xs" tone="faint" show={f.out.length > 0}>
        output
      </Label>
      {f.out.map((line, i) => (
        <Label key={`${line}${i}`} x={640} y={490 + i * 34} size="sm" mono anchor="start" tone={i === f.out.length - 1 ? 'accent' : 'ink'}>
          {line}
        </Label>
      ))}

      <Label x={500} y={460} size="sm" tone="muted" wrap={860} show={c.during(1, 1)}>
        0 up to, but not including, 5: five numbers
      </Label>
      <Label x={500} y={460} size="sm" tone="success" wrap={860} show={c.during(6, 6)}>
        start 1 is included, stop 5 is not
      </Label>
      <Label x={500} y={460} size="sm" tone="muted" wrap={860} show={c.during(7, 7)}>
        the third number is the step
      </Label>
      <Label x={360} y={350} size="sm" tone="muted" wrap={520} show={c.during(8, 8)}>
        not a list: a range object that works out each number when the loop asks
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One lap per item',
  steps: [
    { caption: 'A **for loop** runs the same block once for each item in a sequence. Here the sequence comes from `range(5)` and the block prints `i`.' },
    { caption: '`range(5)` gives the numbers 0, 1, 2, 3, 4. Like a slice, it stops **before** the stop value, so you get exactly five numbers.' },
    { caption: 'Lap one: Python takes the first item, binds the **loop variable** `i` to 0, and runs the indented block: it prints 0.' },
    { caption: 'Lap two: the next item. `i` is now 1 and the block runs again. You never update a counter yourself; the loop hands you each item.' },
    { caption: 'The laps continue for 2, 3 and 4. When there are no items left, the loop ends and the program continues after it. Five items, five laps.' },
    {
      caption: 'Now `range(1, 5)`, with a start value.',
      checkpoint: {
        prompt: 'Which numbers does range(1, 5) produce?',
        options: ['1, 2, 3, 4, 5', '1, 2, 3, 4', '0, 1, 2, 3, 4'],
        answer: 1,
        explanation: 'The start is included and the stop is not, so range(1, 5) gives 1, 2, 3, 4: four numbers.',
      },
    },
    { caption: '`range(1, 5)` gives 1, 2, 3, 4: start included, stop not. So the loop runs four times.' },
    { caption: 'A third number is the **step**: `range(0, 10, 3)` gives 0, 3, 6, 9. A negative step counts down: `range(5, 0, -1)` gives 5, 4, 3, 2, 1.' },
    { caption: 'Is `range` a list? No. `print(range(5))` shows `range(0, 5)`. A range keeps only start, stop and step and works out each number when the loop asks, so even a huge range uses almost no memory. Write `list(range(5))` when you need a real list.', duration: 9000 },
    { caption: '`for` works over any sequence, not just numbers: `for ch in "hi"` runs twice, with `ch` set to `h` and then `i`. Loop over the items themselves rather than over positions.' },
  ],
  Scene,
});
