'use client';
import { Arrow, CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock, type MemVar } from '@/lesson';

const CODE = `row = [0, 0]
grid = [row, row]
grid[0][0] = 5
print(grid)
del row`;

function Scene() {
  const c = useLessonClock();
  const rowVal = c.at(3) ? '[5, 0]' : '[0, 0]';
  const vars: MemVar[] = [];
  if (c.at(1) && !c.at(5)) vars.push({ name: 'row', ref: 'row' });
  if (c.at(1)) vars.push({ name: 'grid', ref: 'grid', tone: c.during(3, 3) ? 'accent' : undefined });
  const rc = c.pick({ 1: 1, 2: 3, 5: 2 });
  return (
    <>
      <SceneTitle sub="a list slot is a reference, just like a name">Containers hold references</SceneTitle>
      <CodeBlock x={60} y={140} w={420} size="xs" lineH={36} code={CODE} highlight={c.pick({ 0: [], 1: [1], 2: [2], 3: [3], 4: [4], 5: [5], 6: [] })} focus={c.during(1, 5)} />
      <Memory
        top={440}
        frameW={240}
        frames={[{ id: 'g', name: 'module globals', vars }]}
        objects={[
          ...(c.at(2) ? [{ id: 'grid', x: 760, y: 260, type: 'list', value: '[ •  , •  ]', w: 260, tone: c.during(3, 3) ? ('accent' as const) : undefined }] : []),
          ...(c.at(1) ? [{ id: 'row', x: 760, y: 560, type: 'list', value: rowVal, w: 260, refcount: rc, tone: c.during(3, 4) ? ('accent' as const) : undefined }] : []),
        ]}
      />
      <Arrow from={[712, 303]} to={[700, 517]} bend={-0.15} tone={c.during(3, 3) ? 'accent' : 'muted'} show={c.at(2)} trim={[0, 4]} label="[0]" labelSize="xs" />
      <Arrow from={[812, 303]} to={[820, 517]} bend={0.15} tone="muted" show={c.at(2)} trim={[0, 4]} label="[1]" labelSize="xs" />
      <Label x={760} y={680} size="md" mono tone="danger" show={c.during(4, 5)}>
        [[5, 0], [5, 0]]
      </Label>
      <Label x={60} y={710} anchor="start" size="sm" tone="muted" show={c.during(5, 5)} wrap={600}>
        del removed the name. The object lives on: grid still refers to it.
      </Label>
      <Label x={60} y={710} anchor="start" size="sm" mono tone="muted" show={c.at(6)}>
        [[0] * 2] * 2  builds the same shape
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Containers hold references',
  steps: [
    { caption: 'Names are not the only things that refer to objects. Every slot in a list, tuple or dict holds a **reference** too. Containers never hold objects “inside” them.' },
    { caption: '`row = [0, 0]` creates one list and binds `row`.' },
    { caption: '`grid = [row, row]` builds an outer list whose two slots both refer to **the same** row object. Its reference count is now 3: the name `row` plus two slots.' },
    { caption: '`grid[0][0] = 5` follows slot 0 of `grid` to the row list and mutates it, setting that list’s item 0 to 5.' },
    {
      caption: 'What does `print(grid)` show?',
      checkpoint: {
        prompt: '`row = [0, 0]; grid = [row, row]; grid[0][0] = 5`. What is `grid`?',
        options: ['`[[5, 0], [0, 0]]`', '`[[5, 0], [5, 0]]`', '`[5, 0, 0, 0]`'],
        answer: 1,
        explanation: 'Both slots refer to one list, so the change shows up in both “rows”.',
      },
    },
    {
      caption: '`del row` removes the **name** `row` from the namespace. It does not delete the list: the two slots in `grid` still refer to it, so its count only drops to 2. `del` unbinds names. It never destroys objects directly.',
      duration: 9500,
    },
    {
      caption: '`[[0] * 2] * 2` builds exactly this shape: `*` repeats the **reference** to one inner list. That is the classic grid bug, and it is why copying needs its own lesson (shallow vs deep copy).',
      duration: 8500,
    },
  ],
  Scene,
});
