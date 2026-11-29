'use client';
import { Callout, Cells, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const IX = { x: 300, y: 220, cell: 64, gap: 8 };
const TB = { x: 60, y: 330, rowH: 46, colW: [64, 150, 140, 140] as const };
const FREE = ['—', '—', '—'];

function Scene() {
  const c = useLessonClock();
  const arrays = c.at(2);
  const indices = c.pick<(number | null)[]>({
    2: [null, null, null, null, null, null, null, null],
    3: [null, null, null, null, 0, null, null, null],
    4: [null, null, null, null, 0, null, null, 1],
  });
  const filled = c.pick({ 2: 0, 3: 1, 4: 2 });
  const rows = [
    ['0', ...(filled > 0 ? ['100', '100', "'a'"] : FREE)],
    ['1', ...(filled > 1 ? ['7', '7', "'b'"] : FREE)],
    ['2', ...FREE],
    ['3', ...FREE],
    ['4', ...FREE],
  ];
  const slotHl = c.pick<Record<number, Tone>>({ 2: {}, 3: { 4: 'accent' }, 4: { 7: 'accent' }, 5: {}, 6: { 7: 'danger' }, 7: {} });
  const rowHl = c.pick<Record<number, Tone>>({ 2: {}, 3: { 0: 'accent' }, 4: { 1: 'accent' }, 5: {} });
  const eq = c.pick({
    2: ['100 & 7 = 4', '1100100 & 0000111 → 100'],
    4: ['7 & 7 = 7', '0000111 & 0000111 → 111'],
    6: ['15 & 7 = 7', '0001111 & 0000111 → 111'],
  });
  return (
    <>
      <SceneTitle sub="hash(key) & mask picks the first slot">From key to slot: hashing</SceneTitle>

      <CodeBlock
        x={60}
        y={150}
        w={880}
        show={!arrays}
        highlight={c.pick({ 0: [], 1: [3] })}
        code={"hash(100)    # 100\nhash(-1)     # -2  (-1 signals 'error' in C)\nhash('a')    # e.g. 1739626521981354709, new every run"}
      />
      <Callout
        at={[500, 480]}
        width={760}
        show={c.during(1, 1)}
        text="str and bytes hashes use SipHash-1-3 with a random per-process key (see PYTHONHASHSEED), so attackers can’t precompute colliding keys. Small ints hash to themselves."
      />

      <Cells x={IX.x} y={IX.y} cell={IX.cell} gap={IX.gap} values={indices} highlight={slotHl} label="indices (8 slots)" show={arrays} />
      <Label x={IX.x - 20} y={IX.y + IX.cell / 2 + 22} size="xs" tone="faint" anchor="end" show={arrays}>
        slot
      </Label>
      <Table
        x={TB.x}
        y={TB.y}
        rowH={TB.rowH}
        colW={TB.colW}
        columns={['entry', 'hash', 'key', 'value']}
        rows={rows}
        dimRows={[0, 1, 2, 3, 4].filter((r) => r >= filled)}
        highlightRows={rowHl}
        highlightCols={c.during(5, 5) ? { 1: 'accent' } : {}}
        show={arrays}
        label="entries"
      />

      <Label x={780} y={380} size="sm" tone="muted" show={arrays && !c.during(5, 5)}>
        8 slots → mask = 8 − 1 = 7
      </Label>
      <Label x={780} y={440} size="lg" mono tone={c.at(6) && !c.at(7) ? 'danger' : 'accent'} show={arrays && !c.during(5, 5)}>
        {eq[0]}
      </Label>
      <Label x={780} y={495} size="xs" mono tone="faint" show={arrays && !c.during(5, 5)}>
        {eq[1]}
      </Label>
      <Callout
        at={[780, 470]}
        width={360}
        show={c.during(5, 5)}
        text="Each entry keeps its hash. A resize never calls __hash__ again, and a different stored hash rules a key out without calling __eq__."
      />
      <Callout
        at={[780, 620]}
        width={360}
        tone="danger"
        show={c.during(6, 6)}
        text="Slot 7 is taken by key 7. A collision. CPython never chains; it looks for another slot in the same array."
      />
      <Callout
        at={[780, 620]}
        width={360}
        tone="muted"
        show={c.at(7)}
        text="Only the low bits picked the slot. The probe must also use the other 61 — chapter 3."
      />
    </>
  );
}

export default defineChapter({
  title: 'From key to slot: hashing',
  steps: [
    {
      caption: 'Everything starts with `hash(key)`: a fixed-size integer (a 64-bit `Py_hash_t`). For small ints it is the int itself. `-1` is special — C code uses it to signal an error, so `hash(-1)` is `-2`.',
      notes: 'Verified on CPython 3.12.3: hash(100) == 100, hash(-1) == hash(-2) == -2. Ints hash modulo the Mersenne prime 2**61 − 1 on 64-bit builds (sys.hash_info.modulus).',
    },
    {
      caption: 'Strings are different: their hash is **randomized per process** with SipHash-1-3, so `hash(\'a\')` changes every run. That stops attackers from sending thousands of keys that all collide.',
      notes: 'sys.hash_info.algorithm is "siphash13" in 3.11+ (3.4–3.10 used SipHash-2-4). Set PYTHONHASHSEED=0 to disable randomization for reproducible runs. A str caches its hash after the first computation.',
    },
    {
      caption: 'A fresh dict has **8 index slots**. The mask is 8 − 1 = 7, and `hash & 7` keeps only the low three bits: 100 is `1100100` in binary, so its first slot is **4**.',
      notes: 'PyDict_MINSIZE is 8. Table sizes are always powers of two so that `& mask` replaces a slow modulo.',
    },
    {
      caption: 'Insert `100: \'a\'`. The row (hash 100, key 100, value \'a\') is appended as **entry 0**, and slot 4 records the number 0.',
    },
    {
      caption: 'Insert `7: \'b\'`. 7 & 7 = 7, slot 7 is EMPTY, so the row becomes **entry 1** and slot 7 records 1.',
    },
    {
      caption: 'Notice the **hash column**: every entry stores its key’s hash. Resizing reuses it instead of calling `__hash__` again, and lookups compare hashes before they ever call `__eq__`.',
      notes: 'This describes the general table (DICT_KEYS_GENERAL, PyDictKeyEntry = me_hash, me_key, me_value). Since 3.11, dicts whose keys are all str use DICT_KEYS_UNICODE with PyDictUnicodeEntry = (me_key, me_value) only, because the str object already caches its hash.',
    },
    {
      caption: 'Now insert `15: \'c\'`. 15 & 7 = **7** — and slot 7 already belongs to key 7. A **collision**.',
      checkpoint: {
        prompt: '15 & 7 = 7, but slot 7 already points at key 7. What does CPython do?',
        options: ['Overwrite key 7', 'Chain a linked list off slot 7', 'Compute another slot in the same indices array and try there'],
        answer: 2,
        explanation: 'CPython uses open addressing: there are no per-slot lists. It probes a deterministic sequence of other slots in the same array until it finds a free one.',
      },
    },
    {
      caption: 'The first slot used only three bits of a 64-bit hash. Keys that differ only in their high bits would keep colliding — so the probe sequence has to bring the rest of the hash into play. That is the next chapter.',
    },
  ],
  Scene,
});
