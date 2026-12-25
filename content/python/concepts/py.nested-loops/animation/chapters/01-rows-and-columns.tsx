'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CODE = 'for row in range(1, 4):\n    for col in range(1, row + 1):\n        print(col, end=" ")\n    print()';
const ROW_Y = [410, 500, 590];
const GX = 640;
const CELL = 70;
const GAP = 10;

const fizz = (n: number) => (n % 15 === 0 ? 'FizzBuzz' : n % 3 === 0 ? 'Fizz' : n % 5 === 0 ? 'Buzz' : String(n));
const FIZZ = Array.from({ length: 15 }, (_, i) => fizz(i + 1));
const FIZZ_TONE: Record<string, Tone> = { Fizz: 'info', Buzz: 'warning', FizzBuzz: 'accent' };

function toneMap(part: string[]): Record<number, Tone> {
  const m: Record<number, Tone> = {};
  part.forEach((v, i) => {
    const t = FIZZ_TONE[v];
    if (t) m[i] = t;
  });
  return m;
}

function Scene() {
  const c = useLessonClock();
  const rows = c.pick({ 0: 0, 1: 1, 2: 2, 3: 3 });
  const pyramid = c.during(1, 5);
  const fb = c.during(6, 6);
  return (
    <>
      <SceneTitle sub="the inner loop runs fully for every outer lap">Nested loops</SceneTitle>
      <CodeBlock x={40} y={140} w={470} code={CODE} highlight={c.during(1, 3) ? [2, 3] : []} lineNumbers={false} show={!fb} />

      {[0, 1, 2].map((r) => (
        <Cells
          key={r}
          values={Array.from({ length: r + 1 }, (_, i) => i + 1)}
          x={GX}
          y={ROW_Y[r] ?? 0}
          cell={CELL}
          gap={GAP}
          indices={false}
          highlight={r === rows - 1 && c.during(1, 3) ? Object.fromEntries(Array.from({ length: r + 1 }, (_, i) => [i, 'accent' as Tone])) : {}}
          show={pyramid && rows > r}
        />
      ))}
      {[0, 1, 2].map((r) => (
        <Label key={`l${r}`} x={GX - 30} y={ROW_Y[r] ?? 0} size="sm" mono anchor="end" tone={r === rows - 1 && c.during(1, 3) ? 'accent' : 'faint'} show={pyramid && rows > r}>
          {`row ${r + 1}`}
        </Label>
      ))}
      <Box x={170} y={420} w={180} h={64} mono labelSize="sm" label={`row = ${Math.max(rows, 1)}`} tone="info" show={c.during(1, 3)} />
      <Box x={170} y={510} w={240} h={64} mono labelSize="sm" label={`col: 1 → ${Math.max(rows, 1)}`} tone="accent" show={c.during(1, 3)} />
      <Label x={170} y={575} size="xs" tone="faint" show={c.during(1, 3)}>
        inner loop starts again from 1
      </Label>

      <Label x={250} y={430} size="md" weight={620} tone="accent" show={c.during(4, 4)}>
        1 + 2 + 3 = 6 inner laps
      </Label>
      <Label x={250} y={430} size="md" weight={620} show={c.during(5, 5)}>
        3 × 4 grid → 12 laps
      </Label>
      <Label x={250} y={520} size="md" weight={620} tone="danger" wrap={420} show={c.during(5, 5)}>
        1,000 × 1,000 → 1,000,000 laps
      </Label>
      <Label x={500} y={700} size="sm" tone="muted" wrap={880} show={c.during(5, 5)}>
        slow program? look for a loop hidden inside another loop
      </Label>

      <Label x={500} y={200} size="sm" mono tone="muted" wrap={900} show={fb}>
        {'check n % 15 first, then n % 3, then n % 5'}
      </Label>
      {[0, 1, 2].map((r) => {
        const part = FIZZ.slice(r * 5, r * 5 + 5);
        return (
          <Cells
            key={`fb${r}`}
            values={part}
            keys={part.map((v, i) => `f${r}${i}${v}`)}
            x={100}
            y={300 + r * 160}
            cell={150}
            gap={10}
            indices={false}
            highlight={toneMap(part)}
            show={fb}
          />
        );
      })}
      <Label x={500} y={160} size="sm" tone="muted" wrap={880} show={c.during(6, 6)}>
        Fizz = multiple of 3 · Buzz = multiple of 5 · FizzBuzz = both
      </Label>
      <Label x={500} y={680} size="md" weight={620} tone="success" wrap={880} show={c.at(7)}>
        Nested loops multiply the work: outer laps × inner laps.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rows and columns',
  steps: [
    { caption: 'A **nested loop** is a loop inside a loop. The outer loop picks a row; the inner loop walks across that row. `end=" "` keeps numbers on one line, and the plain `print()` ends the row.' },
    { caption: 'Outer lap 1: `row = 1`. The inner loop runs `col` from 1 to 1 and prints `1`. Then `print()` moves to a new line.' },
    { caption: 'Outer lap 2: `row = 2`. The inner loop **starts again from 1** and runs to 2: `1 2`. The inner range depends on `row`, so each line gets one longer.' },
    { caption: 'Outer lap 3: `row = 3`. The inner loop races through 1, 2, 3. The outer counter ticks slowly; the inner one runs its whole range every time. The result is a number pyramid.', duration: 7500 },
    {
      caption: 'Count the inner prints: 1 in row one, 2 in row two, 3 in row three, so **6** in total.',
      checkpoint: {
        prompt: 'How many times does the inner print run across all three rows?',
        options: ['3', '6', '9'],
        answer: 1,
        explanation: 'The inner loop runs 1, then 2, then 3 times, because its range goes up to row. 1 + 2 + 3 = 6.',
      },
    },
    { caption: 'The work **multiplies**. A 3 × 4 grid runs the inner body 12 times. Two nested loops over the same list of 1,000 items run it a **million** times. A loop hidden inside another loop is one of the first things to check when code is slow.', duration: 8500 },
    { caption: 'Another classic loop pattern: **FizzBuzz**. Print 1 to 15, saying Fizz for multiples of 3, Buzz for multiples of 5, FizzBuzz for both. `n % 3 == 0` means "the remainder is 0", so divisible. The trap is order: check `n % 15` **first**, or 15 stops at Fizz.', duration: 9500 },
    { caption: 'The inner loop runs completely for every lap of the outer loop. Make its range depend on the outer variable to draw patterns, and remember the cost is outer laps × inner laps.' },
  ],
  Scene,
});
