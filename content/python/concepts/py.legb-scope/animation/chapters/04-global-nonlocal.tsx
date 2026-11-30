'use client';
import { CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const GLOBAL_BAD = `count = 0
def bump():
    count += 1     # UnboundLocalError`;
const GLOBAL_OK = `count = 0
def bump():
    global count   # use the module's count
    count += 1

bump(); bump()
print(count)       # 2`;
const NONLOCAL = `def make():
    total = 0
    def add(n):
        nonlocal total    # use make's total
        total += n
        return total
    return add

add = make()
add(5)     # 5
add(10)    # 15`;
const NONLOCAL_BAD = `def make():
    total = 0
    def add(n):
        total += n        # UnboundLocalError
        return total
    return add

add = make()
add(5)`;
const MUTATE = `items = []
def remember(v):
    items.append(v)   # no assignment to items: fine`;

function Scene() {
  const c = useLessonClock();
  const code = c.pick({ 0: GLOBAL_BAD, 1: GLOBAL_OK, 2: NONLOCAL_BAD, 4: NONLOCAL, 5: MUTATE });
  const hl = c.pick({ 0: [3], 1: [3, 4], 2: [4], 3: [4], 4: [4, 10, 11], 5: [3], 6: [] });
  return (
    <>
      <SceneTitle sub="changing a variable that lives outside the function">global and nonlocal</SceneTitle>
      <CodeBlock x={60} y={140} w={700} size="xs" lineH={34} code={code} highlight={hl} highlightTone={c.during(0, 0) || c.during(2, 3) ? 'danger' : 'success'} focus />
      <Label x={500} y={640} size="sm" tone="danger" show={c.during(2, 3)} wrap={860}>
        total += n assigns total, so total is local to add, and empty
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" show={c.at(6)} wrap={860}>
        Use these rarely: returning a value is usually clearer than changing outside variables.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'global and nonlocal',
  steps: [
    { caption: 'A module-level counter, and a function that adds 1 to it. `count += 1` **reads and assigns** `count`, so by the rule from the last chapter `count` is local to `bump`, and the read fails with `UnboundLocalError`.' },
    { caption: '`global count` tells Python: in this function, `count` means the **module’s** variable. Now `bump()` really changes it, and after two calls it is 2.' },
    { caption: 'A nested version: `make` has a variable `total`, and the inner function `add` wants to change it. `total += n` assigns `total`, so it is local to `add`…' },
    {
      caption: '…and fails the same way.',
      checkpoint: {
        prompt: '`total` belongs to the outer function `make`, not the module. Which line fixes `add`?',
        options: ['`global total`', '`nonlocal total`', 'Nothing can fix it'],
        answer: 1,
        explanation: '`global` means the module. `nonlocal` means the variable in the nearest enclosing function, here `make`.',
      },
    },
    { caption: '`nonlocal total` says: use the `total` of the **enclosing function**. Now `add(5)` returns 5 and `add(10)` returns 15, because the total is remembered between calls.' },
    { caption: 'You need neither when you only **change an object** without assigning the name. `items.append(v)` only reads `items`, so Python finds the module’s list and adds to it.' },
    { caption: 'Summary: assigning a name makes it local. `global` points it at the module, and `nonlocal` points it at the enclosing function. Use both sparingly.' },
  ],
  Scene,
});
