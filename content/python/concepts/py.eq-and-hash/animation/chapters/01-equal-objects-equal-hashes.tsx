'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const BASE = `class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y`;
const EQ = `
    def __eq__(self, o):
        return (self.x, self.y) == (o.x, o.y)`;
const HASH = `
    def __hash__(self):
        return hash((self.x, self.y))`;

const BX = 70;
const BY = 610;
const EMPTY = [null, null, null, null, null, null, null, null];

function Scene() {
  const c = useLessonClock();
  const code = BASE + (c.at(2) ? EQ : '') + (c.at(5) ? HASH : '') + '\n\np, q = Point(1, 2), Point(1, 2)';
  const highlight = c.pick<number[]>({ 0: [], 2: [4, 5], 4: [], 5: [6, 7], 6: [5, 7] });

  const eqText = c.at(2) ? 'True' : 'False';
  const setText = c.pick({ 0: '2', 3: 'TypeError', 5: '1' });
  const setTone: Tone = c.pick<Tone>({ 0: 'ink', 3: 'danger', 4: 'ink', 5: 'success' });

  // which bucket each point lands in (illustrative)
  const split = c.during(1, 1) || c.during(4, 4);
  const together = c.at(5);
  const buckets = together ? EMPTY.map((v, i) => (i === 3 ? 'p' : v)) : split ? EMPTY.map((v, i) => (i === 1 ? 'p' : i === 6 ? 'q' : v)) : EMPTY;
  const bucketTone: Record<number, Tone> = together ? { 3: 'success' } : split ? { 1: c.at(4) ? 'danger' : 'accent', 6: c.at(4) ? 'danger' : 'accent' } : {};
  const showBuckets = c.during(1, 1) || c.at(4);

  return (
    <>
      <SceneTitle sub="equal objects must have equal hashes">__eq__ and __hash__</SceneTitle>
      <CodeBlock x={30} y={140} w={700} lineH={32} lineNumbers={false} code={code} highlight={highlight} />

      {/* status column */}
      <Label x={870} y={230} size="sm" mono tone="muted">
        p == q
      </Label>
      <Label x={870} y={270} size="md" mono weight={620} tone={c.at(2) ? 'success' : 'ink'}>
        {eqText}
      </Label>
      <Label x={870} y={340} size="sm" mono tone="muted">
        {'len({p, q})'}
      </Label>
      <Label x={870} y={380} size="md" mono weight={620} tone={setTone}>
        {setText}
      </Label>

      {/* unhashable */}
      <Box x={500} y={560} w={760} h={90} tone="danger" fill="soft" show={c.during(3, 3)} />
      <Label x={500} y={560} size="sm" mono tone="danger" show={c.during(3, 3)}>
        {"{p}  →  TypeError: unhashable type: 'Point'"}
      </Label>
      <Label x={500} y={650} size="sm" tone="muted" wrap={760} show={c.during(3, 3)}>
        __eq__ without __hash__: Python removes the old identity hash
      </Label>

      {/* the set's buckets */}
      <Label x={BX} y={BY - 60} size="sm" tone="faint" anchor="start" show={showBuckets}>
        {c.during(4, 4) ? 'if the old identity hash had stayed:' : "a set's buckets: hash(obj) picks one"}
      </Label>
      <Cells values={buckets} x={BX} y={BY} indices={false} highlight={bucketTone} show={showBuckets} />
      <Label x={cellX(BX, 1)} y={BY + 72} size="sm" tone="muted" show={c.during(1, 1)}>
        hash(p)
      </Label>
      <Label x={cellX(BX, 6)} y={BY + 72} size="sm" tone="muted" show={c.during(1, 1)}>
        hash(q)
      </Label>
      <Label x={BX} y={BY + 72} size="sm" weight={620} tone="danger" anchor="start" show={c.during(4, 4)}>
        equal, but in different buckets: never compared, both kept
      </Label>
      <Label x={cellX(BX, 3)} y={BY + 72} size="sm" weight={620} tone="success" anchor="start" show={c.at(5)}>
        same bucket → p == q → q is not added
      </Label>
      <Label x={830} y={BY} size="sm" weight={620} tone="accent" wrap={260} show={c.at(6)}>
        a == b must mean hash(a) == hash(b)
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Equal objects, equal hashes',
  steps: [
    { caption: 'Two points with the same x and y. By default an object is equal only to **itself**, so `p == q` is `False` and a set keeps both.' },
    { caption: 'A **set** stores items in **buckets**, slots in its internal table. The item\'s **hash**, a number, picks the bucket. By default the hash comes from the object\'s identity, so p and q land apart.', duration: 9000 },
    { caption: 'We want points with the same x and y to be equal, so we add `__eq__`. Now `p == q` is `True`.' },
    { caption: 'But now `{p}` fails: **unhashable type**. When a class defines `__eq__` without `__hash__`, Python removes the default hash on purpose.', duration: 7500 },
    { caption: 'Why? A set uses `==` only **inside one bucket**. With the old identity hash, equal p and q would land in different buckets, never be compared, and both stay: a silent duplicate.', duration: 9500 },
    {
      caption: 'Add `__hash__` that hashes the **same fields** `__eq__` compares: `hash((self.x, self.y))`. Equal points now get equal hashes and land in the same bucket.',
      duration: 8500,
      checkpoint: {
        prompt: 'With both __eq__ and __hash__ defined, what is len({p, q})?',
        options: ['2: they are different objects', '1: same bucket, and == says they match', 'TypeError: still unhashable'],
        answer: 1,
        explanation: 'Both hash (1, 2), so they land in the same bucket; == confirms the match and the set keeps only one.',
      },
    },
    { caption: 'The rule: if `a == b`, then `hash(a) == hash(b)`. Hash exactly the fields `__eq__` uses, and don\'t change them while the object sits in a set or is a dict key.', duration: 9000 },
  ],
  Scene,
});
