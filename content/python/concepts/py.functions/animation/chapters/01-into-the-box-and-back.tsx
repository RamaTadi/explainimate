'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE_A = `def area(w, h):
    return w * h

result = area(3, 4)`;
const CODE_G = `def greet(name):
    print("Hi", name)

x = greet("Ada")`;

function Scene() {
  const c = useLessonClock();
  const partA = c.during(0, 5);
  const partG = c.during(6, 7);
  const args = c.pick({ 0: null as null | [string, string], 2: ['3', '4'] as [string, string], 5: ['5', '2'] as [string, string] });
  const ret = c.pick({ 0: '', 3: '12', 5: '10' });
  return (
    <>
      <SceneTitle sub="define once, call many times">Functions</SceneTitle>

      <CodeBlock x={40} y={140} w={420} lineH={42} code={partG ? CODE_G : CODE_A} highlight={c.pick({ 0: [1, 2], 1: [4], 3: [2], 4: [4], 5: [], 6: [1, 2], 7: [4] })} focus={!c.during(5, 5)} lineNumbers={false} />

      {/* function box */}
      <Box x={720} y={330} w={420} h={240} tone={c.during(1, 4) || c.during(5, 5) ? 'accent' : 'ink'} fill="surface" tag={partG ? 'function greet' : 'function area'} show={partA || partG} />
      <Label x={720} y={260} size="sm" mono tone="muted" show={partA && !c.at(1)}>
        stored, not run yet
      </Label>
      <Box x={630} y={300} w={150} h={64} mono label={args ? `w = ${args[0]}` : 'w'} tone={args ? 'accent' : 'faint'} fill={args ? 'soft' : 'surface'} show={partA} />
      <Box x={810} y={300} w={150} h={64} mono label={args ? `h = ${args[1]}` : 'h'} tone={args ? 'accent' : 'faint'} fill={args ? 'soft' : 'surface'} show={partA} />
      <Label x={720} y={400} size="sm" mono tone={c.during(3, 3) ? 'accent' : 'muted'} show={partA && c.at(3)}>
        {`return w * h  →  ${ret}`}
      </Label>
      <Box x={720} y={300} w={300} h={64} mono label={c.at(7) ? 'name = "Ada"' : 'name'} tone="accent" fill="soft" show={partG} />
      <Label x={720} y={400} size="sm" mono tone="muted" show={partG}>
        {'prints: Hi Ada'}
      </Label>

      {/* call and return arrows */}
      <Arrow from={[330, 270]} to={[540, 300]} tone="accent" label="call" bend={-0.2} show={c.during(1, 2) || c.during(5, 5)} />
      <Arrow from={[600, 430]} to={[330, 300]} tone="success" label={c.at(7) ? 'None' : `returns ${ret}`} bend={-0.2} show={c.during(4, 5) || c.during(7, 7)} />

      <Label x={500} y={560} size="md" mono weight={650} tone="success" show={c.during(4, 4)}>
        {'result = 12'}
      </Label>
      <Label x={500} y={560} size="md" mono weight={650} tone="success" show={c.during(5, 5)}>
        {'area(5, 2)  →  10'}
      </Label>
      <Label x={500} y={615} size="sm" tone="muted" wrap={860} show={c.during(5, 5)}>
        same code, fresh parameters on every call
      </Label>
      <Label x={500} y={560} size="md" mono weight={650} tone="danger" show={c.during(7, 7)}>
        {'x = None'}
      </Label>
      <Label x={500} y={615} size="sm" tone="muted" wrap={860} show={c.during(7, 7)}>
        print shows text to a person; return hands a value to the code
      </Label>

      <Label x={500} y={560} size="sm" weight={620} tone="accent" wrap={880} show={c.at(8)}>
        reuse · a meaningful name · easy to test: area(3, 4) == 12
      </Label>
      <Label x={500} y={620} size="sm" tone="muted" wrap={880} show={c.at(8)}>
        one job per function; take inputs as parameters, return the result
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Into the box and back',
  steps: [
    { caption: 'A **function** is a named block of code. `def area(w, h):` **stores** the body under the name `area`. Nothing inside runs yet.' },
    { caption: 'The last line **calls** it: `area(3, 4)`. Execution jumps from the call into the function.' },
    { caption: 'The values in the call are **arguments**. They are attached to the names in the definition, the **parameters**: `w` becomes 3 and `h` becomes 4.' },
    { caption: 'The body runs with those values: `w * h` is 12. `return` ends the call and sends that value back.' },
    { caption: 'The value lands where the call was written, so `result = area(3, 4)` stores 12.' },
    { caption: 'Call it again with `area(5, 2)`: fresh parameters, same code, and back comes 10. Write it once, use it anywhere.' },
    {
      caption: 'A second function, `greet`, only **prints**. It has no `return` line. The program runs `x = greet("Ada")`.',
      checkpoint: {
        prompt: 'What is stored in x?',
        options: ['"Hi Ada"', 'None', 'An error: no return'],
        answer: 1,
        explanation: 'A function that finishes without reaching return gives back None. Printing is not returning.',
      },
    },
    { caption: 'It prints "Hi Ada" on the screen, but `x` is **None**: a function that ends without `return` gives back `None`. Print shows text to a person; return hands a value to the code.', duration: 8500 },
    { caption: 'Why functions: reuse, a meaningful name, and easy testing, because `area(3, 4) == 12` can be checked. Give each function one job, take inputs as parameters and return the result.' },
  ],
  Scene,
});
