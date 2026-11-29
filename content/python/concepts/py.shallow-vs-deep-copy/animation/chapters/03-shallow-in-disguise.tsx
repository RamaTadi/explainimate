'use client';
import { Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const ROWS = [
  ['list', 'a.copy()   a[:]   list(a)   [*a]'],
  ['list', '[x for x in a]   copy.copy(a)'],
  ['dict', 'd.copy()   dict(d)   {**d}   copy.copy(d)'],
  ['set', 's.copy()   set(s)   copy.copy(s)'],
  ['object', 'copy.copy(obj)  (copies obj.__dict__)'],
];

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="every built-in copy you already use is shallow">Shallow copies in disguise</SceneTitle>
      <Table
        x={60}
        y={150}
        colW={[140, 740]}
        rowH={60}
        columns={['type', 'all of these are SHALLOW']}
        rows={ROWS}
        highlightRows={c.pick({ 0: {}, 1: { 0: 'accent' as const, 1: 'accent' as const }, 2: { 2: 'accent' as const }, 3: { 4: 'accent' as const }, 5: {} }) as Record<number, 'accent'>}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={c.during(1, 1)}>
        Slicing feels like it should give an independent list. It gives a new outer list with the same items.
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={c.during(2, 2)}>
        {'cfg2 = {**cfg}; cfg2["db"]["host"] = "x"  → changes cfg["db"] too'}
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={c.during(3, 3)}>
        p2 = copy.copy(p): a new instance, but p2.tags is p.tags.
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={c.at(5)}>
        copy.copy and copy.deepcopy return the same object for immutable atoms like ints, strings and all-immutable tuples: sharing them is harmless.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Shallow copies in disguise',
  steps: [
    { caption: 'There are many ways to copy a container, and **every one of them is shallow**. Each builds a new container and fills it with the same references.' },
    { caption: 'For lists: `a.copy()`, the slice `a[:]`, `list(a)`, unpacking `[*a]`, a comprehension and `copy.copy(a)`. Slicing is the one people most often believe is a full copy.' },
    {
      caption: 'Dicts are the same. `d.copy()`, `dict(d)` and `{**d}` copy the key-to-value references. A nested config dict copied this way still shares its inner dicts. This is a common source of “settings leaking between tests”.',
      duration: 10000,
    },
    {
      caption: 'For your own objects, `copy.copy(obj)` creates a new instance and copies the attribute dict, again shallowly. The new object has its own attribute slots, but they refer to the same values.',
      notes: 'Verified on CPython 3.13: for `class P: def __init__(s): s.tags = []`, `copy.copy(p).tags is p.tags` is True. copy.copy uses __copy__ if defined, otherwise the pickle protocol (__reduce_ex__).',
    },
    {
      caption: 'Quick check.',
      checkpoint: {
        prompt: '`rows = [[0], [0]]; r2 = rows[:]; r2[0][0] = 5`. What is `rows`?',
        options: ['`[[0], [0]]`', '`[[5], [0]]`', '`[[5], [5]]`'],
        answer: 1,
        explanation: '`rows[:]` is a shallow copy: `r2[0]` is the same inner list as `rows[0]`, so assigning into it changes what `rows` sees. Only that one inner list changes.',
      },
    },
    {
      caption: '`[[5], [0]]`. One last detail: for immutable objects, copying is a no-op. `copy.copy(5)` and `copy.copy((1, 2))` return the **same** object, because sharing something that can never change is always safe.',
      duration: 9500,
    },
  ],
  Scene,
});
