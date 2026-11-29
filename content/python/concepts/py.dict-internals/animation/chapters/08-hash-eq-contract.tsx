'use client';
import { BarChart, Box, Callout, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

const TRUE_KEY = "d = {1: 'a', 1.0: 'b', True: 'c'}\nprint(d)";
const POINT = "class Point:\n    def __init__(self, x, y):\n        self.x, self.y = x, y\n    def __eq__(self, other):\n        return (self.x, self.y) == (other.x, other.y)\n\nPoint.__hash__        # None\n{Point(1, 2): 'a'}    # TypeError: unhashable type";
const KEY = "class Key:\n    def __init__(self, v): self.v = v\n    def __eq__(self, o): return self.v == o.v\n    def __hash__(self): return hash(self.v)\n\nk = Key(1)\nd = {k: 'found'}\nk.v = 2                # mutate a key that is in a dict\nk in d, Key(1) in d";
const FROZEN = 'from dataclasses import dataclass\n\n@dataclass(frozen=True)\nclass Point:\n    x: int\n    y: int\n\n{Point(1, 2): \'a\'}[Point(1, 2)]   # \'a\'';
const NAN = "nan = float('nan')\nd = {nan: 1}\nnan == nan            # False\nnan in d              # True: same object\nfloat('nan') in d     # False: new object";

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="a == b  ⇒  hash(a) == hash(b)">The __hash__ / __eq__ contract</SceneTitle>

      {/* 0: the two questions a lookup asks */}
      <Box x={280} y={260} w={400} h={110} label="hash(key)" sub="which slots to probe" tone="accent" show={c.during(0, 0)} />
      <Box x={720} y={260} w={400} h={110} label="stored == key" sub="is this entry mine?" tone="info" show={c.during(0, 0)} delay={0.15} />
      <Label x={500} y={440} size="xl" mono tone="accent" show={c.during(0, 0)} delay={0.3}>
        a == b ⇒ hash(a) == hash(b)
      </Label>
      <Label x={500} y={520} size="sm" tone="muted" show={c.during(0, 0)} delay={0.4}>
        Not the converse: unequal keys may share a hash (that is just a collision).
      </Label>

      {/* 1: 1, 1.0, True */}
      <CodeBlock x={60} y={170} w={880} code={c.at(2) ? `${TRUE_KEY}   # {1: 'c'}` : TRUE_KEY} highlight={c.at(2) ? [2] : []} show={c.during(1, 2)} />
      <Label x={500} y={360} size="sm" mono tone="muted" show={c.during(2, 2)}>
        1 == 1.0 == True,  hash(1) == hash(1.0) == hash(True) == 1
      </Label>
      <Callout at={[500, 490]} width={760} show={c.during(2, 2)} tone="accent" text="One key. The first key object (the int 1) stays in its entry; each later pair just overwrites the value." />

      {/* 3: __eq__ without __hash__ */}
      <CodeBlock x={60} y={170} w={880} code={POINT} highlight={[4, 8]} show={c.during(3, 3)} />
      <Callout at={[500, 620]} width={760} show={c.during(3, 3)} tone="warning" text="Defining __eq__ alone sets __hash__ = None. The inherited identity hash would break the contract, so Python makes the class unhashable instead." />

      {/* 4–6: mutable key */}
      <CodeBlock x={60} y={170} w={880} code={KEY} highlight={c.at(5) ? [8, 9] : [4, 8]} show={c.during(4, 5)} />
      <Label x={500} y={650} size="lg" mono tone="danger" show={c.during(5, 5)}>
        (False, False)
      </Label>
      <Table x={60} y={190} rowH={50} colW={[80, 150, 200, 160]} columns={['entry', 'hash', 'key', 'value']} rows={[['0', '1', 'k  (v is now 2)', "'found'"]]} highlightCols={{ 1: 'warning' }} show={c.during(6, 6)} label="the entry still stores hash(1)" />
      <Box x={500} y={400} w={880} h={100} label="k in d → hash(k) = 2" sub="probes the slot path for 2 — never reaches entry 0" labelSize="sm" tone="danger" show={c.during(6, 6)} delay={0.15} />
      <Box x={500} y={540} w={880} h={100} label="Key(1) in d → hash 1 matches entry 0" sub="then Key(1) == k → 1 == 2 → False" labelSize="sm" tone="danger" show={c.during(6, 6)} delay={0.3} />
      <Label x={500} y={660} size="sm" tone="muted" show={c.during(6, 6)}>
        The entry is orphaned: only iteration can still reach it.
      </Label>

      {/* 7: the fix */}
      <CodeBlock x={60} y={170} w={880} code={FROZEN} highlight={[3]} highlightTone="success" show={c.during(7, 7)} />
      <Callout at={[500, 620]} width={760} show={c.during(7, 7)} tone="success" text="Hash only immutable state. frozen=True generates __eq__ and __hash__ from the fields and forbids mutation. Tuples are hashable only if their items are." />

      {/* 8: a bad hash */}
      <BarChart
        x={160}
        y={230}
        w={680}
        h={330}
        yLabel="build a dict of n keys (ms, CPython 3.12, one machine)"
        format={(v) => (v < 1 ? v.toFixed(1) : String(Math.round(v)))}
        bars={[
          { label: 'default, 4k', value: 0.2, tone: 'success' },
          { label: 'const, 1k', value: 17, tone: 'danger' },
          { label: 'const, 2k', value: 68, tone: 'danger' },
          { label: 'const, 4k', value: 267, tone: 'danger' },
        ]}
        show={c.during(8, 8)}
      />
      <Label x={500} y={660} size="sm" tone="muted" show={c.during(8, 8)}>
        2× the keys → 4× the time: every insert probes past all previous keys
      </Label>

      {/* 9: identity shortcut */}
      <CodeBlock x={60} y={170} w={880} code={NAN} highlight={[4]} show={c.during(9, 9)} />
      <Callout at={[500, 510]} width={760} show={c.during(9, 9)} text="The lookup checks identity before ==, so the very same NaN object is found even though nan != nan. A different NaN object is not." />

      {/* 10: interview answer */}
      <Box x={500} y={400} w={880} h={330} tone="accent" fill="soft" glow show={c.at(10)} />
      <Label x={500} y={400} size="md" wrap={800} show={c.at(10)} delay={0.2}>
        “A dict is an open-addressing hash table: a sparse indices array over a dense, insertion-ordered entries array. It probes with perturbed 5i+1, leaves DUMMY tombstones on delete and resizes at 2/3 load. So: average O(1), ordered since 3.7, and keys need a stable __hash__ consistent with __eq__.”
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The __hash__ / __eq__ contract',
  steps: [
    {
      caption: 'Every lookup asks two questions: `hash` decides **which slots** to probe, and `==` decides whether an entry is **the** key. They only work together if equal objects have equal hashes: **a == b ⇒ hash(a) == hash(b)**.',
      notes: 'Data model, object.__hash__: “The only required property is that objects which compare equal have the same hash value.” A key’s hash must also not change while it is in a dict or set.',
    },
    {
      caption: 'A classic test of the contract: a dict literal with three keys that look different — an int, a float and a bool.',
    },
    {
      caption: '`1`, `1.0` and `True` are equal **and** hash to 1, so they are one key. The dict keeps the **first key object** and the **last value**: `{1: \'c\'}`.',
      duration: 7500,
      checkpoint: {
        prompt: "What does `print({1: 'a', 1.0: 'b', True: 'c'})` show?",
        options: ["{1: 'a', 1.0: 'b', True: 'c'}", "{1: 'c'}", "{True: 'c'}"],
        answer: 1,
        explanation: '1 == 1.0 == True and all three hash to 1, so they are the same key. The first key object inserted (1) is kept; each later pair overwrites the value, so the last value wins.',
      },
      notes: 'Verified on CPython 3.12.3. Numeric types are designed so that equal numbers hash equal across int, float, Fraction and Decimal.',
    },
    {
      caption: 'Define `__eq__` without `__hash__` and Python sets `__hash__` to **None**: instances become unhashable. The default identity hash would say two equal points are different keys, so Python refuses instead.',
      notes: 'Verified: Point.__hash__ is None; {Point(1, 2): "a"} raises TypeError: unhashable type: \'Point\'. Lists, dicts and sets are unhashable for the same reason: they are mutable and compare by value.',
    },
    {
      caption: 'Now break the second half of the contract. `Key` hashes a **mutable** field. We store `k` in a dict, then change `k.v` from 1 to 2.',
    },
    {
      caption: 'Both lookups fail: **`(False, False)`**. The key is still in the dict, and neither the object itself nor an equal-looking one can find it.',
      checkpoint: {
        prompt: 'After `k.v = 2`, what is `(k in d, Key(1) in d)`?',
        options: ['(True, True)', '(True, False)', '(False, True)', '(False, False)'],
        answer: 3,
        explanation: 'k now hashes to 2 and probes the wrong slots. Key(1) probes the right slots and matches the stored hash 1, but Key(1) == k compares 1 with 2 and fails.',
      },
      notes: 'Verified on CPython 3.12.3. Because the identity check happens only at a slot the probe actually visits, `k` is not found even though the stored key is the very same object.',
    },
    {
      caption: 'Why: the entry still stores **hash 1**. `k` now hashes to 2, so it probes a different path. `Key(1)` follows the right path and matches the stored hash — then `==` compares 1 with 2. The entry is **orphaned**.',
    },
    {
      caption: 'The fix: hash only **immutable** state. `@dataclass(frozen=True)` generates matching `__eq__` and `__hash__` and forbids assignment. A tuple is hashable only if everything inside it is.',
    },
    {
      caption: 'A hash can be legal and still terrible. If `__hash__` returns a constant, every key collides: each insert probes past all earlier keys, so building the dict is **O(n²)**. Doubling n quadruples the time.',
      notes: 'Measured on CPython 3.12.3, one machine, best of 3: 4000 objects with the default hash ≈ 0.2 ms; a class with __hash__ returning 42 and identity __eq__: 1000 → 17 ms, 2000 → 68 ms, 4000 → 267 ms. Illustrative; absolute times vary. This is the attack that str hash randomization (chapter 2) defends against.',
    },
    {
      caption: 'One more consequence of the lookup order: **identity is checked before `==`**. A NaN is not equal to itself, yet the same NaN object is found. A fresh `float(\'nan\')` is not.',
      notes: 'Verified on CPython 3.12.3. Since 3.10, hash(float("nan")) depends on the object identity, so different NaN objects usually land in different slots too.',
    },
    {
      caption: 'The interview answer: a dict is an open-addressing hash table with sparse indices over dense, ordered entries; perturbed probing; tombstones on delete; resize at 2/3. Average O(1), ordered since 3.7, and keys need a stable hash that agrees with `==`.',
      duration: 11000,
    },
  ],
  Scene,
});
