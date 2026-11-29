'use client';
import { CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const ORDER = `d = {}
d['z'] = 1
d['a'] = 2
d['m'] = 3
list(d)          # ['z', 'a', 'm']  insertion order`;
const SETS = `seen = set()
seen.add('ann')
'ann' in seen    # True, found by hashing: fast
'ann' in names_list   # checks every item: slow on big lists`;

function Scene() {
  const c = useLessonClock();
  const sets = c.at(2);
  return (
    <>
      <SceneTitle sub="two useful facts">Order, and sets</SceneTitle>
      <CodeBlock x={60} y={140} w={880} size="xs" lineH={36} code={sets ? SETS : ORDER} highlight={sets ? c.pick({ 2: [1, 2], 3: [3], 4: [3, 4] }) : [5]} highlightTone={sets && c.at(4) ? 'warning' : 'accent'} />
      <Label x={500} y={470} size="sm" tone="muted" show={c.during(1, 1)} wrap={860}>
        A dict remembers the order keys were added, not alphabetical order.
      </Label>
      <Label x={500} y={470} size="sm" tone="success" show={c.at(5)} wrap={860}>
        Need fast “is it in there?” checks? Use a set (or dict keys), not a list.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Order, and sets',
  steps: [
    { caption: 'Keys go into slots by hash, which looks random. Yet looping over a dict gives keys in the order you **added** them: `z`, `a`, `m`.' },
    { caption: 'Python keeps a separate record of insertion order alongside the hash table, so a dict both finds keys fast and remembers their order. You can rely on this.' },
    { caption: 'A **set** uses the same hash table idea, but stores only keys, with no values. Adding works the same way.' },
    {
      caption: 'Which membership check is faster on a million items?',
      checkpoint: {
        prompt: '`\'ann\' in seen` (a set) vs `\'ann\' in names_list` (a list), each with a million items. Which is faster?',
        options: ['The set: it hashes to the slot', 'The list', 'They are the same'],
        answer: 0,
        explanation: 'The set computes the slot from the hash. The list has to check items one by one.',
      },
    },
    { caption: 'The set finds `\'ann\'` by hashing, in constant time. The list checks items one by one, which is linear time.' },
    { caption: 'This is one of the most useful performance tips in Python: for repeated “have I seen this?” checks, use a set.' },
  ],
  Scene,
});
