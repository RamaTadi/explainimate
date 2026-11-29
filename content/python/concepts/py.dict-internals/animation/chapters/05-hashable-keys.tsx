'use client';
import { CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `d = {}
d[(1, 2)] = 'point'      # tuple key: fine
d['name'] = 'Ann'        # str key: fine
d[[1, 2]] = 'oops'       # TypeError: unhashable type: 'list'`;

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="why lists can’t be keys">Keys must be hashable</SceneTitle>
      <CodeBlock x={60} y={140} w={880} size="xs" lineH={38} code={CODE} highlight={c.pick({ 0: [2, 3], 1: [4], 3: [] })} highlightTone={c.during(1, 2) ? 'danger' : 'success'} focus={c.during(0, 2)} />
      <Label x={500} y={420} size="sm" tone="muted" show={c.at(3)} wrap={860}>
        Hashable keys: numbers, strings, tuples of hashable things, frozenset. Not hashable: list, dict, set.
      </Label>
      <Label x={500} y={500} size="sm" tone="muted" show={c.at(4)} wrap={860}>
        For your own classes: if two objects are equal (==), they must have the same hash.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Keys must be hashable',
  steps: [
    { caption: 'Tuples and strings work as keys. Both are immutable, so their hash can never change.' },
    {
      caption: 'Now try a list as a key.',
      checkpoint: {
        prompt: 'Why does `d[[1, 2]] = \'oops\'` raise `TypeError`?',
        options: ['Lists are too big', 'A list can change, so its hash could change and the dict would lose the key', 'Dict keys must be strings'],
        answer: 1,
        explanation: 'A key is filed under its hash once. If the key could change, its hash would change and the dict would look in the wrong slot forever after.',
      },
    },
    { caption: '`TypeError: unhashable type: \'list\'`. A key is filed in a slot by its hash, **once**. If the key could change later, its hash would change too, and the dict would look in the wrong slot and lose it. So lists refuse to be hashed.' },
    { caption: 'The rule of thumb: use **immutable** values as keys, such as numbers, strings and tuples of those. The mutability lesson showed this failure step by step.' },
    { caption: 'If you write a class and make objects compare equal with `==`, equal objects must also produce the **same hash**. Otherwise the dict would put two “equal” keys in different slots.' },
  ],
  Scene,
});
