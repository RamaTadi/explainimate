'use client';
import { Arrow, Box, Cells, Label, Pointer, SceneTitle, Table, cellX, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const SX = 160;
const SY = 560;
const CELL = 76;
const GAP = 8;

interface Frame {
  input: string;
  out: string;
  spots: (string | null)[];
  hl: Record<number, Tone>;
  ptr?: number;
  ptrLabel?: string;
  ptrTone?: Tone;
  note: string;
  noteTone?: Tone;
  inTone?: Tone;
}

const EMPTY: (string | null)[] = [null, null, null, null, null, null, null, null];
const withAt = (i: number, v: string) => EMPTY.map((x, j) => (j === i ? v : x));

const FRAMES: Record<number, Frame> = {
  0: { input: '(1, 2)', out: '5', spots: withAt(5, '"A"'), hl: { 5: 'success' }, ptr: 5, ptrLabel: 'store', note: 'store: hash the key, file the entry at that spot' },
  1: { input: '(1, 2)', out: '5', spots: withAt(5, '"A"'), hl: { 5: 'success' }, ptr: 5, ptrLabel: 'found', ptrTone: 'success', note: 'look up: hash again, same number, same spot', noteTone: 'success' },
  2: { input: '[1, 2]', out: '5', spots: withAt(5, '"B"'), hl: { 5: 'warning' }, ptr: 5, ptrLabel: 'store', ptrTone: 'warning', note: 'imagine a list key were allowed…', noteTone: 'warning', inTone: 'warning' },
  3: { input: '[1, 2, 3]', out: '?', spots: withAt(5, '"B"'), hl: { 5: 'warning' }, note: 'key.append(3): the list now holds different values', noteTone: 'warning', inTone: 'accent' },
  4: { input: '[1, 2, 3]', out: '2', spots: withAt(5, '"B"'), hl: { 2: 'danger', 5: 'faint' }, ptr: 2, ptrLabel: 'empty', ptrTone: 'danger', note: 'new value → new hash → wrong spot: the entry is lost', noteTone: 'danger', inTone: 'danger' },
  5: { input: '[1, 2]', out: 'TypeError', spots: EMPTY, hl: {}, note: "so Python refuses: unhashable type: 'list'", noteTone: 'danger', inTone: 'danger' },
  6: { input: '([1], 2)', out: 'TypeError', spots: EMPTY, hl: {}, note: 'a tuple is only hashable if everything inside is', noteTone: 'danger', inTone: 'danger' },
  7: { input: 'tuple([1, 2])', out: '5', spots: withAt(5, '"B"'), hl: { 5: 'success' }, ptr: 5, ptrLabel: 'store', ptrTone: 'success', note: 'fix: convert to an unchangeable value first', noteTone: 'success', inTone: 'success' },
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(FRAMES);
  const main = !c.at(8);
  const outTone: Tone = f.out === 'TypeError' ? 'danger' : c.during(4, 4) ? 'danger' : 'accent';
  return (
    <>
      <SceneTitle sub="a key must always hash to the same spot">Hashable keys</SceneTitle>

      <Box x={170} y={300} w={240} h={90} mono label={f.input} tag="key" tone={f.inTone ?? 'ink'} fill="soft" show={main} />
      <Arrow from={[290, 300]} to={[390, 300]} show={main} />
      <Box x={500} y={300} w={200} h={120} label="hash()" mono tone="accent" glow={c.during(4, 4)} show={main} />
      <Arrow from={[600, 300]} to={[700, 300]} show={main} />
      <Box x={810} y={300} w={200} h={90} mono label={f.out} tag="number" tone={outTone} fill="soft" show={main} />
      <Label x={810} y={385} size="xs" tone="faint" show={main}>
        (numbers illustrative)
      </Label>

      <Label x={500} y={440} size="sm" weight={620} tone={f.noteTone ?? 'muted'} wrap={880} show={main}>
        {f.note}
      </Label>
      <Cells values={f.spots} x={SX} y={SY} cell={CELL} gap={GAP} highlight={f.hl} label="the dict's spots" show={main} />
      <Pointer x={cellX(SX, f.ptr ?? 0, CELL, GAP)} y={SY + CELL / 2 + 34} label={f.ptrLabel} tone={f.ptrTone ?? 'accent'} show={main && f.ptr !== undefined} />

      <Table
        columns={['hashable (can be a key)', 'not hashable']}
        rows={[
          ['int, float, str, bool, None', 'list'],
          ['tuple of hashable items', 'dict'],
          ['frozenset', 'set'],
        ]}
        x={110}
        y={200}
        colW={[440, 340]}
        rowH={68}
        show={c.at(8)}
      />
      <Label x={500} y={520} size="md" weight={620} tone="accent" wrap={860} show={c.at(8)}>
        hashable = its hash never changes while it exists
      </Label>
      <Label x={500} y={590} size="sm" tone="muted" wrap={860} show={c.at(8)}>
        set items follow the same rule as dict keys
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The hash machine',
  steps: [
    { caption: 'A dict does not search its keys one by one. To store `spots[(1, 2)] = "A"`, it runs the key through `hash()` to get a number, and that number picks the spot where the entry is filed.' },
    { caption: 'To look the key up later, the dict hashes it **again**. The same value gives the same number, so it goes straight to the same spot and finds the entry.' },
    { caption: 'Now imagine lists were allowed as keys. `[1, 2]` hashes to a number and its entry is filed in that spot.' },
    {
      caption: 'Then the program runs `key.append(3)`. The list now holds different values.',
      checkpoint: {
        prompt: 'Later we look up the changed key. Where does the dict search?',
        options: ['The original spot, where the entry is', 'A different spot, because the new value hashes differently', 'Every spot, one by one'],
        answer: 1,
        explanation: 'The hash is computed from the current value. A changed value gives a different number, which points at a different spot.',
      },
    },
    { caption: 'The changed list hashes to a **different** number, so the lookup goes to the wrong spot, finds it empty, and the entry is **lost**, though it still sits in the old spot.', duration: 8000 },
    { caption: 'Python prevents this by refusing to hash its built-in containers that can change, such as lists: `spots[[1, 2]] = "B"` raises `TypeError: unhashable type: \'list\'`.' },
    { caption: 'A tuple is only hashable if everything inside it is. `([1], 2)` holds a list, so it is rejected too.' },
    { caption: 'The fix: convert to an unchangeable value before using it as a key, such as `tuple(my_list)` or `frozenset(my_set)`.' },
    { caption: '**Hashable** means the value has a hash that never changes while it exists. Immutable values like numbers, strings and tuples of hashable items qualify; lists, dicts and sets do not. Set items follow the same rule.', duration: 8500 },
  ],
  Scene,
});
