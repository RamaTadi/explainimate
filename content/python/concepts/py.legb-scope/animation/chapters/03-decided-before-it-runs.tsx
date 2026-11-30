'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const CODE = `def g(items):
    total = 0
    for item in items:
        total += item
    if False:
        flag = True
    print(len(items))
    return flag`;

function Scene() {
  const c = useLessonClock();
  const rows: string[][] = [];
  if (c.at(2)) rows.push(['items', 'local (parameter)'], ['total', 'local (assigned)'], ['item', 'local (for loop)']);
  if (c.at(4)) rows.push(['flag', 'local (assigned)']);
  if (c.at(5)) rows.push(['len', 'not local: look outside']);
  return (
    <>
      <SceneTitle sub="Python decides where each name lives before the function runs">Decided before it runs</SceneTitle>
      <CodeBlock x={60} y={140} w={470} size="xs" lineH={36} code={CODE} highlight={c.pick({ 0: [], 1: [2, 4], 2: [1, 2, 3], 3: [5, 6], 4: [8], 5: [7], 6: [] })} highlightTone={c.during(4, 4) ? 'danger' : 'accent'} focus={c.during(1, 5)} />
      <Table x={560} y={160} colW={[110, 300]} rowH={50} columns={['name', 'where it lives']} rows={rows} rowKeys={rows.map((r) => r[0] ?? '')} show={c.at(2)} highlightRows={c.during(4, 4) ? { 3: 'danger' } : {}} />
      <Label x={500} y={560} size="sm" mono tone="danger" show={c.during(4, 4)} wrap={860}>
        g([1, 2]) → UnboundLocalError: flag
      </Label>
      <Label x={500} y={620} size="sm" tone="muted" show={c.at(6)} wrap={860}>
        Assigned anywhere in a function → local everywhere in that function.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Decided before it runs',
  steps: [
    { caption: 'Before a function runs for the first time, Python reads the **whole** function and decides, for every name in it, where that name lives.' },
    { caption: 'The rule: if the function **assigns** to a name anywhere, with `=`, `+=` or as a loop variable, that name is **local** for the whole function. Its parameters are local too.' },
    { caption: 'So in `g`, `items` is a parameter, `total` is assigned and `item` is the loop variable. All three are local, from the first line to the last.' },
    {
      caption: 'Now the odd part. `flag = True` sits under `if False:`, so it can never run.',
      checkpoint: {
        prompt: 'Is `flag` a local variable of `g`?',
        options: ['No: that line never runs', 'Yes: it is assigned somewhere in the function'],
        answer: 1,
        explanation: 'Python only looks for assignments when it reads the function. It doesn’t check whether the line will actually run.',
      },
    },
    { caption: 'It is local. Python saw an assignment and didn’t ask whether it would run. Since it never runs, `return flag` finds an empty local and raises **UnboundLocalError**.' },
    { caption: '`len` is only **read**, never assigned. So it is not local, and Python looks for it outside the function: first in the module, then among the built-ins, where it finds `len`.' },
    { caption: 'That is exactly what broke chapter 1: `x = 20` further down made `x` local to the whole function, so the `print(x)` above it found an empty local.' },
  ],
  Scene,
});
