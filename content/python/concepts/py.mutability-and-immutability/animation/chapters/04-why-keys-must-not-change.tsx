'use client';
import { Box, Cells, CodeBlock, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';

const CODE = `class Key:                     # hashable AND mutable
    def __init__(self, v): self.v = v
    def __hash__(self): return hash(self.v)
    def __eq__(self, o): return self.v == o.v

k = Key(1)
d = {k: 'found'}
k.v = 2                        # mutate the key
k in d                         # False!`;

const X0 = 100;
const CELL = 96;

function Scene() {
  const c = useLessonClock();
  const benefits = c.at(7);
  const stored = c.at(1);
  const slots = ['', stored ? (c.at(2) ? 'v=2' : 'v=1') : '', '', '', '', '', '', ''];
  const probe = c.pick({ 0: -1, 3: 2, 4: 1, 6: -1 });
  return (
    <>
      <SceneTitle sub="a hash table files each key by its hash, once">Why dict keys must not change</SceneTitle>
      {!benefits && (
        <>
          <CodeBlock x={60} y={130} w={760} size="xs" lineH={30} code={CODE} highlight={c.pick({ 0: [1, 3, 4], 1: [6, 7], 2: [8], 3: [9], 5: [] })} focus={c.during(0, 4)} />
          <Label x={X0 - 10} y={470} anchor="start" size="xs" tone="faint">
            DICT SLOTS (8, illustrative)
          </Label>
          <Cells x={X0} y={540} cell={CELL} values={slots} indices highlight={c.at(2) && stored ? { 1: c.at(3) ? 'warning' : 'accent' } : stored ? { 1: 'success' } : {}} mono />
          {probe >= 0 && <Pointer x={cellX(X0, probe, CELL)} y={600} dir="up" label={probe === 2 ? 'hash(2) → slot 2: empty' : 'hash(1) → slot 1: v≠1'} tone="danger" />}
          <Label x={700} y={470} size="sm" tone="muted" wrap={260} show={c.during(1, 1)}>
            hash(1) → slot 1
          </Label>
          <Label x={700} y={470} size="sm" tone="accent" wrap={260} show={c.during(2, 2)}>
            the entry stays in slot 1
          </Label>
          <Label x={500} y={720} size="sm" tone="danger" show={c.during(5, 6)} wrap={880}>
            Stranded: still in the dict, but unreachable.
          </Label>
        </>
      )}
      {benefits && (
        <>
          {[
            { t: 'Usable as dict keys and set members', s: 'their hash can never go stale' },
            { t: 'Safe to share', s: 'no defensive copies; aliases cannot surprise you' },
            { t: 'Can be cached and reused', s: 'small ints, interned strings, constants' },
            { t: 'Safe as default arguments', s: 'a shared default that cannot change' },
          ].map((b, i) => (
            <Box key={b.t} x={500} y={200 + i * 120} w={760} h={96} label={b.t} sub={b.s} labelSize="sm" delay={i * 0.12} tone={i === 0 ? 'accent' : 'muted'} />
          ))}
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Why dict keys must not change',
  steps: [
    {
      caption: 'Why are lists unhashable? Let us break the rule on purpose. This `Key` class is **mutable** yet defines `__hash__`, so Python will accept it as a dict key.',
      notes: 'Defining __eq__ without __hash__ sets __hash__ to None (unhashable). This class defines both, deliberately violating the rule that a hash must not change while the object is in a hash table.',
    },
    { caption: '`d = {k: \'found\'}`. The dict hashes the key **once**, at insertion, and files the entry in the slot that hash selects. Call it slot 1.' },
    { caption: '`k.v = 2` mutates the key object. The dict is not told about it, so the entry stays in slot 1, filed under the old hash.' },
    { caption: '`k in d` hashes the key **now**, which is `hash(2)`. That leads to slot 2, which is empty. The dict answers `False`.' },
    {
      caption: 'What about looking it up with an equal key built fresh, `Key(1) in d`?',
      checkpoint: {
        prompt: 'After mutating `k.v = 2`, does `Key(1) in d` find the entry?',
        options: ['Yes, `hash(1)` leads to slot 1', 'No: slot 1 is right, but the stored key is no longer equal to `Key(1)`', 'It raises `KeyError`'],
        answer: 1,
        explanation: '`hash(1)` does reach slot 1, but the dict also checks `==`, and the stored key now has `v == 2`. Both lookups miss.',
      },
    },
    { caption: 'Also `False`. `hash(1)` reaches slot 1, but the dict also checks equality, and the stored key now holds 2. The entry is still inside the dict, yet **no lookup can ever reach it**.' },
    {
      caption: 'This is why mutable built-ins like `list`, `dict` and `set` refuse to be hashed. A key’s hash must stay fixed for as long as it is in a table, and only immutable values guarantee that.',
      notes: 'For how slots and probing really work, see py.dict-internals. Slot numbers here are illustrative; real CPython uses hash & mask plus perturbed probing.',
    },
    { caption: 'Immutability buys you more than hashability. Immutable objects are **safe to share** with no copies. They can be **cached and reused**, as CPython does with small ints and interned strings. They are also safe as default arguments.', duration: 10000 },
  ],
  Scene,
});
