'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `def outer():
    fns = []
    for i in range(3):
        fns.append(lambda: i)
    return fns

fns = outer()`;

const FX = [210, 430, 650];

function Scene() {
  const c = useLessonClock();
  const made = c.pick({ 0: 0, 1: 1, 2: 2, 3: 3 });
  const val = c.pick({ 0: '—', 1: '0', 2: '1', 3: '2' });
  const calling = c.at(4);
  return (
    <>
      <SceneTitle sub="closures share the variable through a cell object">One cell, three functions</SceneTitle>
      <CodeBlock x={60} y={140} w={480} size="xs" lineH={32} code={CODE} highlight={c.pick({ 0: [1], 1: [3, 4], 4: [7], 5: [] })} focus={c.during(0, 4)} />
      {FX.map((x, k) => (
        <Box key={k} x={x} y={450} w={180} h={80} label={`λ #${k}`} sub="returns i" labelSize="sm" show={made > k} tone={calling ? 'accent' : 'ink'} />
      ))}
      {FX.map((x, k) => (
        <Arrow key={k} from={[x, 490]} to={[430, 570]} tone={calling ? 'accent' : 'muted'} show={made > k} trim={[2, 6]} />
      ))}
      <Box x={430} y={610} w={200} h={80} label="cell" sub="outer’s i" labelSize="sm" tone="info" fill="soft" show={c.at(1)} glow={c.during(5, 5)} />
      <Arrow from={[530, 610]} to={[705, 610]} tone="info" show={c.at(1)} trim={[2, 6]} />
      <Box x={770} y={610} w={130} h={80} label={val} mono tone={calling ? 'danger' : 'ink'} show={c.at(1)} tag="int" />
      <Label x={780} y={250} size="sm" mono tone="muted" show={c.at(6)} wrap={380}>
        fns[0].__closure__[0] is fns[2].__closure__[0]  → True
      </Label>
      <Label x={500} y={715} size="sm" tone="muted" show={c.during(1, 3)} wrap={860}>
        each iteration rebinds i, and the cell now holds the new value
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One cell, three functions',
  steps: [
    {
      caption: 'Let us watch it inside a function. `i` is a local variable of `outer`. Because an inner function refers to it, the compiler stores `i` in a **cell**: a small box that both `outer` and its closures can reach.',
      duration: 10000,
      notes: 'Compile-time scope analysis marks `i` as a cell variable of outer (co_cellvars) and a free variable of the lambda (co_freevars). See py.legb-scope for how names are classified.',
    },
    { caption: 'Iteration 1: `i = 0` puts 0 in the cell. `lambda: i` creates function #0. Its `__closure__` holds a reference to the **cell**, not to the value 0.' },
    { caption: 'Iteration 2: the loop rebinds `i = 1`, which replaces the cell’s contents. Function #1 is created with a reference to **the same cell**.' },
    { caption: 'Iteration 3: the cell now holds 2, and function #2 points at the same cell. There is one variable, so there is one cell for all three.' },
    {
      caption: 'Now call them. Each function follows its closure into the shared cell and reads what is there **now**.',
      checkpoint: {
        prompt: 'When `fns[0]()` runs after `outer` has returned, what does it read?',
        options: ['The value 0 it saw when it was created', 'Whatever the shared cell holds now: 2', 'Nothing: `outer`’s variables are gone'],
        answer: 1,
        explanation: 'The cell outlives the call to `outer` because the closures keep it alive. Its last value was 2.',
      },
    },
    { caption: 'All three read 2. The cell even **outlives** `outer`’s frame, because the functions keep it alive. That is how closures work at all, and it is also why they all see the final value.', duration: 8500 },
    {
      caption: 'You can verify it yourself: `fns[0].__closure__[0] is fns[2].__closure__[0]` is `True`, and `.cell_contents` is 2. A comprehension behaves the same way, since its loop variable lives in a single scope.',
      notes: 'Verified on CPython 3.13. Comprehension inlining in 3.12 (PEP 709) keeps the comprehension’s own scope semantics, so `[lambda: i for i in range(3)]` still shares one cell.',
    },
  ],
  Scene,
});
