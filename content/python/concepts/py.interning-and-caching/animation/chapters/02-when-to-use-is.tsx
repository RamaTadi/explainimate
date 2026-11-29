'use client';
import { CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `def find(items, target):
    for i, x in enumerate(items):
        if x == target:      # compare values: ==
            return i
    return None

pos = find(['a', 'b'], 'z')
if pos is None:              # is there a result? use is
    print('not found')`;

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="is is for one-of-a-kind objects">When to use `is`</SceneTitle>
      <CodeBlock x={60} y={140} w={760} size="xs" lineH={36} code={CODE} highlight={c.pick({ 0: [3], 1: [8], 4: [] })} highlightTone={c.at(1) ? 'success' : 'accent'} focus={c.during(0, 3)} />
      <Label x={500} y={540} size="sm" tone="muted" show={c.at(4)} wrap={860}>
        Use is for None, True and False. Use == for numbers, strings, lists and everything else.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'When to use `is`',
  steps: [
    { caption: 'Comparing an item with a target value is a question about **values**, so it uses `==`.' },
    { caption: 'Checking whether we got “no result” uses `is None`. There is exactly **one** `None` object in a running program, so “is this the `None` object?” is the precise question.' },
    {
      caption: 'Why not `pos == None`?',
      checkpoint: {
        prompt: 'Why is `pos is None` preferred over `pos == None`?',
        options: ['It is faster to type', 'There is only one None, so identity is the exact question, and == can be changed by a class', 'pos == None raises an error'],
        answer: 1,
        explanation: 'A class can define its own `==` and claim to equal anything. `is` can’t be overridden, and there is only one `None`, so `is None` is the reliable test.',
      },
    },
    { caption: 'A class can define its own `==`, even one that says it equals `None`. `is` can’t be changed, and with only one `None` it asks exactly what you mean.' },
    { caption: 'The rule: `is` only for one-of-a-kind objects (`None`, `True`, `False`). `==` for everything else.' },
  ],
  Scene,
});
