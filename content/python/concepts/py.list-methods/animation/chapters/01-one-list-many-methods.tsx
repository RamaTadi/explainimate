'use client';
import { Box, Cells, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

interface Item {
  k: string;
  v: string;
}

interface Frame {
  call: string;
  items: Item[];
  hl: Record<number, Tone>;
  ret?: string;
  note?: string;
  noteTone?: Tone;
}

const it = (k: string, v: string): Item => ({ k, v });
const ONE = it('a1', '1');
const TWO = it('a2', '2');
const THREE = it('a3', '3');
const FOUR = it('a4', '4');
const FIVE = it('a5', '5');
const ZERO = it('a0', '0');

const FRAMES: Record<number, Frame> = {
  0: { call: 'a = [1, 2]', items: [ONE, TWO], hl: {} },
  1: { call: 'a.append(3)', items: [ONE, TWO, THREE], hl: { 2: 'accent' }, note: 'append adds ONE item at the end' },
  2: { call: 'a.append([4, 5])', items: [ONE, TWO, THREE], hl: {} },
  3: { call: 'a.append([4, 5])', items: [ONE, TWO, THREE, it('nest', '[4, 5]')], hl: { 3: 'danger' }, note: 'ONE new item, which is itself a list: len(a) is 4', noteTone: 'danger' },
  4: { call: 'a.extend([4, 5])', items: [ONE, TWO, THREE, FOUR, FIVE], hl: { 3: 'success', 4: 'success' }, note: 'extend adds EACH item of the other list', noteTone: 'success' },
  5: { call: 'a.insert(0, 0)', items: [ZERO, ONE, TWO, THREE, FOUR, FIVE], hl: { 0: 'accent' }, note: 'everything after index 0 shifts one slot right' },
  6: { call: 'a.remove(3)', items: [ZERO, ONE, TWO, FOUR, FIVE], hl: {}, note: 'remove searches by VALUE; later items shift left' },
  7: { call: 'x = a.pop()', items: [ZERO, ONE, TWO, FOUR], hl: {}, ret: '5', note: 'pop removes by INDEX (last by default) and returns the item' },
  8: { call: 'del a[0]', items: [ONE, TWO, FOUR], hl: {}, note: 'del deletes by index (or slice) and returns nothing' },
  9: { call: 'a = a.append(9)', items: [], hl: {}, ret: 'a is None', note: 'methods change the list and return None', noteTone: 'danger' },
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(FRAMES);
  const table = c.at(10);
  const w = f.items.length;
  const cell = 110;
  const gap = 10;
  const x = 500 - (w * (cell + gap) - gap) / 2;
  return (
    <>
      <SceneTitle sub="every method changes the same list in place">List methods</SceneTitle>
      <Label x={500} y={190} size="lg" mono weight={620} tone="accent" show={!table}>
        {f.call}
      </Label>
      <Cells values={f.items.map((i) => i.v)} keys={f.items.map((i) => i.k)} x={x} y={340} cell={cell} gap={gap} highlight={f.hl} show={!table && w > 0} />
      <Box x={500} y={340} w={300} h={100} mono label="None" tone="danger" fill="soft" show={c.during(9, 9)} />
      <Box x={500} y={480} w={260} h={64} mono labelSize="sm" label={`returned: ${f.ret ?? ''}`} tone="success" fill="soft" show={!!f.ret && c.during(7, 7)} />
      <Label x={500} y={480} size="md" mono weight={620} tone="danger" show={c.during(9, 9)}>
        {f.ret ?? ''}
      </Label>
      <Label x={500} y={580} size="sm" weight={620} tone={f.noteTone ?? 'muted'} wrap={880} show={!table && !!f.note}>
        {f.note ?? ''}
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={880} show={c.during(5, 6)}>
        shifting moves every later item: slow at the front of a long list
      </Label>

      <Table
        columns={['method', 'does', 'returns']}
        rows={[
          ['append(x)', 'add x as one item', 'None'],
          ['extend(xs)', 'add each item of xs', 'None'],
          ['insert(i, x)', 'put x at index i', 'None'],
          ['remove(x)', 'delete first x, by value', 'None'],
          ['pop(i)', 'delete by index', 'the item'],
          ['del a[i]', 'delete by index / slice', '—'],
        ]}
        x={80}
        y={180}
        colW={[230, 420, 190]}
        rowH={64}
        show={table}
      />
    </>
  );
}

export default defineChapter({
  title: 'One list, five methods',
  steps: [
    { caption: 'One list, `a = [1, 2]`, and a handful of methods that change it **in place**. Watch the slots.' },
    { caption: '`a.append(3)` adds **one** item at the end. The list grows by one slot.' },
    {
      caption: 'Now `a.append([4, 5])`, appending a list.',
      checkpoint: {
        prompt: 'a is [1, 2, 3]. After a.append([4, 5]), what is len(a)?',
        options: ['5', '4', '3'],
        answer: 1,
        explanation: 'append always adds exactly one item. Here that item is the list [4, 5], so a becomes [1, 2, 3, [4, 5]] with 4 items.',
      },
    },
    { caption: '`append` adds exactly **one** item, whatever it is. Here that item is a whole list, so `a` becomes `[1, 2, 3, [4, 5]]`: four items, the last one nested. A common bug.', duration: 7500 },
    { caption: 'What was wanted is **`extend`**: it takes **each item** of the other list and adds them one by one. Starting again from `[1, 2, 3]`, `a.extend([4, 5])` gives `[1, 2, 3, 4, 5]`.', duration: 7500 },
    { caption: '`a.insert(0, 0)` puts 0 at index 0. Every item from there on **shifts one slot right** to make room.' },
    { caption: '`a.remove(3)` deletes by **value**: it searches for the first item equal to 3 and takes it out. The items behind the gap shift left. If there is no 3, it raises a `ValueError`.', duration: 7500 },
    { caption: '`x = a.pop()` deletes by **index**, the last one by default, and **hands the item back**: `x` is 5. `pop(0)` would take the first item.' },
    { caption: '`del a[0]` also deletes by index, but it is a statement, not a method, and it returns nothing. `del a[1:3]` can delete a whole slice.' },
    { caption: 'The trap: these methods change the list and return `None`, "no value". So `a = a.append(9)` throws your list away and leaves `a` as `None`. Write `a.append(9)` on its own line.', duration: 8000 },
    { caption: 'The summary. Working at the **end** (`append`, `pop()`) touches one slot; working at the **front** shifts every item behind it, so it is slower on long lists.' },
  ],
  Scene,
});
