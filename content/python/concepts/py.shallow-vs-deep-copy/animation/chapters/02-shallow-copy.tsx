'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock, type MemObject, type MemVar } from '@/lesson';

const CODE = `a = [[1, 2], [3]]
c = a.copy()
c.append([4])
c[0].append(9)
c[1] = [7]
print(a)`;

function Scene() {
  const c = useLessonClock();
  const hasC = c.at(1);
  const xVal = c.at(4) ? '[1, 2, 9]' : '[1, 2]';
  const cRefs = c.at(6) ? [{ to: 'X' }, { to: 'S' }, { to: 'F' }] : c.at(3) ? [{ to: 'X' }, { to: 'Y' }, { to: 'F' }] : [{ to: 'X' }, { to: 'Y' }];
  const objs: MemObject[] = [
    { id: 'A', x: 600, y: 330, type: 'list (a)', value: '[•, •]', w: 170, refs: [{ to: 'X' }, { to: 'Y' }], tone: c.during(0, 0) ? 'accent' : undefined },
    { id: 'X', x: 870, y: 330, type: 'list', value: xVal, w: 200, tone: c.during(4, 5) ? 'accent' : undefined },
    { id: 'Y', x: 870, y: 480, type: 'list', value: '[3]', w: 140 },
  ];
  if (hasC)
    objs.push({ id: 'C', x: 600, y: 580, type: 'list (c)', value: c.at(3) ? '[•, •, •]' : '[•, •]', w: 190, refs: cRefs, tone: c.during(1, 3) || c.during(6, 6) ? 'info' : undefined });
  if (c.at(3)) objs.push({ id: 'F', x: 870, y: 680, type: 'list', value: '[4]', w: 140, tone: c.during(3, 3) ? 'info' : undefined });
  if (c.at(6)) objs.push({ id: 'S', x: 870, y: 580, type: 'list', value: '[7]', w: 140, tone: c.during(6, 6) ? 'info' : undefined });
  const vars: MemVar[] = [{ name: 'a', ref: 'A' }];
  if (hasC) vars.push({ name: 'c', ref: 'C', tone: c.during(1, 1) ? 'info' : undefined });
  return (
    <>
      <SceneTitle sub="a new container, filled with the same references">Shallow copy: one level deep</SceneTitle>
      <CodeBlock x={60} y={140} w={380} size="xs" lineH={34} code={CODE} highlight={c.pick({ 0: [1], 1: [2], 3: [3], 4: [4], 6: [5], 7: [6], 8: [] })} focus={c.during(0, 7)} />
      <Memory top={440} frameW={200} heapLabel={false} frames={[{ id: 'g', name: 'globals', vars }]} objects={objs} />
      <Label x={600} y={455} size="xs" tone="info" show={c.during(2, 2)} wrap={260}>
        new outer list; its slots copy a’s references
      </Label>
      <Label x={500} y={720} size="sm" mono tone="muted" show={c.at(7)}>
        a → [[1, 2, 9], [3]]
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Shallow copy: one level deep',
  steps: [
    { caption: '`a = [[1, 2], [3]]` is really **three** list objects: an outer list whose two slots refer to two inner lists.' },
    { caption: '`c = a.copy()` makes a **new outer list** and binds `c` to it. So `c is a` is `False`.' },
    {
      caption: 'But look at what goes into the new list’s slots: **copies of a’s references**, not copies of the inner lists. `c[0] is a[0]` is `True`. That is all a shallow copy does: one new container, with the same items.',
      duration: 10500,
    },
    { caption: '`c.append([4])` changes `c`’s own outer list. `a`’s outer list is a different object, so `a` still has two items.' },
    {
      caption: 'Now `c[0].append(9)`. Is `a` affected?',
      checkpoint: {
        prompt: 'After `c[0].append(9)`, what is `a[0]`?',
        options: ['`[1, 2]`: c is a copy', '`[1, 2, 9]`: c[0] and a[0] are the same list'],
        answer: 1,
        explanation: 'The shallow copy only duplicated the outer list. Both outer lists refer to the same inner list, so mutating it through `c` shows up in `a`.',
      },
    },
    { caption: '`a[0]` is `[1, 2, 9]`. `c[0]` follows the shared reference into the **one** inner list and mutates it, and `a` sees the change.' },
    { caption: '`c[1] = [7]` is different: it **rebinds a slot** in `c`’s own outer list to a new object. `a[1]` still refers to `[3]`. Replacing items is independent; mutating shared items is not.' },
    { caption: 'So `print(a)` shows `[[1, 2, 9], [3]]`. To predict any shallow-copy result, ask the same question as always: is this line changing the **container**, or **an object inside it**?' },
    {
      caption: 'A shallow copy is exactly right when the items are immutable, as in a list of ints or strings, or when you only add, remove or replace items. It falls short when you plan to mutate the items themselves.',
      duration: 9000,
    },
  ],
  Scene,
});
