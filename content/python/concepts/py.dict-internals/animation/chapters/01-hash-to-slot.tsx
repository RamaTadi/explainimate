'use client';
import { Cells, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const X = 72;
const CELL = 100;
const GAP = 8;

function Scene() {
  const c = useLessonClock();
  const summary = c.at(10);
  const slot = c.pick({ 2: 2, 3: 5, 4: 5, 5: 2, 6: 3, 7: 2, 8: 3 }) as number;
  const values = Array.from({ length: 8 }, (_, i) => (i === 2 && c.at(2) ? 'ann' : i === 5 && c.at(3) ? 'bob' : i === 3 && c.at(6) ? 'cat' : null));
  const op = c.pick({ 0: '', 2: "d['ann'] = 31", 3: "d['bob'] = 25", 4: "d['bob']", 5: "d['cat'] = 7", 7: "d['cat']", 9: 'd[[1, 2]] = 0' });
  const calc = c.pick({
    0: '',
    2: "hash('ann') = 10   →   10 mod 8 = slot 2",
    3: "hash('bob') = 13   →   13 mod 8 = slot 5",
    4: "hash('bob') = 13   →   slot 5: found at once",
    5: "hash('cat') = 26   →   26 mod 8 = slot 2, taken!",
    6: 'try another slot by a fixed rule: the next one is free',
    7: "hash('cat') → slot 2 holds 'ann'. 'ann' == 'cat'? No",
    8: "next slot 3 holds 'cat'. 'cat' == 'cat'? Yes: found",
  });
  const hl = c.at(9) ? {} : c.at(2) && slot !== undefined ? { [slot]: c.during(5, 5) || c.during(7, 7) ? ('danger' as const) : ('accent' as const) } : {};
  return (
    <>
      <SceneTitle sub="how a dict finds a key without searching">From key to slot</SceneTitle>
      {!summary && (
        <>
          <Label x={500} y={215} size="lg" mono weight={650} tone="accent" show={op !== ''}>
            {op}
          </Label>
          <Label x={500} y={290} size="sm" mono tone="muted" wrap={900} show={calc !== '' && !c.at(9)}>
            {calc}
          </Label>
          <Cells values={values} keys={[0, 1, 2, 3, 4, 5, 6, 7]} x={X} y={470} cell={CELL} gap={GAP} highlight={hl} label="the dict's table: 8 slots" show={c.at(1)} />
          <Pointer x={cellX(X, slot ?? 0, CELL, GAP)} y={408} dir="down" label={`slot ${slot ?? 0}`} tone={c.during(5, 5) || c.during(7, 7) ? 'danger' : 'accent'} length={40} show={c.during(2, 8)} />
          <Label x={500} y={640} size="xs" tone="faint" show={c.at(2) && !c.at(9)}>
            hash numbers here are illustrative
          </Label>
          <Label x={500} y={600} size="md" mono weight={650} tone="danger" show={c.at(9)}>
            TypeError: unhashable type: 'list'
          </Label>
          <Label x={500} y={660} size="sm" tone="muted" wrap={860} show={c.at(9)}>
            a list can change, so its hash could change and the dict would look in the wrong slot
          </Label>
          <Label x={500} y={665} size="sm" tone="success" wrap={860} show={c.at(4) && !c.at(5)}>
            no searching: the cost does not grow with the size of the dict
          </Label>
        </>
      )}
      {summary && (
        <>
          <Label x={500} y={250} size="lg" weight={650} tone="ink">
            A dict is a hash table
          </Label>
          <Label x={500} y={350} size="md" tone="accent" wrap={820}>
            hash(key) picks the slot, so lookups take constant time on average
          </Label>
          <Label x={500} y={450} size="sm" tone="muted" wrap={780}>
            collisions try another slot and confirm with ==. The table grows before it gets crowded. Keys must be hashable.
          </Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'From key to slot',
  steps: [
    { caption: 'A dict finds a value from its key almost instantly, however many keys it holds. It does this with a **hash table**. Let us build one.' },
    { caption: 'Inside, the dict keeps a table of numbered **slots**. This one has 8, all empty.' },
    { caption: '`d[\'ann\'] = 31`: Python calls `hash(\'ann\')`, which turns the key into a number. Dividing by the table size and taking the remainder picks **slot 2**, and the key goes there.', duration: 9500 },
    { caption: '`d[\'bob\'] = 25` does the same calculation for `\'bob\'` and lands on **slot 5**.' },
    { caption: '`d[\'bob\']` repeats the calculation, lands on slot 5 and finds the key at once. There is no searching, so lookup takes **constant time** on average.', duration: 9000 },
    {
      caption: '`d[\'cat\'] = 7`: the calculation also gives slot 2, but `\'ann\'` is already there. This is a **collision**.',
      checkpoint: {
        prompt: 'Slot 2 is taken by another key. What does the dict do?',
        options: ['Overwrites `\'ann\'`', 'Tries another slot by a fixed rule'],
        answer: 1,
        explanation: 'A dict never throws a key away on a collision. It follows a fixed rule to try other slots until it finds a free one.',
      },
    },
    { caption: 'The dict follows a fixed rule to try another slot. Here the next one, slot 3, is free, so `\'cat\'` goes there.', duration: 8000 },
    { caption: 'Looking up `d[\'cat\']`: the calculation lands on slot 2, which holds `\'ann\'`. The dict checks with `==` whether it is the key it wants. It is not.', duration: 9000 },
    { caption: 'So it follows the same rule to slot 3, where `==` says yes: found. Collisions cost a few extra steps, and the dict grows its table before it gets crowded to keep them rare.', duration: 9500 },
    { caption: 'Why can a list not be a key? A key is filed under its hash once. A list can change, so its hash could change, and the dict would look in the wrong slot. Keys must be **hashable**: in practice, immutable.', duration: 10000 },
    { caption: 'Remember: a dict is a **hash table**. `hash(key)` picks the slot, so lookups are O(1) on average. Collisions try other slots and use `==`; keys must be hashable.', duration: 9500 },
  ],
  Scene,
});
