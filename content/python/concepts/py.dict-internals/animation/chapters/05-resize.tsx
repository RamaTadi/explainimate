'use client';
import { Callout, Cells, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const IX = { x: 55, y: 220, cell: 50, gap: 6 };
const TB = { x: 60, y: 330, rowH: 46, colW: [64, 110, 110, 110] as const };
const KEYS = [0, 9, 18, 27, 36, 45];
const E = null;

function Scene() {
  const c = useLessonClock();
  const big = c.at(2);
  const indices = c.pick<(number | null)[]>({
    0: [E, E, E, E, E, E, E, E],
    1: [0, 1, 2, 3, 4, E, E, E],
    2: [E, E, E, E, E, E, E, E, E, E, E, E, E, E, E, E],
    3: [0, E, 2, E, 4, E, E, E, E, 1, E, 3, E, E, E, E],
    4: [0, E, 2, E, 4, E, E, E, E, 1, E, 3, E, 5, E, E],
  });
  const live = c.pick({ 0: 0, 1: 5, 4: 6 });
  const rowCount = big ? 6 : 5;
  const rows = Array.from({ length: rowCount }, (_, r) => (r < live ? [String(r), String(KEYS[r]), String(KEYS[r]), `'${KEYS[r]}'`] : [String(r), '—', '—', '—']));
  const slotHl = c.pick<Record<number, Tone>>({ 0: {}, 1: { 0: 'accent', 1: 'accent', 2: 'accent', 3: 'accent', 4: 'accent' }, 2: {}, 3: { 9: 'accent', 11: 'accent' }, 4: { 13: 'accent' }, 5: {} });
  const arrays = !c.at(5);
  return (
    <>
      <SceneTitle sub="USABLE_FRACTION(n) = 2n / 3 · GROWTH_RATE = used × 3">Growing at 2/3 full</SceneTitle>

      <Cells x={IX.x} y={IX.y} cell={IX.cell} gap={IX.gap} values={indices} highlight={slotHl} label={big ? 'indices (16 slots, mask 15)' : 'indices (8 slots, mask 7)'} show={arrays} />
      <Table
        x={TB.x}
        y={TB.y}
        rowH={TB.rowH}
        colW={TB.colW}
        columns={['entry', 'hash', 'key', 'value']}
        rows={rows}
        dimRows={rows.map((_, r) => r).filter((r) => r >= live)}
        highlightRows={c.during(4, 4) ? { 5: 'accent' } : {}}
        show={arrays}
        label={big ? 'entries (room for 10)' : 'entries (room for 5)'}
      />

      <Label x={740} y={380} size="lg" mono tone="accent" show={c.during(0, 1)}>
        2 · 8 / 3 = 5
      </Label>
      <Label x={740} y={430} size="sm" tone="muted" show={c.during(0, 1)}>
        usable entries in an 8-slot table
      </Label>
      <Label x={740} y={520} size="sm" mono tone={c.at(1) ? 'danger' : 'muted'} show={c.during(0, 1)}>
        {c.at(1) ? 'budget left: 0' : 'budget left: 5'}
      </Label>
      <Label x={740} y={380} size="lg" mono tone="accent" show={c.during(2, 4)}>
        5 × 3 = 15 → 16
      </Label>
      <Label x={740} y={430} size="sm" tone="muted" show={c.during(2, 4)} wrap={400}>
        smallest power of two ≥ used × 3
      </Label>
      <Callout
        at={[740, 560]}
        width={400}
        show={c.during(3, 3)}
        text="Rows copied in order (holes dropped). Slots recomputed as stored hash & 15: 9 → 9, 27 → 11. No __hash__ calls."
      />
      <Label x={740} y={560} size="md" mono tone="accent" show={c.during(4, 4)}>
        45 & 15 = 13
      </Label>

      <Table
        x={120}
        y={170}
        rowH={54}
        colW={[200, 160, 180, 220]}
        columns={['grows at len', 'slots', 'max keys', 'bytes per index']}
        rows={[
          ['1', '8', '5', '1'],
          ['6', '16', '10', '1'],
          ['11', '32', '21', '1'],
          ['22', '64', '42', '1'],
          ['43', '128', '85', '1'],
          ['86', '256', '170', '2'],
        ]}
        highlightRows={c.during(5, 5) ? { 1: 'accent' } : {}}
        show={c.during(5, 6)}
      />
      <Callout at={[500, 640]} width={800} show={c.during(6, 6)} text="Each rebuild is O(n), but the table at least doubles each time, so the total copying stays proportional to n: insertion is amortized O(1)." />

      <CodeBlock
        x={80}
        y={170}
        w={840}
        show={c.at(7)}
        highlight={[5]}
        code={'import sys\nd = {i: i for i in range(1000)}\nsys.getsizeof(d)          # 36952\nfor i in range(1000): del d[i]\nsys.getsizeof(d)          # 36952 — nothing shrank\nd = dict(d)               # rebuilt for its live keys'}
      />
      <Callout at={[500, 560]} width={800} show={c.at(7)} tone="warning" text="Resizing happens only on insert, when the budget runs out. Deleting never shrinks a dict; to reclaim memory, build a new one (dict(d), a comprehension) or call d.clear()." />
    </>
  );
}

export default defineChapter({
  title: 'Growing at 2/3 full',
  steps: [
    {
      caption: 'A table never fills up. With 8 slots, CPython allows only **2·8/3 = 5** entries, so at least a third of the slots stay EMPTY and every probe ends quickly. The entries array is allocated for exactly those 5 rows.',
      notes: 'USABLE_FRACTION(n) = (n << 1) / 3 in Objects/dictobject.c (3.12). The budget is tracked in dk_usable.',
    },
    {
      caption: 'Insert keys `0, 9, 18, 27, 36`. With mask 7 they land in slots 0 to 4 — no collisions. The budget is now **0**.',
    },
    {
      caption: 'Inserting a sixth key triggers a **resize** first. The new size is the smallest power of two ≥ `used × 3` = 15: **16 slots**, with room for 10 entries.',
      duration: 8000,
      checkpoint: {
        prompt: 'The 8-slot dict holds 5 keys (its full budget). We now insert `d[45] = \'45\'`. What happens first?',
        options: ['45 goes into one of the 3 remaining EMPTY slots', 'The table is rebuilt larger, then 45 is inserted', 'A RuntimeError: the dict is full'],
        answer: 1,
        explanation: 'Only 5 entries fit in an 8-slot table. When the budget is exhausted, insertion_resize builds a bigger table (used × 3 = 15 → 16 slots) before the new key goes in.',
      },
      notes: 'GROWTH_RATE(d) = d->ma_used * 3 in 3.12 (it was used*2 + size/2 in 3.4–3.6). Verified on 3.12.3: resizes happen at len 6, 11, 22, 43, 86… to 16, 32, 64, 128, 256 slots.',
    },
    {
      caption: 'The rebuild copies the live rows **in order** into a fresh entries array, dropping any holes, then recomputes every slot as `stored hash & 15`. Keys 9 and 27 move to slots 9 and 11. No `__hash__` method is called.',
      notes: 'dictresize in 3.12 re-inserts using the cached me_hash (or the str’s cached hash for unicode-key tables). This is also when DUMMY slots disappear.',
    },
    {
      caption: 'Only now is 45 inserted: `45 & 15 = 13`, appended as **entry 5**. This is byte-for-byte the layout CPython 3.12 shows for this dict.',
      notes: 'Verified on 3.12.3 with ctypes: indices [0,·,2,·,4,·,·,·,·,1,·,3,·,5,·,·].',
    },
    {
      caption: 'The pattern continues: the table grows when `len` reaches 6, 11, 22, 43, 86… Each index is 1 byte up to 128 slots, then 2 bytes, then 4 and 8 for huge dicts.',
      notes: 'DK_IXSIZE: log2 size < 8 → int8, < 16 → int16, < 32 → int32, else int64 (3.12). Verified: 256 slots use 2-byte indices.',
    },
    {
      caption: 'Each resize is O(n), but sizes grow geometrically, so the total work for n inserts is O(n): inserting is **amortized O(1)**. An individual insert can still be slow — the one that triggers the rebuild.',
    },
    {
      caption: 'And the other direction? **Deleting never shrinks a dict.** A dict that once held a million keys keeps its big table. Build a new dict from the survivors if the memory matters.',
      notes: 'Measured on CPython 3.12.3 (64-bit): getsizeof of a 1000-key dict is 36952 bytes before and after deleting every key. A resize triggered by a later insert sizes the table from the live count, so it can shrink then. d.clear() frees the table immediately.',
    },
  ],
  Scene,
});
