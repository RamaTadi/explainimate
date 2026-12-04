'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE_A = `def add(lst):
    lst.append(4)
nums = [1, 2, 3]
add(nums)`;
const CODE_B = `def reset(lst):
    lst = []
nums = [1, 2, 3, 4]
reset(nums)`;

function Scene() {
  const c = useLessonClock();
  const partB = c.at(5);
  const summary = c.at(8);
  const rebound = c.at(6) && !c.at(7);
  const inCall = (c.at(2) && !c.at(5)) || (c.at(5) && !c.at(7));
  const value = c.at(4) ? '[1, 2, 3, 4]' : '[1, 2, 3]';
  const frames = [
    { id: 'c', name: 'caller', vars: [{ name: 'nums', ref: 'l' }] },
    ...(inCall ? [{ id: 'f', name: partB ? 'reset' : 'add', vars: [{ name: 'lst', ref: rebound ? 'n' : 'l', tone: 'accent' as const }] }] : []),
  ];
  const objects = [
    { id: 'l', x: 760, y: 500, type: 'list', value, w: 280, tone: c.during(4, 4) ? ('accent' as const) : undefined },
    ...(c.at(6) ? [{ id: 'n', x: 760, y: 650, type: 'list', value: '[ ]', w: 280, tone: c.at(7) ? ('muted' as const) : ('accent' as const) }] : []),
  ];
  return (
    <>
      <SceneTitle sub="the parameter is a new name for the caller's object">How arguments are passed</SceneTitle>
      {!summary && (
        <>
          <CodeBlock key={partB ? 'b' : 'a'} x={60} y={130} w={470} code={partB ? CODE_B : CODE_A} highlight={c.pick({ 0: [], 1: [3], 2: [4], 3: [2], 4: [2], 5: [4], 6: [2], 7: [4] })} focus={c.at(1)} />
          <Memory top={410} frameW={260} frames={frames} objects={objects} show={c.at(1)} />
          <Label x={760} y={250} size="md" weight={620} tone="info" wrap={380} show={c.during(2, 2)}>
            lst = nums  (same object)
          </Label>
          <Label x={760} y={250} size="md" weight={620} tone="success" wrap={380} show={c.during(4, 4)}>
            the caller sees the change
          </Label>
          <Label x={760} y={250} size="md" weight={620} tone="info" wrap={380} show={c.during(6, 6)}>
            only lst moved
          </Label>
          <Label x={760} y={300} size="sm" tone="muted" wrap={380} show={c.at(7)}>
            the function ended; nums still holds [1, 2, 3, 4]
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={500} y={230} size="lg" weight={650} tone="ink" wrap={820}>
            Passing an argument is assignment
          </Label>
          <Label x={290} y={340} size="md" weight={650} tone="success">
            MUTATE
          </Label>
          <Label x={290} y={400} size="md" mono tone="ink">
            lst.append(4)
          </Label>
          <Label x={290} y={460} size="sm" tone="muted" wrap={380}>
            changes the shared object, so the caller sees it
          </Label>
          <Label x={710} y={340} size="md" weight={650} tone="info">
            REBIND
          </Label>
          <Label x={710} y={400} size="md" mono tone="ink">
            lst = []
          </Label>
          <Label x={710} y={460} size="sm" tone="muted" wrap={380}>
            moves only the local name; the caller is unaffected
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'How arguments are passed',
  steps: [
    { caption: 'Is Python "call by value" or "call by reference"? Neither. Let us watch what really happens to an argument.' },
    { caption: 'The caller has a list `[1, 2, 3]` attached to the name `nums`.' },
    { caption: 'The call `add(nums)` creates a new **frame**, the function\'s own set of names. Its parameter `lst` is bound to the **same** object, exactly like `lst = nums`. Nothing is copied.', duration: 8000 },
    {
      caption: 'Inside the function, `lst.append(4)` follows `lst` to the shared object and changes it.',
      checkpoint: {
        prompt: 'After the function returns, what does the caller\'s `nums` hold?',
        options: ['`[1, 2, 3]`, the function worked on a copy', '`[1, 2, 3, 4]`, the function changed the shared list'],
        answer: 1,
        explanation: 'The parameter is just another name for the caller\'s list. Mutating the object is visible through every name attached to it.',
      },
    },
    { caption: 'The shared list is now `[1, 2, 3, 4]`, and the caller sees it. **Mutating** the object is visible outside.', duration: 6500 },
    { caption: 'Second example: `reset(nums)`. Again the parameter `lst` starts as another name for the caller\'s list.' },
    { caption: '`lst = []` is **rebinding**: it builds a new empty list and moves only the local name `lst` onto it. The caller\'s `nums` stays on the old list.', duration: 8000 },
    { caption: 'The function ends and its frame disappears. The caller\'s list is unchanged, and the new empty list is simply discarded.' },
    { caption: 'So Python passes arguments by **assignment** (called call-by-sharing). Mutating the object is shared; rebinding the parameter is not. This is true for every type.', duration: 9000 },
  ],
  Scene,
});
