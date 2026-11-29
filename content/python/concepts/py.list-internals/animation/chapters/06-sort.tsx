'use client';
import { CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const START = [
  ['Asha', 'ops', '50'],
  ['Ben', 'dev', '60'],
  ['Chen', 'ops', '70'],
  ['Dev', 'dev', '80'],
];
const BY_DEPT = [START[1]!, START[3]!, START[0]!, START[2]!];

function Scene() {
  const c = useLessonClock();
  const rows = c.at(4) ? BY_DEPT : START;
  const code = c.pick({
    0: 'xs.sort()          # sorts in place, returns None\nys = sorted(xs)    # returns a new sorted list',
    2: 'staff  # already sorted by salary',
    3: 'staff.sort(key=lambda e: e.dept)',
    6: 'staff.sort(key=lambda e: (e.dept, e.salary))',
  });
  return (
    <>
      <SceneTitle sub="sort vs sorted, and what “stable” buys you">Sorting</SceneTitle>
      <CodeBlock x={60} y={140} w={760} code={code} highlight={c.at(2) ? [1] : c.pick({ 0: [1], 1: [2] })} />
      <Table
        x={200}
        y={330}
        colW={[200, 200, 200]}
        rowH={54}
        columns={['name', 'dept', 'salary']}
        rows={rows}
        rowKeys={rows.map((r) => r[0] ?? '')}
        show={c.at(2)}
        highlightRows={c.at(4) ? { 0: 'accent', 1: 'accent' } : {}}
      />
      <Label x={500} y={640} size="sm" tone="accent" show={c.during(4, 5)} wrap={860}>
        Within “dev”, Ben (60) is still before Dev (80): equal keys kept their order.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Sorting',
  steps: [
    { caption: 'Two ways to sort. `xs.sort()` rearranges the list **in place** and returns `None`. `sorted(xs)` leaves `xs` alone and returns a **new** sorted list.' },
    { caption: 'Sorting n items takes **O(n log n)** time: a little more than looking at each item once. For a million items, that is about 20 million steps, which is fast.' },
    { caption: 'Python’s sort has one more property worth knowing. Here is a staff list, already sorted by salary.' },
    {
      caption: 'Now sort it by department only.',
      checkpoint: {
        prompt: 'After sorting by department, which comes first among the two “dev” rows: Ben (60) or Dev (80)?',
        options: ['Ben, the original order is kept', 'Dev', 'Either: it is random'],
        answer: 0,
        explanation: 'Python’s sort is stable: when two items have equal keys, they keep the order they had before.',
      },
    },
    { caption: 'Ben stays before Dev. Python’s sort is **stable**: items with equal keys keep their original order. So the list is now by department, and by salary within each department.' },
    { caption: 'Stability lets you sort in passes: sort by the less important key first, then by the more important one.' },
    { caption: 'Or do it in one pass with a tuple key: `key=lambda e: (e.dept, e.salary)` sorts by department, then salary.' },
  ],
  Scene,
});
