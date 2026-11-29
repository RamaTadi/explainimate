'use client';
import { Arrow, Box, Callout, Cells, CodeBlock, Label, SceneTitle, Table, cellX, defineChapter, useLessonClock } from '@/lesson';

// Layout shared by the "new design" steps.
const IX = { x: 300, y: 220, cell: 64, gap: 8 };
const TB = { x: 60, y: 330, rowH: 46, colW: [64, 150, 140, 140] as const };
const rowY = (r: number) => TB.y + TB.rowH * (r + 1) + TB.rowH / 2;

const OLD_ROWS: (string | null)[][] = [0, 1, 2, 3, 4, 5, 6, 7].map((s) => {
  if (s === 4) return [String(s), '100', '100', "'a'"];
  if (s === 5) return [String(s), '15', '15', "'c'"];
  if (s === 7) return [String(s), '7', '7', "'b'"];
  return [String(s), '—', '—', '—'];
});

function Scene() {
  const c = useLessonClock();
  const oldDesign = c.during(1, 2);
  const newDesign = c.at(3);
  return (
    <>
      <SceneTitle sub="CPython 3.12 · Objects/dictobject.c">A hash table in two arrays</SceneTitle>

      <CodeBlock
        x={600}
        y={newDesign ? 540 : 180}
        w={360}
        code={"d = {}\nd[100] = 'a'\nd[7] = 'b'\nd[15] = 'c'"}
        show={!c.at(7)}
      />
      <Label x={300} y={330} size="lg" tone="muted" show={c.during(0, 0)} wrap={420}>
        Average O(1) lookup — but where do the keys actually live?
      </Label>

      {/* Old design: one sparse table of (hash, key, value) rows */}
      <Table
        x={60}
        y={180}
        rowH={44}
        colW={[80, 140, 140, 140]}
        columns={['slot', 'hash', 'key', 'value']}
        rows={OLD_ROWS}
        dimRows={c.at(2) ? [0, 1, 2, 3, 6] : []}
        show={oldDesign}
        label="≤ 3.5: one sparse table"
      />
      <Callout at={[780, 500]} text="5 of 8 rows are empty — and every row costs 24 bytes (3 machine words)." show={c.at(2) && oldDesign} tone="danger" width={340} />
      <Callout at={[780, 660]} text="Iteration walks slots: 100, 15, 7 — not the order you inserted." show={c.at(2) && oldDesign} tone="warning" width={340} delay={0.2} />

      {/* New design: indices + dense entries */}
      <Cells
        x={IX.x}
        y={IX.y}
        cell={IX.cell}
        gap={IX.gap}
        values={[null, null, null, null, 0, 2, null, 1]}
        highlight={c.during(4, 4) ? { 4: 'accent', 5: 'accent', 7: 'accent' } : {}}
        label="indices (1 byte per slot)"
        show={newDesign}
      />
      <Label x={IX.x - 20} y={IX.y + IX.cell / 2 + 22} size="xs" tone="faint" anchor="end" show={newDesign}>
        slot
      </Label>
      <Table
        x={TB.x}
        y={TB.y}
        rowH={TB.rowH}
        colW={TB.colW}
        columns={['entry', 'hash', 'key', 'value']}
        rows={[
          ['0', '100', '100', "'a'"],
          ['1', '7', '7', "'b'"],
          ['2', '15', '15', "'c'"],
          ['3', '—', '—', '—'],
          ['4', '—', '—', '—'],
        ]}
        dimRows={[3, 4]}
        highlightRows={c.during(5, 6) ? { 0: 'accent', 1: 'accent', 2: 'accent' } : {}}
        show={newDesign}
        label="entries (dense, append-only)"
      />
      <Arrow
        from={[cellX(IX.x, 7, IX.cell, IX.gap), IX.y + IX.cell / 2 + 36]}
        to={[TB.x + 494, rowY(1)]}
        bend={-0.2}
        tone="accent"
        trim={[4, 10]}
        label="slot 7 → entry 1"
        show={c.during(4, 4)}
      />
      <Box x={780} y={430} w={340} h={90} label="100 → 7 → 15" sub="walk entries top → bottom" mono tone="accent" fill="soft" glow show={c.during(6, 6)} />

      {/* Memory comparison */}
      <Box x={780} y={400} w={340} h={100} label="192 B" sub="old: 8 rows × 24 B" tone="muted" show={c.at(7)} />
      <Box x={780} y={540} w={340} h={100} label="128 B" sub="compact: 8 × 1 B + 5 × 24 B" tone="accent" fill="soft" show={c.at(7)} delay={0.2} />
      <Label x={780} y={640} size="xs" tone="faint" show={c.at(7)} wrap={340}>
        illustrative: table storage only, 64-bit, 8 slots
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A hash table in two arrays',
  steps: [
    {
      caption: 'A `dict` finds a value by key in **average O(1)** time, whether it holds three items or three million. It is a hash table — but CPython’s hash table has an unusual shape. Here are three inserts: `100`, then `7`, then `15`.',
    },
    {
      caption: 'Until Python 3.5 a dict was **one sparse table**: 8 rows, each holding (hash, key, value). A key’s hash picks its row, so our three keys land in rows 4, 7 and 5.',
      notes: 'Small ints hash to themselves (hash(100) == 100), which is why this lesson uses int keys: every slot shown is exactly what CPython computes. The row each key lands in is explained in chapters 2–3.',
    },
    {
      caption: 'Two problems. Most rows are **empty**, yet each costs 24 bytes. And iterating walks the rows in slot order — `100, 15, 7` — which has nothing to do with the order you inserted.',
    },
    {
      caption: 'Since CPython **3.6** the table is split in two. A sparse **indices** array of 8 slots, and a dense **entries** array of (hash, key, value) rows.',
      notes: 'The compact dict was proposed by Raymond Hettinger (python-dev, 2012) and implemented by INADA Naoki for CPython 3.6 (bpo-27350). PyPy had adopted the same idea earlier.',
    },
    {
      caption: 'Each index slot holds a **tiny integer**: either `EMPTY` (shown as ·) or the position of an entry. Slot 7 says “look at entry 1”. With 8 slots, one byte per slot is enough.',
      notes: 'In dictobject.c: DKIX_EMPTY = -1, DKIX_DUMMY = -2. The index width grows with the table: int8 up to 128 slots, int16 up to 2^15, then int32 and int64.',
    },
    {
      caption: 'The entries array is **dense**: rows are appended one after another as keys are inserted. 100 was first, so it is entry 0; 7 is entry 1; 15 is entry 2.',
    },
    {
      caption: 'So iteration doesn’t touch the indices at all. It walks the entries array top to bottom: **100, 7, 15** — exactly the insertion order. Order comes for free.',
      duration: 9000,
      checkpoint: {
        prompt: 'With this two-array layout, in which order does `for k in d: print(k)` print the keys?',
        options: ['100, 15, 7 — slot order of the indices', '100, 7, 15 — insertion order', 'Arbitrary — it depends on the hash seed'],
        answer: 1,
        explanation: 'Iteration walks the dense entries array, which is filled in insertion order. The indices array is only used to find a key.',
      },
    },
    {
      caption: 'It is also smaller. The old table spent 24 bytes on every slot; the compact one spends 1 byte per slot plus 24 bytes per *usable* entry. Empty space became cheap.',
      notes: 'Illustrative arithmetic for an 8-slot table on a 64-bit build: old 8 × 24 = 192 B; compact 8 × 1 + 5 × 24 = 128 B (the entries array is allocated for the 5 usable entries, see chapter 5). Excludes the PyDictObject and PyDictKeysObject headers. Real sys.getsizeof values include those headers.',
    },
  ],
  Scene,
});
