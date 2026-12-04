'use client';
import { Box, Cells, Label, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const X = 200;
const CELL = 140;
const GAP = 12;
const cx = (i: number) => cellX(X, i, CELL, GAP);

function Scene() {
  const c = useLessonClock();
  const changed = c.at(5);
  const values = ['10', changed ? '"yo"' : '"hi"', '3.5', 'True'];
  const hl: Record<number, Tone> = c.pick<Record<number, Tone>>({
    0: {},
    2: { 1: 'accent' },
    3: { 3: 'accent' },
    4: { 1: 'accent' },
    5: { 1: 'success' },
    6: {},
    7: { 1: 'accent', 2: 'accent' },
    8: {},
  });
  const grid = c.at(8);
  return (
    <>
      <SceneTitle sub="an ordered row of slots you can change">Lists</SceneTitle>
      <Label x={500} y={170} size="md" mono show={!grid}>
        {`items = [${values.join(', ')}]`}
      </Label>
      <Cells values={values} keys={['s0', changed ? 's1b' : 's1', 's2', 's3']} x={X} y={320} cell={CELL} gap={GAP} highlight={hl} show={!grid} />
      {[0, 1, 2, 3].map((i) => (
        <Label key={`n${i}`} x={cx(i)} y={445} size="xs" mono tone="info" show={c.during(1, 1)}>
          {String(i - 4)}
        </Label>
      ))}
      <Label x={110} y={445} size="xs" tone="info" anchor="end" show={c.during(1, 1)}>
        negative:
      </Label>

      <Label x={500} y={510} size="md" mono weight={620} tone="accent" show={c.during(2, 2)}>
        {'items[1]  →  "hi"'}
      </Label>
      <Label x={500} y={510} size="md" mono weight={620} tone="accent" show={c.during(3, 3)}>
        {'items[-1]  →  True'}
      </Label>
      <Label x={500} y={510} size="md" mono weight={620} tone="accent" show={c.during(4, 4)}>
        {'items[1] = "yo"   ?'}
      </Label>
      <Label x={500} y={510} size="md" mono weight={620} tone="success" show={c.during(5, 6)}>
        {'items[1] = "yo"   ✓ changed in place'}
      </Label>
      <Box x={500} y={610} w={560} h={64} mono labelSize="sm" label={'s = "hi";  s[0] = "x"  →  TypeError'} tone="danger" fill="soft" show={c.during(6, 6)} />
      <Label x={500} y={510} size="md" mono weight={620} tone="accent" show={c.during(7, 7)}>
        {'items[1:3]  →  ["yo", 3.5]'}
      </Label>
      <Label x={500} y={570} size="sm" tone="muted" show={c.during(7, 7)}>
        a slice is a new list; len(items) is 4
      </Label>

      <Label x={500} y={190} size="md" mono show={grid}>
        {'grid = [[1, 2], [3, 4]]'}
      </Label>
      <Cells values={[1, 2]} x={420} y={330} cell={70} gap={10} indices={false} label="grid[0]" show={grid} />
      <Cells values={[3, 4]} x={420} y={480} cell={70} gap={10} indices={false} label="grid[1]" highlight={{ 0: 'accent' }} show={grid} />
      <Label x={500} y={590} size="md" mono weight={620} tone="accent" show={grid}>
        {'grid[1][0]  →  3'}
      </Label>
      <Label x={500} y={650} size="sm" tone="muted" wrap={860} show={grid}>
        read left to right: pick the inner list, then its item
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A row of numbered slots',
  steps: [
    { caption: 'A **list** is an ordered row of slots, written with square brackets. This one holds four items, and they do not even have to be the same type.' },
    { caption: 'Slots are numbered from **0**: the first item is at index 0. Negative indexes count from the end, so -1 is the last slot. Exactly like a string.' },
    { caption: '`items[1]` reaches into slot 1 and gives back `"hi"`.' },
    { caption: '`items[-1]` gives the last item, `True`. Asking for a slot that does not exist, like `items[10]`, raises an `IndexError`.' },
    {
      caption: 'Now try to put a new value into slot 1: `items[1] = "yo"`.',
      checkpoint: {
        prompt: 'Strings refuse s[0] = "x". Does items[1] = "yo" work on a list?',
        options: ['Yes, the slot changes', 'No, TypeError like strings', 'It makes a new list and leaves items alone'],
        answer: 0,
        explanation: 'Lists are mutable: their slots can be changed after the list is created. The list object itself changes in place.',
      },
    },
    { caption: 'It works. Lists are **mutable**: the object can be changed after it is made. Slot 1 now holds `"yo"`, and it is the same list object as before.', duration: 6500 },
    { caption: 'That is the big difference from strings. A string is immutable, so `s[0] = "x"` raises a `TypeError`. Lists can also grow and shrink, with methods you will meet next.' },
    { caption: 'Slicing works just like on strings: `items[1:3]` gives a **new** list with slots 1 and 2. `len(items)` counts the slots: 4.' },
    { caption: 'A list can hold other lists, which is how you build a grid. `grid[1][0]` reads left to right: `grid[1]` picks the inner list `[3, 4]`, then `[0]` picks its first item, 3.', duration: 7500 },
  ],
  Scene,
});
