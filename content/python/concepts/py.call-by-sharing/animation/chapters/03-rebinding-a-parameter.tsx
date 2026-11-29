'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock, type MemFrame, type MemObject } from '@/lesson';

const CODE = `def reset(lst):
    lst = []          # rebinds the local name
    lst.append('x')   # mutates the NEW list

nums = [1, 2, 3, 4]
reset(nums)
print(nums)`;

function Scene() {
  const c = useLessonClock();
  const inCall = c.during(1, 4);
  const rebound = c.at(2);
  const frames: MemFrame[] = [{ id: 'g', name: 'module globals', vars: [{ name: 'nums', ref: 'l' }] }];
  if (inCall) frames.push({ id: 'f', name: 'reset() frame', tone: 'info', vars: [{ name: 'lst', ref: rebound ? 'n' : 'l', tone: 'info' }] });
  const objs: MemObject[] = [{ id: 'l', x: 760, y: 490, type: 'list', value: '[1, 2, 3, 4]', w: 260, tone: c.at(5) ? 'success' : undefined }];
  if (rebound) objs.push({ id: 'n', x: 760, y: 650, type: 'list', value: c.at(3) ? "['x']" : '[]', w: 200, tone: c.during(2, 4) ? 'info' : undefined, freed: c.at(5) });
  return (
    <>
      <SceneTitle sub="assigning to a parameter never reaches the caller">Rebinding a parameter</SceneTitle>
      <CodeBlock x={60} y={140} w={620} size="xs" lineH={36} code={CODE} highlight={c.pick({ 0: [5], 1: [6], 2: [2], 3: [3], 5: [7] })} focus />
      <Memory top={460} frameW={260} frames={frames} objects={objs} />
      <Label x={820} y={250} size="sm" tone="info" show={c.during(2, 2)} wrap={300}>
        only the local arrow moves
      </Label>
      <Label x={820} y={250} size="md" mono tone="success" show={c.at(5)}>
        [1, 2, 3, 4]
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rebinding a parameter',
  steps: [
    { caption: 'Now `reset`. Same start: the caller has `nums` bound to a list.' },
    { caption: 'The call binds the local name `lst` to the caller’s list. So far this is identical to `add`.' },
    {
      caption: '`lst = []` creates a new empty list and **rebinds the local name** `lst` to it. Only the arrow in `reset`’s frame moves. The caller’s `nums` lives in another frame, and nothing in `reset` can move it.',
      duration: 10000,
    },
    { caption: '`lst.append(\'x\')` now mutates the **new** list. The caller’s list is no longer reachable through `lst` at all.' },
    {
      caption: 'The function returns.',
      checkpoint: {
        prompt: 'After `reset(nums)` returns, what is `nums`?',
        options: ['`[]`', '`[\'x\']`', '`[1, 2, 3, 4]`'],
        answer: 2,
        explanation: '`lst = []` moved only the local name. The caller’s list was never touched, and the new list dies with the frame.',
      },
    },
    { caption: '`nums` is still `[1, 2, 3, 4]`. The new list had only one reference, the local name, so it is freed along with the frame.' },
    {
      caption: 'Rule: inside a function, **mutating** a parameter’s object is visible to the caller, and **rebinding** the parameter is not. To hand a new object back, `return` it and let the caller rebind: `nums = make_new(nums)`.',
      duration: 10000,
      notes: '`global` and `nonlocal` can rebind names in other scopes, but they name variables directly; they do not work through parameters. There is no way to rebind a caller’s local variable from a callee.',
    },
  ],
  Scene,
});
