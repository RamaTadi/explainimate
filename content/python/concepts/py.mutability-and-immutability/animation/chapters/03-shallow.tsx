'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `t = (1, [2, 3])
t[1] = [9]        # TypeError
t[1].append(4)    # fine
print(t)          # (1, [2, 3, 4])
hash(t)           # TypeError`;

function Scene() {
  const c = useLessonClock();
  const listVal = c.at(3) ? '[2, 3, 4]' : '[2, 3]';
  return (
    <>
      <SceneTitle sub="a tuple freezes its references, not the objects they point to">Immutability is shallow</SceneTitle>
      <CodeBlock
        x={60}
        y={140}
        w={500}
        size="xs"
        lineH={36}
        code={CODE}
        highlight={c.pick({ 0: [1], 1: [2], 3: [3], 4: [4], 5: [5], 7: [] })}
        highlightTone={c.during(1, 2) || c.during(5, 6) ? 'danger' : 'accent'}
        focus={c.during(0, 6)}
      />
      <Memory
        top={420}
        frameW={200}
        heapLabel={false}
        frames={[{ id: 'g', name: 'globals', vars: [{ name: 't', ref: 'tup' }] }]}
        objects={[
          { id: 'one', x: 470, y: 640, type: 'int', value: '1', w: 120 },
          { id: 'tup', x: 520, y: 470, type: 'tuple', value: '( • , • )', w: 200, tone: c.during(1, 2) ? 'danger' : c.during(5, 6) ? 'warning' : undefined, refs: [{ to: 'one' }, { to: 'lst' }] },
          { id: 'lst', x: 830, y: 470, type: 'list', value: listVal, w: 220, tone: c.during(3, 4) ? 'accent' : c.during(5, 6) ? 'danger' : undefined },
        ]}
      />
      <Label x={520} y={380} size="xs" tone="danger" show={c.during(1, 2)} wrap={280}>
        slots are fixed: no item assignment
      </Label>
      <Label x={830} y={380} size="xs" tone="accent" show={c.during(3, 4)} wrap={280}>
        the list itself is still mutable
      </Label>
      <Label x={790} y={250} size="sm" mono tone="danger" show={c.during(5, 6)} wrap={360}>
        TypeError: unhashable type: 'list'
      </Label>
      <Label x={790} y={250} size="sm" tone="muted" show={c.at(7)} wrap={360}>
        Same with @dataclass(frozen=True): fields can’t be reassigned, but a list field can still grow.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Immutability is shallow',
  steps: [
    { caption: '`t = (1, [2, 3])` is a tuple holding an int and a list. A tuple stores **references** to its items, like every container does.' },
    { caption: '`t[1] = [9]` tries to make slot 1 refer to a different object. Tuples have no item assignment, so this raises `TypeError`. The tuple’s **references** are frozen.' },
    {
      caption: 'Next, `t[1].append(4)`. Does it fail too?',
      checkpoint: {
        prompt: '`t = (1, [2, 3]); t[1].append(4)`. What happens?',
        options: ['`TypeError`, the tuple is immutable', 'It works; `t` is now `(1, [2, 3, 4])`', 'It works, but `t` stays `(1, [2, 3])`'],
        answer: 1,
        explanation: '`t[1]` only reads the slot, which is allowed. `.append` then mutates the list, which is mutable. The tuple still refers to the same list.',
      },
    },
    { caption: 'It works. `t[1]` only **reads** a slot, then `.append` mutates the list it reaches. The tuple did not change: it still refers to the same two objects.' },
    { caption: 'So `print(t)` shows `(1, [2, 3, 4])`. A tuple’s value includes the values of its items. If an item is mutable, the tuple’s value can change, even though the tuple itself never changes.' },
    {
      caption: '`hash(t)` raises `TypeError: unhashable type: \'list\'`. A tuple’s hash is computed from its items’ hashes, so it is hashable **only if every item is hashable**.',
      notes: 'CPython’s tuplehash combines the hash of each element (an xxHash-style mix since 3.8). A tuple of only immutable, hashable items can be a dict key or set member.',
    },
    { caption: 'That means this tuple cannot be a dict key or a set member. “Immutable” is not the same as “hashable”: you need immutability **all the way down**.' },
    { caption: 'The same is true of frozen dataclasses and named tuples. They stop you rebinding fields, but a mutable object stored in a field can still change. Immutability in Python is **shallow**.' },
  ],
  Scene,
});
