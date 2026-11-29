'use client';
import { Arrow, CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock, type MemObject } from '@/lesson';

const BUG = `grid = [[0] * 3] * 3
grid[0][0] = 1
print(grid)`;
const FIX = `grid = [[0] * 3 for _ in range(3)]
grid[0][0] = 1
print(grid)   # [[1, 0, 0], [0, 0, 0], [0, 0, 0]]`;

function Scene() {
  const c = useLessonClock();
  const fixed = c.at(5);
  const row = c.at(1) && !fixed ? '[1, 0, 0]' : '[0, 0, 0]';
  const objs: MemObject[] = [{ id: 'G', x: 520, y: 330, type: 'list (grid)', value: '[•, •, •]', w: 230, refs: fixed ? [{ to: 'R0' }, { to: 'R1' }, { to: 'R2' }] : undefined }];
  if (!fixed) objs.push({ id: 'R', x: 800, y: 560, type: 'list (row)', value: row, w: 230, tone: c.during(1, 4) ? 'danger' : undefined });
  else
    objs.push(
      { id: 'R0', x: 820, y: 330, type: 'row 0', value: c.at(6) ? '[1, 0, 0]' : '[0, 0, 0]', w: 220, tone: c.at(6) ? 'success' : undefined },
      { id: 'R1', x: 820, y: 470, type: 'row 1', value: '[0, 0, 0]', w: 220 },
      { id: 'R2', x: 820, y: 610, type: 'row 2', value: '[0, 0, 0]', w: 220 },
    );
  return (
    <>
      <SceneTitle sub="sequence repetition copies references">The grid bug: [[0] * 3] * 3</SceneTitle>
      <CodeBlock x={60} y={140} w={fixed ? 780 : 460} size="xs" lineH={36} code={fixed ? FIX : BUG} highlight={c.pick({ 0: [1], 1: [2], 3: [3], 5: [1], 6: [2, 3] })} highlightTone={fixed ? 'success' : c.during(3, 4) ? 'danger' : 'accent'} focus />
      <Memory top={440} frameW={200} heapLabel={false} frames={[{ id: 'g', name: 'globals', vars: [{ name: 'grid', ref: 'G' }] }]} objects={objs} />
      {!fixed && [0, 1, 2].map((i) => <Arrow key={i} from={[460 + i * 60, 373]} to={[740 + i * 60, 517]} tone={c.during(1, 4) ? 'danger' : 'muted'} trim={[0, 4]} bend={-0.05 + i * 0.05} />)}
      <Label x={560} y={690} size="sm" mono tone="danger" show={c.during(4, 4)}>
        [[1, 0, 0], [1, 0, 0], [1, 0, 0]]
      </Label>
      <Label x={520} y={410} size="xs" tone="muted" show={c.during(2, 2)} wrap={300}>
        three slots, one row object
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The grid bug: [[0] * 3] * 3',
  steps: [
    {
      caption: 'You want a 3×3 grid of zeros, and `[[0] * 3] * 3` looks like it builds one. Here is what it really creates. `[0] * 3` builds **one** row list, then `* 3` builds an outer list holding **three references to that same row**.',
      duration: 11000,
      notes: 'Sequence repetition (`s * n`) is defined as n shallow copies of s concatenated: the items are references, so they are repeated, not copied.',
    },
    { caption: '`grid[0][0] = 1` follows slot 0 to the row list and sets its first item.' },
    { caption: 'There is only one row object, and all three slots point at it.' },
    {
      caption: 'So `print(grid)` shows…',
      checkpoint: {
        prompt: '`grid = [[0] * 3] * 3; grid[0][0] = 1; print(grid)`?',
        options: ['`[[1, 0, 0], [0, 0, 0], [0, 0, 0]]`', '`[[1, 0, 0], [1, 0, 0], [1, 0, 0]]`', '`[[1, 1, 1], [0, 0, 0], [0, 0, 0]]`'],
        answer: 1,
        explanation: '`* 3` repeated a reference to one inner list. All three “rows” are the same list, so the change appears in every row.',
      },
    },
    {
      caption: '`[[1, 0, 0], [1, 0, 0], [1, 0, 0]]`. Why was the inner `[0] * 3` fine? Its three slots also share one object, the int `0`. But ints are immutable, so `row[0] = 1` **rebinds a slot** and never changes the shared `0`.',
      duration: 10500,
    },
    { caption: 'The fix is a comprehension: `[[0] * 3 for _ in range(3)]`. The expression `[0] * 3` is evaluated **once per iteration**, so you get three separate row lists.' },
    { caption: 'Now `grid[0][0] = 1` changes only row 0. Rule: repeating with `*` is safe for immutable items like numbers and `None`. For mutable items, build each one in a comprehension.' },
  ],
  Scene,
});
