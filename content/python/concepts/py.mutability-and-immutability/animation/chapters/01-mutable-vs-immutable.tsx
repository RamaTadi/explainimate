'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE_A = `nums = [1, 2]
nums.append(3)`;
const CODE_B = `s = "hi"
s += "!"
s[0] = "H"`;

function Scene() {
  const c = useLessonClock();
  const partB = c.at(4);
  const summary = c.at(8);
  const aVal = c.at(2) ? '[1, 2, 3]' : '[1, 2]';
  const moved = c.at(6);
  const frames = partB
    ? [{ id: 'g', name: 'names', vars: [{ name: 's', ref: moved ? 's2' : 's1', tone: c.during(6, 6) ? ('accent' as const) : undefined }] }]
    : [{ id: 'g', name: 'names', vars: [{ name: 'nums', ref: 'l', tone: 'accent' as const }] }];
  const objects = partB
    ? [
        { id: 's1', x: 760, y: 440, type: 'str · id B', value: '"hi"', w: 240, tone: moved ? ('muted' as const) : undefined },
        ...(moved ? [{ id: 's2', x: 760, y: 590, type: 'str · id C', value: '"hi!"', w: 240, tone: 'accent' as const }] : []),
      ]
    : [{ id: 'l', x: 760, y: 440, type: 'list · id A', value: aVal, w: 280, tone: c.during(2, 3) ? ('accent' as const) : undefined }];
  return (
    <>
      <SceneTitle sub="can the object change after it is created?">Mutable vs immutable</SceneTitle>
      {!summary && (
        <>
          <CodeBlock key={partB ? 'b' : 'a'} x={60} y={130} w={440} code={partB ? CODE_B : CODE_A} highlight={c.pick({ 0: [], 1: [1], 2: [2], 3: [2], 4: [1], 5: [2], 6: [2], 7: [3] })} focus={c.at(1)} />
          <Memory top={340} frameW={260} frames={frames} objects={objects} show={c.at(1)} />
          <Label x={760} y={250} size="md" weight={620} tone="success" wrap={420} show={c.during(2, 3)}>
            same object, new contents
          </Label>
          <Label x={760} y={250} size="md" weight={620} tone="info" wrap={420} show={c.during(6, 6)}>
            a new object, and s moves onto it
          </Label>
          <Label x={760} y={700} size="sm" tone="muted" wrap={380} show={c.at(6) && !c.at(7)}>
            the old "hi" is untouched
          </Label>
          <Label x={700} y={290} size="md" mono tone="danger" show={c.at(7)}>
            TypeError: str is immutable
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={290} y={200} size="md" weight={650} tone="success">
            MUTABLE
          </Label>
          <Label x={290} y={260} size="lg" mono tone="ink">
            list  dict  set
          </Label>
          <Label x={290} y={330} size="sm" tone="muted" wrap={400}>
            change in place; identity stays; every name sees it
          </Label>
          <Label x={710} y={200} size="md" weight={650} tone="info">
            IMMUTABLE
          </Label>
          <Label x={710} y={260} size="lg" mono tone="ink">
            int  str  tuple
          </Label>
          <Label x={710} y={330} size="sm" tone="muted" wrap={400}>
            never change; an update makes a new object
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Mutable vs immutable',
  steps: [
    { caption: 'Some objects can be changed after they are created, others cannot. The first kind is **mutable**, the second is **immutable**. Let us watch one of each.' },
    { caption: '`nums = [1, 2]` creates a list. The label `id A` stands for its **identity**, the unique tag that `id()` reports.' },
    { caption: '`nums.append(3)` changes the list **in place**. It is still the same object, `id A`, and now holds `[1, 2, 3]`.' },
    { caption: 'A list is **mutable**: it has methods that edit the object itself, so every name attached to it sees the change.' },
    { caption: 'Now a string. `s = "hi"` creates a string object, `id B`, and attaches the name `s`.' },
    {
      caption: '`s += "!"` looks like it edits the string. Does it?',
      checkpoint: {
        prompt: 'After `s += "!"`, is `s` still attached to the same string object?',
        options: ['Yes, the string was edited in place', 'No, a new string was built and `s` moved onto it'],
        answer: 1,
        explanation: 'Strings are immutable, so Python cannot edit "hi". It builds a new string "hi!" and rebinds the name s.',
      },
    },
    { caption: 'Python builds a **new** object, `id C`, containing `"hi!"`, and moves `s` onto it. The old `"hi"` is untouched.', duration: 7000 },
    { caption: 'A direct edit such as `s[0] = "H"` is refused with a `TypeError`. A string is **immutable**: its value is fixed once created.' },
    { caption: '**Mutable** types (list, dict, set) change in place and keep their identity. **Immutable** types (int, str, tuple) never change: an "update" builds a new object.', duration: 8000 },
    { caption: 'So ask of any type: does it have methods that change it in place? If every "change" returns a new value, it is immutable.', duration: 7000 },
  ],
  Scene,
});
