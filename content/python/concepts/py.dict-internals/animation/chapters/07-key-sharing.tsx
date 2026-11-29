'use client';
import { Arrow, Box, Callout, Cells, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = "class Point:\n    def __init__(self, x, y):\n        self.x = x\n        self.y = y\n\na, b = Point(1, 2), Point(3, 4)\nb.z = 5\nc = Point(5, 6)\nc.__dict__[1] = 'one'";

function Scene() {
  const c = useLessonClock();
  const combined = c.during(1, 1);
  const split = c.at(2);
  const hasZ = c.at(5);
  const reveal = c.pick({ 0: 6, 5: 7, 6: 9 });
  const codeHl = c.pick<number[]>({ 0: [3, 4], 1: [6], 2: [], 5: [7], 6: [8, 9], 8: [3, 4] });
  return (
    <>
      <SceneTitle sub="PEP 412 · split tables for instance __dict__">Key-sharing dicts for instances</SceneTitle>

      <CodeBlock x={40} y={150} w={480} code={CODE} reveal={reveal} highlight={codeHl} />

      {/* Combined: every instance owns a full table */}
      <Box x={755} y={250} w={400} h={150} tag="a.__dict__ — own table" show={combined} />
      <Cells x={585} y={265} cell={56} values={["'x'", "'y'"]} label="keys + hashes" indices={false} show={combined} />
      <Cells x={790} y={265} cell={56} values={[1, 2]} label="values" indices={false} show={combined} />
      <Box x={755} y={470} w={400} h={150} tag="b.__dict__ — own table" show={combined} delay={0.15} />
      <Cells x={585} y={485} cell={56} values={["'x'", "'y'"]} label="keys + hashes" indices={false} show={combined} delay={0.15} />
      <Cells x={790} y={485} cell={56} values={[3, 4]} label="values" indices={false} show={combined} delay={0.15} />
      <Label x={755} y={600} size="xs" tone="danger" show={combined}>
        same keys, hashes and indices stored twice
      </Label>

      {/* Split: one shared keys object, per-instance values */}
      <Box x={755} y={235} w={400} h={130} tag="Point’s shared keys (indices, hashes, keys)" tone="accent" glow={c.during(2, 3)} show={split} />
      <Cells x={600} y={245} cell={60} values={hasZ ? ["'x'", "'y'", "'z'"] : ["'x'", "'y'"]} keys={hasZ ? ['x', 'y', 'z'] : ['x', 'y']} highlight={c.during(5, 5) ? { 2: 'accent' } : {}} show={split} />
      <Cells x={580} y={440} cell={56} values={hasZ ? [1, 2, null] : [1, 2]} label="a values" show={split} />
      <Cells x={790} y={440} cell={56} values={hasZ ? [3, 4, 5] : [3, 4]} label="b values" highlight={c.during(5, 5) ? { 2: 'accent' } : {}} show={split} />
      <Arrow from={[640, 395]} to={[680, 305]} tone="muted" trim={[0, 6]} show={split} />
      <Arrow from={[850, 395]} to={[820, 305]} tone="muted" trim={[0, 6]} show={split} />

      <Label x={40} y={610} size="sm" anchor="start" mono tone="accent" show={c.during(4, 4)}>
        10k Point objects: ≈ 0.89 MB
      </Label>
      <Label x={40} y={660} size="sm" anchor="start" mono tone="muted" show={c.during(4, 4)}>
        10k plain dicts:   ≈ 1.92 MB
      </Label>

      <Box x={755} y={620} w={400} h={100} label="c.__dict__: combined" sub="own table with 'x', 'y' and 1" tone="warning" show={c.during(7, 7)} />
      <Callout at={[755, 640]} width={400} show={c.at(8)} tone="success" text="Assign every attribute in __init__. Need no __dict__ at all? __slots__ drops it entirely." />
    </>
  );
}

export default defineChapter({
  title: 'Key-sharing dicts for instances',
  steps: [
    {
      caption: 'Objects keep their attributes in a dict. A program with 100,000 `Point`s would hold 100,000 dicts — all with exactly the same keys, `\'x\'` and `\'y\'`.',
    },
    {
      caption: 'As ordinary (**combined**) dicts, each instance would store its own indices, hashes and keys next to its values. The keys part is identical every time: pure duplication.',
    },
    {
      caption: 'PEP 412 (Python 3.3) introduced **key-sharing** or *split* dicts. The class owns **one** shared keys object — indices, hashes and keys. Each instance stores only an array of **values**.',
      duration: 8000,
      notes: 'The shared keys live on the heap type (ht_cached_keys) and have kind DICT_KEYS_SPLIT. Verified on 3.12.3 with ctypes: a.__dict__ and b.__dict__ point to the same PyDictKeysObject.',
    },
    {
      caption: 'A lookup like `a.x` hashes `\'x\'`, finds its position in the shared keys, and reads that position from `a`’s own values array: `1`. For `b`, the same position gives `3`.',
    },
    {
      caption: 'The savings are real. Ten thousand `Point(1, 2)` objects take about half the memory of ten thousand plain `{\'x\': 1, \'y\': 2}` dicts.',
      notes: 'Measured with tracemalloc on CPython 3.12.3 (x86-64), including the list holding them: 10,000 Point(1, 2) ≈ 885 KB; 10,000 {"x": 1, "y": 2} ≈ 1.92 MB. Illustrative; exact numbers vary by version and build. Since 3.11 the values live with the object and a dict object is only created when __dict__ is actually accessed; 3.13 moved the values inline into the object.',
    },
    {
      caption: 'Add `b.z = 5`. As long as the keys are strings and the table is small, the new key is **appended to the shared keys**. `a` simply has no value for `z`.',
      notes: 'Verified on 3.12.3: after b.z = 5, a.__dict__ and b.__dict__ still share one keys object, now with 3 entries. Since 3.11 each instance’s values array also records its own insertion order, so instances that assign attributes in a different order still share keys and still iterate in their own order (verified).',
    },
    {
      caption: 'Now a third instance `c` gets a key that is **not a string**: `c.__dict__[1] = \'one\'`. Shared keys tables only ever hold str keys.',
    },
    {
      caption: '`c`’s dict is **converted to a combined table** of its own; `a` and `b` keep sharing. A split table also gives up when it grows too large — about 30 keys in 3.12.',
      checkpoint: {
        prompt: 'Shared keys tables only hold str keys. What happens when we store the int key 1 in `c.__dict__`?',
        options: ['The shared keys gain an int key for every instance', 'c’s dict is converted to an ordinary combined dict; a and b keep sharing', 'TypeError: instance dicts only accept str keys'],
        answer: 1,
        explanation: 'CPython “unshares” that one dict: it copies the keys and c’s values into a new combined table. The other instances are unaffected.',
      },
      notes: 'SHARED_KEYS_MAX_SIZE is 30 in 3.12. Verified on 3.12.3: a class whose instances get 30 attributes ends up with a combined (unshared) dict. Deleting an attribute keeps the dict split in 3.12 (verified); older versions handled this differently.',
    },
    {
      caption: 'Practical rule: assign all attributes in `__init__`, so instances agree on their keys. If you need no dynamic attributes at all, `__slots__` removes the `__dict__` entirely.',
    },
  ],
  Scene,
});
