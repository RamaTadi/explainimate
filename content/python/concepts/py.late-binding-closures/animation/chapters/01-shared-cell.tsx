'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const BUG = `fns = [lambda: i for i in range(3)]
print([f() for f in fns])`;
const FIX = `fns = [lambda i=i: i for i in range(3)]
print([f() for f in fns])`;
const XS = [200, 500, 800];

function Scene() {
  const c = useLessonClock();
  const fix = c.at(6);
  const summary = c.at(8);
  const iVal = c.pick({ 0: 0, 1: 0, 2: 1, 3: 2 }) as number;
  return (
    <>
      <SceneTitle sub="functions look the variable up when they RUN">Why every lambda sees the last value</SceneTitle>
      {!summary && (
        <>
          <CodeBlock key={fix ? 'fix' : 'bug'} x={60} y={130} w={760} code={fix ? FIX : BUG} highlight={c.pick({ 0: [], 1: [1], 4: [2], 5: [2], 6: [1], 7: [2] })} focus={c.at(1)} />
          {XS.map((x, k) => (
            <Box key={k} x={x} y={400} w={200} h={fix ? 90 : 70} label={`f${k}`} sub={fix ? `i = ${k}` : undefined} mono tone={fix ? 'success' : 'ink'} fill={fix ? 'soft' : 'surface'} show={fix ? c.at(6) : c.at(k + 1)} />
          ))}
          {!fix && (
            <>
              <Box key={`cell${iVal}`} x={500} y={600} w={260} h={84} label={`i = ${iVal}`} sub="one shared cell" mono tone="accent" fill="soft" glow={c.during(1, 3)} show={c.at(1)} />
              {XS.map((x, k) => (
                <Arrow key={k} from={[x, 440]} to={[500 + (k - 1) * 70, 557]} show={c.at(k + 1)} trim={[0, 4]} />
              ))}
              <Label x={500} y={700} size="sm" tone="muted" wrap={860} show={c.during(1, 3)}>
                every function created in the loop points at the same cell
              </Label>
              <Label x={500} y={700} size="md" mono weight={650} tone="danger" show={c.at(5)}>
                [2, 2, 2]
              </Label>
            </>
          )}
          {fix && (
            <>
              <Label x={500} y={560} size="sm" tone="success" wrap={860}>
                the default argument i=i stores the current value inside each function
              </Label>
              <Label x={500} y={660} size="md" mono weight={650} tone="success" show={c.at(7)}>
                [0, 1, 2]
              </Label>
            </>
          )}
        </>
      )}
      {summary && (
        <>
          <Label x={500} y={260} size="lg" weight={650} tone="ink">
            Closures capture variables, not values
          </Label>
          <Label x={500} y={360} size="md" tone="accent" wrap={820}>
            the variable is read when the function runs
          </Label>
          <Label x={500} y={470} size="sm" tone="muted" wrap={780}>
            to freeze a value, bind it at creation: a default argument or a factory function
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Why every lambda sees the last value',
  steps: [
    { caption: 'We create three small functions in a loop. Each one returns `i`. You would expect `[0, 1, 2]`. Let us see why that is not what happens.' },
    { caption: 'Loop step 1: `i` is `0`, and the first function is created. It uses `i`, so it is linked to the **cell** that holds `i` (a cell is a small shared box for a variable).', duration: 8000 },
    { caption: 'Loop step 2: the same cell now holds `1`, and a second function is created. It links to the **same** cell.' },
    { caption: 'Loop step 3: the cell now holds `2`. All three functions point at one cell. Nobody saved `0`, `1` or `2` inside the functions.', duration: 8000 },
    {
      caption: 'Now `[f() for f in fns]` calls each function. A function looks up `i` at the moment it **runs**.',
      checkpoint: {
        prompt: 'What does the list of results look like?',
        options: ['`[0, 1, 2]`', '`[2, 2, 2]`'],
        answer: 1,
        explanation: 'The loop is finished, so the shared cell holds 2. Each function reads the cell when called, and all of them see 2.',
      },
    },
    { caption: 'All three read the same cell, which holds `2`, so the result is `[2, 2, 2]`. Closures capture a **variable**, not its value at that moment.', duration: 8000 },
    { caption: 'The fix: `lambda i=i: i`. A default argument is evaluated **when the function is created**, so each function stores its own copy of the current value.', duration: 8500 },
    { caption: 'Now each function reads its own stored value, and the result is `[0, 1, 2]`.' },
    { caption: 'Remember: closures capture variables, not values. To freeze the current value, bind it at creation with a default argument or a factory function.', duration: 8500 },
  ],
  Scene,
});
