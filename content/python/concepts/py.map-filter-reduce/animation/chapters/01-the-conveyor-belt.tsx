'use client';
import { Box, Cells, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const X = 290;
const CELL = 90;
const GAP = 20;

function Scene() {
  const c = useLessonClock();
  const belt = c.during(0, 6);
  const code = c.pick({
    0: 'nums = [1, 2, 3, 4]',
    1: 'list(map(lambda x: x * 10, nums))',
    2: 'm = map(lambda x: x * 10, nums)',
    3: 'list(filter(lambda x: x % 2 == 0, nums))',
    4: 'list(filter(lambda x: x % 2 == 0, nums))',
    5: 'reduce(lambda acc, x: acc + x, nums)',
  });
  const filterHl: Record<number, Tone> = c.during(4, 4) ? { 0: 'danger', 1: 'success', 2: 'danger', 3: 'success' } : {};
  const acc = c.pick({ 5: [1, 3], 6: [6, 10] });
  return (
    <>
      <SceneTitle sub="change every item, keep some, fold into one">map, filter, reduce</SceneTitle>
      <Label x={500} y={175} size="md" mono weight={620} tone="accent" show={belt}>
        {code}
      </Label>
      <Cells values={[1, 2, 3, 4]} x={X} y={290} cell={CELL} gap={GAP} indices={false} highlight={filterHl} dim={c.during(4, 4) ? [0, 2] : []} label={c.during(5, 6) ? undefined : 'nums'} show={belt} />

      {/* map */}
      <Box x={500} y={410} w={340} h={64} mono labelSize="sm" label="map: x * 10" tone="info" fill="soft" show={c.during(1, 2)} />
      <Cells values={[10, 20, 30, 40]} x={X} y={530} cell={CELL} gap={GAP} indices={false} highlight={{ 0: 'info', 1: 'info', 2: 'info', 3: 'info' }} show={c.during(1, 1)} />
      <Label x={500} y={540} size="md" mono tone="muted" show={c.during(2, 2)}>
        {'<map object>  (nothing computed yet)'}
      </Label>
      <Label x={500} y={610} size="sm" tone="warning" wrap={880} show={c.during(2, 2)}>
        {'lazy: values appear only when asked. list(m) → [10, 20, 30, 40], then list(m) → []'}
      </Label>

      {/* filter */}
      <Box x={500} y={410} w={380} h={64} mono labelSize="sm" label="filter: x % 2 == 0 ?" tone="success" fill="soft" show={c.during(3, 4)} />
      <Cells values={[2, 4]} keys={['f2', 'f4']} x={400} y={530} cell={CELL} gap={GAP} indices={false} highlight={{ 0: 'success', 1: 'success' }} show={c.during(4, 4)} />
      <Label x={500} y={630} size="sm" tone="muted" wrap={880} show={c.during(4, 4)}>
        items pass through unchanged; only some get through
      </Label>

      {/* reduce */}
      <Label x={500} y={225} size="sm" mono tone="faint" show={c.during(5, 6)}>
        from functools import reduce
      </Label>
      <Box x={500} y={450} w={300} h={110} mono label={String(acc[1])} tag="running result (acc)" tone="warning" fill="soft" glow={c.during(6, 6)} show={c.during(5, 6)} />
      <Label x={500} y={570} size="sm" mono tone="warning" show={c.during(5, 5)}>
        {'start with 1  →  1 + 2 = 3'}
      </Label>
      <Label x={500} y={570} size="sm" mono tone="warning" show={c.during(6, 6)}>
        {'3 + 3 = 6  →  6 + 4 = 10'}
      </Label>
      <Label x={500} y={630} size="sm" tone="muted" wrap={880} show={c.during(6, 6)}>
        {'reduce(f, nums, 0) gives a start value, so an empty list is safe'}
      </Label>

      {/* today */}
      <Table
        columns={['instead of', 'usually clearer today']}
        rows={[
          ['map(lambda ...)', '[x * 10 for x in nums]'],
          ['filter(lambda ...)', '[x for x in nums if x % 2 == 0]'],
          ['reduce(lambda ...)', 'sum(nums), max(nums), ...'],
        ]}
        x={60}
        y={220}
        colW={[340, 540]}
        rowH={70}
        show={c.at(7)}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={880} show={c.at(7)}>
        {'map shines with a named function: map(str.strip, lines)'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The conveyor belt',
  steps: [
    { caption: '`map`, `filter` and `reduce` each take a **function** and a collection, and run the function over the items for you. Our belt carries `nums = [1, 2, 3, 4]`.' },
    { caption: '`map` calls the function once per item and gives back each result, in order: 10, 20, 30, 40. Same number of items out as in.' },
    { caption: '`map` is **lazy**: it returns a map object that computes each value only when asked, by `list()`, a `for` loop or `sum()`. It can be used up only once: a second `list(m)` gives `[]`.', duration: 9000 },
    { caption: '`filter` calls its function once per item and keeps the item only when the answer is true. Here the test is "is x even?".' },
    {
      caption: '1 and 3 fail the test and are dropped; 2 and 4 pass through **unchanged**.',
      checkpoint: {
        prompt: 'What does list(filter(lambda x: x % 2 == 0, [1, 2, 3, 4])) give?',
        options: ['[False, True, False, True]', '[2, 4]', '[1, 3]'],
        answer: 1,
        explanation: 'filter keeps the original items for which the function is true; it does not return the True/False answers.',
      },
    },
    { caption: '`reduce`, from the `functools` module, keeps a **running result**. It starts with the first item, 1, then combines it with the next: 1 + 2 = 3.' },
    { caption: 'Then 3 + 3 = 6, and 6 + 4 = 10: one value. Pass a start value as a third argument, `reduce(f, nums, 0)`, and an empty list is safe too.', duration: 7500 },
    { caption: 'Today, list comprehensions and built-ins usually read better: `[x * 10 for x in nums]`, `[x for x in nums if x % 2 == 0]` and `sum(nums)`. `map` is neat with a named function, like `map(str.strip, lines)`.', duration: 9000 },
  ],
  Scene,
});
