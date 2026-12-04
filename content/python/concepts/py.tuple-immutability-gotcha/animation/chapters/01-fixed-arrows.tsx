'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { MemObject, Tone } from '@/lesson';

const CODE = `t = ([1], 2)
t[0].append(3)
t[0] += [4]
print(t)`;

function Scene() {
  const c = useLessonClock();
  const listVal = c.pick({ 0: '[1]', 1: '[1, 3]', 4: '[1, 3, 4]' });
  const listTone: Tone | undefined = c.during(1, 1) || c.during(4, 4) ? 'accent' : undefined;
  const tupleTone: Tone | undefined = c.during(5, 5) ? 'danger' : c.during(2, 2) ? 'info' : undefined;
  const objects: MemObject[] = [
    { id: 'tup', x: 600, y: 430, type: 'tuple', value: '( ●  ,  ● )', w: 220, tone: tupleTone, refs: [{ to: 'lst' }, { to: 'two' }] },
    { id: 'lst', x: 840, y: 620, type: 'list', value: listVal, w: 220, tone: listTone },
    { id: 'two', x: 520, y: 640, type: 'int', value: '2', w: 110 },
  ];
  return (
    <>
      <SceneTitle sub="the tuple's arrows are fixed; the list is not">Tuples holding a list</SceneTitle>
      <CodeBlock x={40} y={135} w={400} lineH={40} code={CODE} highlight={c.pick({ 0: [1], 1: [2], 2: [], 3: [3], 6: [4], 7: [] })} highlightTone={c.during(5, 5) ? 'danger' : 'accent'} focus={!c.at(7)} lineNumbers={false} />
      <Memory top={380} frameW={220} frames={[{ id: 'g', name: 'names', vars: [{ name: 't', ref: 'tup' }] }]} objects={objects} />

      <Label x={730} y={170} size="sm" weight={620} tone="muted" wrap={470} show={c.during(0, 0)}>
        the tuple holds two arrows: one to a list, one to 2
      </Label>
      <Label x={730} y={170} size="sm" weight={620} tone="accent" wrap={470} show={c.during(1, 1)}>
        follow arrow 0, change the list: allowed
      </Label>
      <Label x={730} y={170} size="sm" weight={620} tone="info" wrap={470} show={c.during(2, 2)}>
        immutable = the arrows never move. What they point at may change.
      </Label>
      <Label x={730} y={170} size="sm" weight={620} tone="accent" wrap={470} show={c.during(4, 4)}>
        {'step 1: list += [4] extends the list in place'}
      </Label>
      <Label x={730} y={170} size="sm" weight={620} tone="danger" wrap={470} show={c.during(5, 5)}>
        {'step 2: t[0] = that list → TypeError'}
      </Label>
      <Label x={730} y={230} size="xs" mono tone="danger" wrap={470} show={c.during(5, 5)}>
        {"'tuple' object does not support item assignment"}
      </Label>
      <Label x={730} y={170} size="md" mono weight={620} tone="warning" show={c.during(6, 6)}>
        {'([1, 3, 4], 2)'}
      </Label>
      <Label x={730} y={225} size="sm" tone="warning" wrap={470} show={c.during(6, 6)}>
        an error AND a change
      </Label>
      <Label x={730} y={170} size="sm" mono weight={620} tone="success" show={c.at(7)}>
        {'t[0].extend([4])'}
      </Label>
      <Label x={730} y={225} size="sm" tone="success" wrap={470} show={c.at(7)}>
        change the list directly: no assignment, no error
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Fixed arrows, changing list',
  steps: [
    { caption: '`t = ([1], 2)` builds a tuple with two slots. Each slot holds a **reference**, an arrow to an object: one to a list, one to the number 2.' },
    { caption: '`t[0].append(3)` follows the first arrow and changes the **list**. The tuple\'s arrows did not move, so this is allowed: `t` is now `([1, 3], 2)`.' },
    { caption: 'So a tuple\'s **immutability** means its arrows never move. It does not freeze the objects they point at. `t[0] = [9]` would move an arrow, and that raises `TypeError`.', duration: 8000 },
    {
      caption: 'Now the trick: `t[0] += [4]`.',
      checkpoint: {
        prompt: 'What happens?',
        options: ['It works: t is ([1, 3, 4], 2)', 'TypeError, and nothing changes', 'TypeError, but the list still becomes [1, 3, 4]'],
        answer: 2,
        explanation: '+= runs in two steps: the list extends itself in place, then the assignment back into the tuple slot fails.',
      },
    },
    { caption: 'Step one: Python gets the list from `t[0]` and runs `+=` on it. For a list, `+=` **extends it in place**, so the list now holds `[1, 3, 4]`.' },
    { caption: 'Step two: Python stores the result back with `t[0] = …`. Storing into a tuple slot is forbidden, so it raises `TypeError`.', duration: 7000 },
    { caption: '`print(t)` shows `([1, 3, 4], 2)`. The error came **after** the list had already changed: you get the error and the change.', duration: 7500 },
    { caption: 'The fix: say what you mean. `t[0].extend([4])` or `t[0].append(4)` changes the list with no assignment and no error. Better still, keep tuples for records of values that cannot change.' },
  ],
  Scene,
});
