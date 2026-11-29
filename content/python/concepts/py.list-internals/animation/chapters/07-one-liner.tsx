'use client';
import { Box, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="the costs to remember">The list, in one answer</SceneTitle>
      <Table
        x={150}
        y={150}
        colW={[360, 340]}
        rowH={54}
        columns={['operation', 'cost']}
        rows={[
          ['xs[i], len(xs)', 'O(1)'],
          ['xs.append(x)', 'O(1) on average'],
          ['x in xs', 'O(n)'],
          ['insert(0, x), pop(0)', 'O(n): use deque'],
          ['xs.sort()', 'O(n log n), stable'],
        ]}
        show={c.during(0, 0)}
      />
      <Box x={500} y={420} w={880} h={220} tone="success" fill="soft" glow show={c.at(1)}>
        <Label size="md" wrap={820}>
          “A Python list is a growable row of references to objects. Indexing is O(1), append is O(1) on average because the list keeps spare room, but inserting or removing at the front is O(n), so use deque for queues.”
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'The list, in one answer',
  steps: [
    { caption: 'Here is the whole lesson as a table. Jumping to a position and reading the length are instant. Appending is instant on average. Searching scans every item, and the front of the list is slow. Sorting is O(n log n) and stable.', duration: 11000 },
    { caption: 'The interview answer: say what a list is, give the two fast operations and the slow one, and name the fix.', duration: 9000 },
  ],
  Scene,
});
