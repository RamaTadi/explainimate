'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock, type MemFrame } from '@/lesson';

const CODE = `def add(lst):
    lst.append(4)

nums = [1, 2, 3]
add(nums)
print(nums)`;

function Scene() {
  const c = useLessonClock();
  const inCall = c.during(1, 4);
  const frames: MemFrame[] = [{ id: 'g', name: 'module globals', vars: [{ name: 'nums', ref: 'l', tone: c.during(5, 5) ? 'accent' : undefined }] }];
  if (inCall) frames.push({ id: 'f', name: 'add() frame', tone: 'info', vars: [{ name: 'lst', ref: 'l', tone: c.during(1, 3) ? 'info' : undefined }] });
  return (
    <>
      <SceneTitle sub="a parameter is a new name bound to the argument’s object">What a call actually does</SceneTitle>
      <CodeBlock x={60} y={140} w={440} size="xs" lineH={36} code={CODE} highlight={c.pick({ 0: [4], 1: [5], 3: [2], 4: [2], 5: [6] })} focus />
      <Memory
        top={420}
        frameW={260}
        frames={frames}
        objects={[{ id: 'l', x: 760, y: 500, type: 'list', value: c.at(4) ? '[1, 2, 3, 4]' : '[1, 2, 3]', w: 260, refcount: c.pick({ 0: 1, 1: 2, 5: 1 }), tone: c.during(4, 5) ? 'accent' : undefined }]}
      />
      <Label x={760} y={220} size="md" mono tone="info" show={c.during(1, 3)}>
        lst = nums
      </Label>
      <Label x={760} y={270} size="xs" tone="muted" show={c.during(1, 3)}>
        (what the call does, conceptually)
      </Label>
      <Label x={760} y={620} size="sm" mono tone="muted" show={c.during(2, 3)}>
        lst is nums → True
      </Label>
      <Label x={760} y={300} size="sm" tone="muted" show={c.at(5)} wrap={380}>
        The frame is gone. The mutation stays, because it changed the shared object.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'What a call actually does',
  steps: [
    { caption: 'Before the call: the module namespace has `nums` bound to a list.' },
    {
      caption: '`add(nums)` evaluates the argument, which gives the list object, then creates a new **frame** for `add` and binds the parameter name `lst` to that object. It is exactly like running `lst = nums` in the new frame.',
      duration: 10000,
    },
    { caption: 'Nothing was copied. There is still one list, now with two names in two different frames. Inside `add`, `lst is nums` would be `True`, and the reference count went up by one.',
      notes: 'Reference counts shown are simplified to the names on screen; the real ob_refcnt also counts the interpreter’s own temporary references during the call.',
    },
    {
      caption: 'Now `lst.append(4)` runs.',
      checkpoint: {
        prompt: 'Inside `add`, `lst.append(4)` runs. Which objects change?',
        options: ['A copy of the list that only `add` can see', 'The one list that both `lst` and `nums` refer to', 'Nothing until `add` returns'],
        answer: 1,
        explanation: '`lst` and `nums` refer to the same object, so mutating through `lst` changes what `nums` sees immediately.',
      },
    },
    { caption: '`lst.append(4)` follows `lst` to the shared object and mutates it in place. The caller’s list is now `[1, 2, 3, 4]`.' },
    { caption: '`add` returns. Its frame and the local name `lst` disappear, but the object lives on and **keeps the mutation**. `print(nums)` shows `[1, 2, 3, 4]`.' },
    {
      caption: 'That is call-by-sharing in one rule: **the parameter is a new name bound to the same object the caller passed.** The function shares the object, but not the caller’s variable.',
      duration: 9000,
    },
  ],
  Scene,
});
