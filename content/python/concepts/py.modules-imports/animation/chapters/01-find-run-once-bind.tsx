'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const MAIN = `import greet
import greet
print(greet.hello("Ada"))`;
const MAIN_FROM = `from greet import hello

print(hello("Ada"))`;
const GREET = `print("loading greet")

def hello(name):
    return "Hi " + name`;

function Scene() {
  const c = useLessonClock();
  const fromForm = c.at(6);
  const mainHl = c.pick<number[]>({ 0: [1], 4: [2], 5: [3], 6: [1], 7: [] });
  const out = c.pick<string>({ 0: '', 2: 'loading greet', 5: 'loading greet\nHi Ada' });
  const moduleShown = c.during(2, 6);
  return (
    <>
      <SceneTitle sub="a module is a .py file; import finds it, runs it once, binds a name">Modules and import</SceneTitle>

      <CodeBlock x={40} y={170} w={440} title="main.py" code={fromForm ? MAIN_FROM : MAIN} highlight={mainHl} lineNumbers={false} />
      <CodeBlock x={540} y={170} w={420} title="greet.py" code={GREET} highlight={c.during(2, 2) ? [1, 3, 4] : []} highlightTone="info" lineNumbers={false} />

      {/* find */}
      <Arrow from={[300, 205]} to={[535, 205]} tone="accent" dashed show={c.during(1, 1)} />
      <Label x={500} y={452} size="sm" weight={620} tone="accent" wrap={880} show={c.during(1, 1)}>
        1. find greet.py: the script's own folder, then the standard library and installed packages
      </Label>
      <Label x={500} y={452} size="sm" weight={620} tone="info" wrap={880} show={c.during(2, 2)}>
        2. run it once, top to bottom: its names go into a module object
      </Label>
      <Label x={500} y={452} size="sm" weight={620} tone="accent" wrap={880} show={c.during(3, 3)}>
        3. bind the name greet in main.py to that module object
      </Label>
      <Label x={500} y={452} size="sm" weight={620} tone="success" wrap={880} show={c.during(4, 4)}>
        already loaded: the same module object is reused, nothing runs again
      </Label>
      <Label x={500} y={452} size="sm" weight={620} tone="muted" wrap={880} show={c.during(5, 5)}>
        reach inside the module with a dot: greet.hello
      </Label>
      <Label x={500} y={452} size="sm" weight={620} tone="accent" wrap={880} show={c.during(6, 6)}>
        same find and run-once; only the name hello lands in main.py
      </Label>

      {/* names in main.py */}
      <Box x={230} y={575} w={300} h={110} dashed tone="muted" fill="none" tag="names in main.py" show={c.during(3, 6)} />
      <Box x={230} y={575} w={170} h={56} mono labelSize="sm" label={fromForm ? 'hello' : 'greet'} tone="accent" fill="soft" glow={c.during(3, 3) || c.during(6, 6)} show={c.during(3, 6)} />

      {/* module object */}
      <Box x={740} y={575} w={380} h={110} tone="info" fill="soft" tag="module object: greet" show={moduleShown} />
      <Box x={740} y={575} w={250} h={56} mono labelSize="sm" label="hello → function" show={moduleShown} />

      <Arrow from={[320, 575]} to={[545, 575]} tone="accent" show={c.during(3, 5)} />
      <Arrow from={[320, 575]} to={[610, 575]} tone="accent" show={c.during(6, 6)} />
      <Label x={230} y={655} size="xs" mono tone="danger" show={c.during(6, 6)}>
        greet → NameError
      </Label>

      {/* output */}
      <Label x={60} y={690} anchor="start" size="sm" tone="faint" show={c.during(2, 5)}>
        output:
      </Label>
      <Label x={170} y={690} anchor="start" size="sm" mono tone="ink" show={c.during(2, 5)}>
        {out.replace('\n', '   ·   ')}
      </Label>

      {/* which form */}
      <Label x={500} y={470} size="sm" mono tone="success" show={c.at(7)}>
        import greet  →  clear where every name comes from
      </Label>
      <Label x={500} y={540} size="sm" mono tone="info" show={c.at(7)}>
        from greet import hello  →  a few names you use often
      </Label>
      <Label x={500} y={610} size="sm" mono tone="danger" show={c.at(7)}>
        from greet import *  →  avoid: names of unknown origin
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find, run once, bind a name',
  steps: [
    { caption: 'A **module** is just a Python file. `main.py` wants the `hello` function that lives in `greet.py`, so it starts with `import greet`.' },
    { caption: 'Step 1, **find**: Python looks for `greet.py` in the folder of the script you ran, then in the **standard library** (the modules that ship with Python) and in installed packages.', duration: 8500 },
    { caption: 'Step 2, **run it once**, top to bottom. `loading greet` is printed and the `def` creates `hello`. Everything the file defines is collected in a **module object**.', duration: 8500 },
    { caption: 'Step 3, **bind a name**: in `main.py` the name `greet` now refers to that module object.' },
    {
      caption: 'Line 2 imports `greet` again. Python remembers every module it has loaded, so it just reuses the same object.',
      checkpoint: {
        prompt: 'main.py imports greet twice. How many times is "loading greet" printed?',
        options: ['Once', 'Twice', 'Never'],
        answer: 0,
        explanation: 'A module runs only on its first import; every later import, from any file, reuses the cached module object.',
      },
    },
    { caption: 'Now `greet.hello("Ada")` reaches inside the module with a dot and prints `Hi Ada`. `loading greet` appeared only **once**.' },
    { caption: '`from greet import hello` finds and runs the module the same way, still the whole file, still once. But it binds only `hello` in `main.py`: you call `hello("Ada")`, and `greet` itself is not defined.', duration: 9500 },
    { caption: 'Which form? `import greet` keeps it clear where each name comes from. `from greet import hello` suits a few names you use often. Avoid `from greet import *`: it dumps every name into your file.', duration: 9000 },
  ],
  Scene,
});
