'use client';
import { Arrow, Box, Callout, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE_A = `x = 10

def f():
    print(x)

f()`;

const CODE_B = `x = 10

def f():
    print(x)
    x = 20

f()`;

function Scene() {
  const c = useLessonClock();
  const withLine = c.at(2);
  const code = withLine ? CODE_B : CODE_A;
  const hl = c.pick<number[]>({ 0: [4], 1: [4, 6], 2: [5], 3: [7], 4: [4], 5: [5], 6: [4], 7: [] });
  const out = c.pick<string | null>({ 0: null, 1: '10', 2: null, 4: "UnboundLocalError: cannot access local variable 'x' where it is not associated with a value" });
  const err = c.at(4) && c.during(4, 6);
  return (
    <>
      <SceneTitle sub="CPython 3.12">The line below breaks the line above</SceneTitle>
      <CodeBlock x={60} y={150} w={440} code={code} highlight={hl} focus={c.during(4, 6)} highlightTone={c.during(4, 4) ? 'danger' : 'accent'} />

      {/* namespaces */}
      <Box x={760} y={210} w={360} h={90} tag="module globals" label="x → 10" mono tone={c.during(6, 6) ? 'accent' : 'ink'} />
      <Box
        x={760}
        y={380}
        w={360}
        h={90}
        tag="f's locals"
        label={c.at(5) ? 'x → (empty slot)' : '(nothing yet)'}
        mono
        labelSize="sm"
        tone={c.at(5) ? 'danger' : 'muted'}
        fill={c.at(5) ? 'soft' : 'surface'}
        dashed={!c.at(5)}
        show={c.at(2)}
        glow={c.during(5, 5)}
      />
      <Arrow from={[480, 309]} to={[578, 222]} tone="accent" show={c.during(0, 1)} trim={[4, 6]} bend={-0.2} label="found here" labelSize="xs" />
      <Arrow from={[860, 335]} to={[860, 255]} tone="danger" dashed show={c.during(6, 6)} trim={[6, 6]} label="no fallback" labelSize="xs" />

      {/* output */}
      <Box x={500} y={560} w={880} h={100} tag="output" show={out !== null} tone={err ? 'danger' : 'ink'} fill={err ? 'soft' : 'surface'}>
        <Label x={0} y={0} size={out && out.length > 10 ? 'xs' : 'md'} mono tone={err ? 'danger' : 'ink'} wrap={840}>
          {out ?? ''}
        </Label>
      </Box>

      <Callout at={[500, 680]} text="Python decided x was local before f ever ran. Two questions: where does Python look for a name, and who decides?" show={c.at(7)} width={860} align="middle" />
    </>
  );
}

export default defineChapter({
  title: 'The line below breaks the line above',
  steps: [
    { caption: 'A module defines `x = 10`. Inside `f`, we only **read** `x`. There is no local `x`, so Python looks further out and finds the module-level one.' },
    { caption: 'Call `f()`: it prints `10`. Reading a global from inside a function just works.' },
    { caption: 'Now add one innocent line **after** the print: `x = 20`. The print line itself has not changed at all.' },
    {
      caption: 'Before we run it: the print executes first, while `x = 20` has not happened yet. What does `f()` do now?',
      checkpoint: {
        prompt: 'With `x = 20` added after `print(x)`, what does calling `f()` do?',
        options: ['Prints 10 (the global), then sets a local x', 'Prints 20', 'Raises UnboundLocalError', 'Raises NameError'],
        answer: 2,
        explanation: 'Because x is assigned somewhere in f, x is local for the whole of f. At the print, that local has no value yet, and Python does not fall back to the global.',
      },
    },
    {
      caption: '`UnboundLocalError: cannot access local variable \'x\' where it is not associated with a value`. A line that has **not run yet** broke the line above it.',
      duration: 7000,
      notes: 'Message text is from 3.11+. Python 3.10 and earlier say "local variable \'x\' referenced before assignment". UnboundLocalError is a subclass of NameError.',
    },
    {
      caption: 'Here is what happened: `f` has a **local slot** named `x`, reserved for the whole function because of that assignment. When `print(x)` runs, the slot is still **empty**.',
      duration: 7500,
    },
    { caption: 'And Python does **not** fall back to the global `x` when the local slot is empty. Once a name is local, the global is invisible inside that function.' },
    {
      caption: 'So scope is not about which line runs first. It is decided for the whole function, before it runs. We need two pieces: the **LEGB** search order, and the **compile-time** rule that picks the scope.',
      duration: 8000,
    },
  ],
  Scene,
});
