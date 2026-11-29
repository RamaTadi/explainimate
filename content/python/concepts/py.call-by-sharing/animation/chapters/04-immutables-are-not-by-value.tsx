'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock, type MemFrame, type MemObject } from '@/lesson';

const CODE = `def inc(n):
    print(n is k)   # True: same object
    n += 1          # new int, local rebind
    print(n is k)   # False

k = 1000
inc(k)
print(k)            # 1000`;

function Scene() {
  const c = useLessonClock();
  const inCall = c.during(1, 4);
  const frames: MemFrame[] = [{ id: 'g', name: 'module globals', vars: [{ name: 'k', ref: 'a' }] }];
  if (inCall) frames.push({ id: 'f', name: 'inc() frame', tone: 'info', vars: [{ name: 'n', ref: c.at(3) ? 'b' : 'a', tone: 'info' }] });
  const objs: MemObject[] = [{ id: 'a', x: 800, y: 490, type: 'int', value: '1000', w: 200, tone: c.during(2, 2) ? 'accent' : undefined }];
  if (c.during(3, 4)) objs.push({ id: 'b', x: 800, y: 650, type: 'int', value: '1001', w: 200, tone: 'info' });
  return (
    <>
      <SceneTitle sub="the most common wrong answer, disproved">“Immutables are passed by value”</SceneTitle>
      <CodeBlock x={60} y={140} w={600} size="xs" lineH={34} code={CODE} highlight={c.pick({ 0: [], 1: [7], 2: [2], 3: [3], 4: [4], 5: [8], 6: [] })} focus={c.during(1, 5)} />
      <Memory top={460} frameW={260} frames={frames} objects={objs} />
      <Label x={830} y={250} size="sm" tone="accent" show={c.during(2, 2)} wrap={280}>
        the same object: nothing was copied
      </Label>
      <Label x={830} y={250} size="md" weight={600} tone="success" show={c.at(6)} wrap={300}>
        Same mechanism for every type.
      </Label>
    </>
  );
}

export default defineChapter({
  title: '“Immutables are passed by value”',
  steps: [
    { caption: 'A popular half-truth says “mutable objects are passed by reference, immutable ones by value”. It predicts the right outputs, but the mechanism is wrong, and interviewers notice. Let us test it.' },
    { caption: 'Call `inc(k)` with an int. As always, the parameter `n` is bound to the caller’s object.' },
    {
      caption: 'What does the first `print(n is k)` show?',
      checkpoint: {
        prompt: 'Inside `inc`, before `n += 1`, is `n is k` True or False?',
        options: ['`False`: ints are copied on the call', '`True`: `n` refers to the same int object'],
        answer: 1,
        explanation: 'No copy is made for any type. `n` and `k` refer to the very same int object, so the identity check is True.',
      },
    },
    { caption: '`n += 1`. Ints are immutable, so `+=` builds a new int 1001 and **rebinds the local name** `n`. This is the same rebinding we saw with `reset`, not a copy made at call time.' },
    { caption: 'Now `n is k` is `False`: `n` refers to the new object, while `k` still refers to 1000.' },
    { caption: 'Back in the caller, `print(k)` shows `1000`. The int *looked* passed by value only because nothing can mutate an int, so the only thing a function can do is rebind its own name.' },
    {
      caption: 'So there is **one mechanism for every type**: bind the parameter to the same object. Whether the caller can see a change depends on whether the function **mutates** the object (only possible for mutable types) or **rebinds** its name.',
      duration: 11000,
      notes: 'Verified on CPython 3.13: inside the call `id(n) == id(k)` before `n += 1` and differs after. Using 1000 avoids any confusion with the small-int cache (−5..256), though the identity result is the same either way.',
    },
  ],
  Scene,
});
